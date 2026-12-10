import path from "node:path";
import fs from 'fs'
import { TYPE_FILE, UPLOADS_DIR } from "./multer.config";
import multer from "multer";
import { RequestHandler } from "express";



export const SIGN_UPLOAD = path.join(UPLOADS_DIR, "signalement")

const SIGN_MAX_TAILLE = 1024 * 1024 * 50
export const SIGN_MAX_FILES = 3

fs.mkdirSync(SIGN_UPLOAD, {recursive: true})

export const SIGN_MULTER = multer({
    storage: multer.diskStorage({
        destination: SIGN_UPLOAD,
        filename: (req, file, cb) =>{
            cb(null,
                `signa-${crypto.randomUUID()}${TYPE_FILE[file.mimetype]}`
            )

        }

    
    }),
    limits: {fileSize: SIGN_MAX_TAILLE,files:SIGN_MAX_FILES,  fields: 10},
    fileFilter: (req, file, cb) =>{
            if(!TYPE_FILE[file.mimetype]){
                return  cb(new Error("ce type de fichier n'est pas pris en compte"))

            }

            cb(null, true)
    }
})

export const UploadSignalementFiles: RequestHandler = (req, res, next) => {
    SIGN_MULTER.array("image", SIGN_MAX_FILES)(req, res, (error) => {
        if (error) {
            const message = error instanceof Error
                ? error.message
                : "Fichier invalide";
            return res.status(400).json({ success: false, message });
        }

        return next();
    });
};