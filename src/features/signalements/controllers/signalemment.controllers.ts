import { Request, Response } from "express";
import { ModelSignalemment } from "../models/models.signalement";
import { ServiceSignalemment } from "../services/signalement.service";
import { TypeSigna } from "../schemas/schema.signalemment";
import {
  paginationMetadata,
  parsePagination,
} from "../../../config/pagination";
import {
  CompressSignalementFiles,
  RemoveSignalementFiles,
} from "../../../config/multers/compress.sign";
import {
  RemoveCloudinarySignalementFiles,
  UploadCompressedSignalementFiles,
} from "../services/cloudinary.service";

function paginationError(res: Response) {
  return res.status(400).json({
    success: false,
    message: "Paramètres de pagination invalides",
  });
}

export class signalementControlleur {
 static async create(req: Request, res: Response) {
  const body = req.body;
  const idUser = req.user?.id;

  if (!body) {
    return res.status(400).json({
      success: false,
      message: "pas de donnee envoyer",
    });
  }

  if (!idUser) {
    return res.status(401).json({
      success: false,
      message: "utilisateur non connecter",
    });
  }

  const files = Array.isArray(req.files) ? req.files : [];

  let media: Awaited<ReturnType<typeof CompressSignalementFiles>> = [];
  let uploadedMedia: Awaited<
    ReturnType<typeof UploadCompressedSignalementFiles>
  > = [];

  try {
    // 1. Compression locale des fichiers
    media = await CompressSignalementFiles(files);

    // 2. Transfert des fichiers compressés vers Cloudinary
    uploadedMedia = await UploadCompressedSignalementFiles(media);

    // 3. Récupération des URL Cloudinary
    const mediaUrls = uploadedMedia.map(({ url }) => url);

    const firstImage = uploadedMedia.find(({ mimetype }) =>
      mimetype.startsWith("image/"),
    );

    const imageUrl = firstImage?.url;

    // 4. Préparation des données Prisma
    const data: TypeSigna = {
      description: body.description,
      lieu: body.lieu,
      categorie: body.categorie,
      image: imageUrl,
      media: mediaUrls,
      motif: body.motif,
      user: idUser,
      commune: body.commune,
      latitude:
        body.latitude === undefined ? undefined : Number(body.latitude),
      longitude:
        body.longitude === undefined ? undefined : Number(body.longitude),
    };

    // 5. Enregistrement dans PostgreSQL
    await ModelSignalemment.create(data);

    return res.status(201).json({
      success: true,
      message: "creer avec succes",
    });

  } catch (error) {
    // 6. Suppression des fichiers Cloudinary si Prisma échoue
    try {
      if (uploadedMedia.length > 0) {
        await RemoveCloudinarySignalementFiles(uploadedMedia);
      }

      // Nettoyage des éventuels fichiers temporaires restants
      if (media.length > 0) {
        await RemoveSignalementFiles(
          media.map(({ path }) => path),
        );
      }
    } catch (cleanupError) {
      console.error("Erreur de nettoyage des médias :", cleanupError);

      return res.status(500).json({
        success: false,
        message: "Échec de la création et du nettoyage des médias",
      });
    }

    console.error("Erreur création signalement :", error);

    return res.status(500).json({
      success: false,
      message: "Échec de la création du signalement",
    });
  }
}

  static async ReadSign(req: Request, res: Response) {
    const pagination = parsePagination(req.query);
    if (!pagination) return paginationError(res);

    const result = await ModelSignalemment.ReadSign(pagination);
    if (!result) {
      return res.status(404).json({ success: true, message: "pas de signalemment trouver" });
    }

    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: paginationMetadata(pagination, result.total),
    });
  }


  static async ReadById(req: Request, res: Response){
    const id = req.params.id
    if(!id || Array.isArray(id)){
      return res.status(400).json({success: false, message: "mauvaise donnee"})
    }
    const resuslt = await ModelSignalemment.ReadById(id)
    if(!resuslt){
      return res.status(404).json({success:false, message: "pas de signalemment trouver"})
    }


    return res.status(200).json({success: true, data: resuslt})
  }


  static async ReadByUser(req: Request, res: Response) {
    const id = req.user?.id
    if(!id){
      return res.status(401).json({success: false, message: "pas connecter"})
    }
    const pagination = parsePagination(req.query);
    if (!pagination) return paginationError(res);

    const result = await ModelSignalemment.ReadByUser(id, pagination)
    if(!result){
      return res.status(404).json({success:true, message: "pas de signalemment trouver"})
    }

    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: paginationMetadata(pagination, result.total),
    });
  }





  static async ReadSignBycat(req: Request, res: Response){
    const cat = req.params.categorie
    if(!cat || Array.isArray(cat)){
      return res.status(400).json({success: false, message: "mauvaise donnee"})
    }
    const pagination = parsePagination(req.query);
    if (!pagination) return paginationError(res);

    const result = await ModelSignalemment.ReadSignBycat(cat, pagination)
    if(!result){
      return res.status(404).json({success:true, message: "pas de signalemment trouver"})
    }

    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: paginationMetadata(pagination, result.total),
    });
  }


  static async ReadSignByTime(req: Request, res: Response){
    const pagination = parsePagination(req.query);
    if (!pagination) return paginationError(res);

    const result = await ModelSignalemment.ReadSignByTime(pagination)
    if(!result){
      return res.status(404).json({success:true, message: "pas de signalemment trouver"})
    }

    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: paginationMetadata(pagination, result.total),
    });
  }


  static async ReadSignBySattus(req: Request, res: Response){
    const status = req.params.status
    if(!status || Array.isArray(status)){
      return res.status(400).json({success: false, message: "mauvaise donnee"})
    }
    const pagination = parsePagination(req.query);
    if (!pagination) return paginationError(res);

    const result = await ModelSignalemment.ReadSignBySattus(status, pagination)
    if(!result){
      return res.status(404).json({success:true, message: "pas de signalemment trouver"})
    }

    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: paginationMetadata(pagination, result.total),
    });
  }


    static async ReadSignByComune(req: Request, res: Response){
    const communeId = req.params.communeId
    if(!communeId || Array.isArray(communeId)){
      return res.status(400).json({success: false, message: "mauvaise donnee"})
    }
    const pagination = parsePagination(req.query);
    if (!pagination) return paginationError(res);

    const result = await ModelSignalemment.ReadSignByComune(communeId, pagination)
    if(!result){
      return res.status(404).json({success:true, message: "pas de signalemment trouver"})
    }

    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: paginationMetadata(pagination, result.total),
    });
  }


  static async UpdateStatus(req: Request, res: Response){
    const Id = req.params.id
    const status = req.body.status
    const motif = req.body.motif

    if(!Id || Array.isArray(Id) || !status){
      return res.status(400).json({success: false, message: "mauvaise donnee"})
    }
    if (
      (status === "refusé" || status === "rejetter") &&
      (typeof motif !== "string" || !motif.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Le motif est obligatoire pour rejeter un signalement",
      })
    }
    if (motif !== undefined && typeof motif !== "string") {
      return res.status(400).json({success: false, message: "motif invalide"})
    }
    try {
      const resuslt = await ServiceSignalemment.UpdateStatus(Id, status, motif)
      if(!resuslt){
        return res.status(400).json({success:false, message: "echec updtae"})
      }

      return res.status(200).json({success: true, data: resuslt})
    } catch {
      return res.status(500).json({success:false, message: "echec updtae"})
    }
}
}