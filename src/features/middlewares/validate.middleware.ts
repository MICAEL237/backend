import { NextFunction, Request, Response } from "express"
import z, {ZodType } from "zod"
import { unlink } from "node:fs/promises"

export const VerifySchema = (schema: ZodType) =>{
    const middleware = async (req: Request, res: Response, next: NextFunction) => {
        const datas = req.body
        const resultat =  schema.safeParse(datas)

        if(!resultat.success || !resultat){
            const uploadedFiles = Array.isArray(req.files)
                ? req.files
                : req.file
                  ? [req.file]
                  : [];
            try {
                await Promise.all(uploadedFiles.map(async (file) => {
                    try {
                        await unlink(file.path);
                    } catch (error) {
                        if (
                            !(error instanceof Error) ||
                            !("code" in error) ||
                            error.code !== "ENOENT"
                        ) {
                            throw error;
                        }
                    }
                }));
            } catch {
                return res.status(500).json({
                    success: false,
                    message: "Échec du nettoyage des fichiers invalides",
                });
            }
            return res.status(400).json({success: false, message: "inofrmation non valide ...", error: resultat.error.message})
        }

        return next()
    }

    return middleware


}

export const VerifyParamsSchema = (schema: ZodType) => {
    const middleware = (req: Request, res: Response, next: NextFunction) => {
        const resultat = schema.safeParse(req.params)

        if(!resultat.success){
            return res.status(400).json({success: false, message: "inofrmation non valide ...", error: resultat.error.message})
        }

        next()
    }

    return middleware
}




