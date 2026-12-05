import { Request, Response } from "express";
import { ServiceAssignation } from "../services/assigner.service";

export class ControllerAdiignation {
  static async ReadAgentsByCommune(req: Request, res: Response) {
    const id = req.params.communeId
    if(!id || Array.isArray(id)){
      return res.status(400)
    }
    
        try {
      const commune = await ServiceAssignation.ReadAgentsByCommune(
        id,
      );

      if (!commune) {
        return res
          .status(404)
          .json({ success: false, message: "Commune introuvable" });
      }

      return res.status(200).json({ success: true, commune });
    } catch (error) {
      console.error("Erreur lors de la lecture des assignations par commune", error);
      return res
        .status(500)
        .json({ success: false, message: "Erreur lors de la récupération des assignations" });
    }
  }

  static async Create(req: Request, res: Response) {
    const body = req.body;
    const user = req.user?.email;

    if (!body || !user) {
      return res.status(400);
    }

    const data = {
      userId: body.userId,
      signalementId: body.signalementId,
      createdBy: user,
    };

    const create = await ServiceAssignation.Create(data);

    if(!create){
        return res.status(500).json({success: false, message: "echec de creation assignation"})
    }

    return res.status(201).json({success: true, message: "assigner avec succes"})
  }
}
