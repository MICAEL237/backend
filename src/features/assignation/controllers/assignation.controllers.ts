import { Request, Response } from "express";
import { ServiceAssignation } from "../services/assigner.service";
import { paginationMetadata, parsePagination } from "../../../config/pagination";

export class ControllerAdiignation {
  static async ReadByAgent(req: Request, res: Response) {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Non authentifié" });
    }

    const pagination = parsePagination(req.query);
    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Paramètres de pagination invalides",
      });
    }

    try {
      const result = await ServiceAssignation.ReadByAgent(userId, pagination);
      return res.status(200).json({
        success: true,
        signalements: result.data,
        pagination: paginationMetadata(pagination, result.total),
      });
    } catch {
      return res.status(500).json({
        success: false,
        message: "Erreur lors de la récupération de vos signalements",
      });
    }
  }

  static async ReadAgentsByCommune(req: Request, res: Response) {
    const id = req.params.communeId
    if(!id || Array.isArray(id)){
      return res.status(400)
    }
    const pagination = parsePagination(req.query);
    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Paramètres de pagination invalides",
      });
    }
    
        try {
      const commune = await ServiceAssignation.ReadAgentsByCommune(
        id,
        pagination,
      );

      if (!commune) {
        return res
          .status(404)
          .json({ success: false, message: "Commune introuvable" });
      }

      return res.status(200).json({ success: true, commune });
    } catch {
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

    try {
      const create = await ServiceAssignation.Create(data);
      if (!create) {
        return res.status(500).json({success: false, message: "echec de creation assignation"})
      }

      return res.status(201).json({success: true, message: "assigner avec succes"})
    } catch {
      return res.status(500).json({
        success: false,
        message: "Échec de création de l'assignation",
      });
    }
  }
}
