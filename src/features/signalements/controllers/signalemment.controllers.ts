import { Request, Response } from "express";
import { ModelSignalemment } from "../models/models.signalement";
import { CheminFichier } from "../../../config/multers/multer.config";
import { ServiceSignalemment } from "../services/signalement.service";


export class signalementControlleur {
  static async create(req: Request, res: Response) {
    const body = req.body;
    console.log(body)
    const idUser = req.user?.id as any;
    console.log(idUser)
    if (!body) {
      return res
        .status(400)
        .json({ success: false, message: "pas de donnee envoyer" });
    }

    if (!idUser) {
      return res
        .status(401)
        .json({ success: false, message: "utilisateur non connecter" });
    }
     console.log("ici...")

    // if(!req.file){
    //   return res.status(400).json({success:false, message:"fichie absent"})
    // }
     const chemin = await CheminFichier(req.file?.path!)
     console.log("ici", chemin)
    console.log(idUser)
    const data = {
      description: body.description,
      lieu: body.lieu,
      categorie: body.categorie,
      image: chemin,
      motif: body.motif,
      status: body.status,
      user: idUser,
      commune: body.commune,
      latitude: Number(body.latitude),
      longitude: Number(body.longitude),
    };

    console.log(data)

    try {
      const create = await ModelSignalemment.create(data);
      return res
        .status(201)
        .json({ success: true, message: "creer avec succes" });
    } catch (error) {
      console.log("ServiceSignalemment", error);
      res.status(500).json({ success: false, message: error });
    }
  }

  static async ReadSign(req: Request, res: Response){
    const resuslt = await ModelSignalemment.ReadSign()
    if(!resuslt){
      return res.status(404).json({success:true, message: "pas de signalemment trouver"})
    }


    return res.status(200).json({success: true, data: resuslt})
  }


  static async ReadById(req: Request, res: Response){
    const id = req.params.id
    if(!id || Array.isArray(id)){
      return res.status(400).json({success: false, message: "mauvaise donnee"})
    }
    console.log(id)
    const resuslt = await ModelSignalemment.ReadById(id)
    if(!resuslt){
      return res.status(404).json({success:false, message: "pas de signalemment trouver"})
    }


    return res.status(200).json({success: true, data: resuslt})
  }


    static async ReadByUser(req: Request, res: Response){
    const id = req.user?.id
    console.log("ici",id)
    if(!id){
      return res.status(401).json({success: false, message: "pas connecter"})
    }
    const resuslt = await ModelSignalemment.ReadByUser(id)
    if(!resuslt){
      return res.status(404).json({success:true, message: "pas de signalemment trouver"})
    }


    return res.status(200).json({success: true, data: resuslt})
  }





  static async ReadSignBycat(req: Request, res: Response){
    const cat = req.params.categorie
    if(!cat || Array.isArray(cat)){
      return res.status(400).json({success: false, message: "mauvaise donnee"})
    }
    const resuslt = await ModelSignalemment.ReadSignBycat(cat)
    if(!resuslt){
      return res.status(404).json({success:true, message: "pas de signalemment trouver"})
    }


    return res.status(200).json({success: true, data: resuslt})
  }


  static async ReadSignByTime(req: Request, res: Response){
  
    const resuslt = await ModelSignalemment.ReadSignByTime()
    if(!resuslt){
      return res.status(404).json({success:true, message: "pas de signalemment trouver"})
    }


    return res.status(200).json({success: true, data: resuslt})
  }


  static async ReadSignBySattus(req: Request, res: Response){
    const status = req.params.status
    if(!status || Array.isArray(status)){
      return res.status(400).json({success: false, message: "mauvaise donnee"})
    }
    const resuslt = await ModelSignalemment.ReadSignBySattus(status)
    if(!resuslt){
      return res.status(404).json({success:true, message: "pas de signalemment trouver"})
    }


    return res.status(200).json({success: true, data: resuslt})
  }


    static async ReadSignByComune(req: Request, res: Response){
    const communeId = req.params.communeId
    if(!communeId || Array.isArray(communeId)){
      return res.status(400).json({success: false, message: "mauvaise donnee"})
    }
    const resuslt = await ModelSignalemment.ReadSignByComune(communeId)
    if(!resuslt){
      return res.status(404).json({success:true, message: "pas de signalemment trouver"})
    }


    return res.status(200).json({success: true, data: resuslt})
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
    } catch (error) {
      console.error("signalementControlleur.UpdateStatus", error)
      return res.status(500).json({success:false, message: "echec updtae"})
    }
}
}