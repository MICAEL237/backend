import type { Request, Response } from "express";
import { ServiceVote, VoteError } from "../services/vote.service";
import type { VoteBody } from "../schemas/vote.schema";

export class ControllerVote {
  static async GetMyVotes(req: Request, res: Response) {
    const userId = req.user?.id;

    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "Utilisateur non authentifié" });
    }

    try {
      const votes = await ServiceVote.GetMyVotes(userId);
      return res.status(200).json({ success: true, data: votes });
    } catch (error) {
      console.error("ControllerVote.GetMyVotes", error);
      return res.status(500).json({
        success: false,
        message: "Échec de la récupération de vos votes",
      });
    }
  }

  static async GetMyVote(req: Request, res: Response) {
    const userId = req.user?.id;
    const signalementId = req.params.signalementId;

    if (!signalementId || Array.isArray(signalementId)) {
      return res
        .status(400)
        .json({ success: false, message: "Identifiant de signalement invalide" });
    }

    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "Utilisateur non authentifié" });
    }

    try {
      const voted = await ServiceVote.GetMyVote(signalementId, userId);

      return res.status(200).json({
        success: true,
        data: {
          signalementId,
          voted,
        },
      });
    } catch (error) {
      console.error("ControllerVote.GetMyVote", error);
      return res.status(500).json({
        success: false,
        message: "Échec de la vérification du vote",
      });
    }
  }

  static async CountBySignalement(req: Request, res: Response) {
    const signalementId = req.params.signalementId;

    if (!signalementId || Array.isArray(signalementId)) {
      return res
        .status(400)
        .json({ success: false, message: "Identifiant de signalement invalide" });
    }

    try {
      const count = await ServiceVote.CountTrueBySignalement(signalementId);

      return res.status(200).json({
        success: true,
        data: {
          signalementId,
          count,
        },
      });
    } catch (error) {
      console.error("ControllerVote.CountBySignalement", error);
      return res.status(500).json({
        success: false,
        message: "Échec du comptage des votes",
      });
    }
  }

  static async Create(req: Request, res: Response) {
    const userId = req.user?.id;

    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "Utilisateur non authentifié" });
    }

    const body: VoteBody = req.body;

    try {
      const vote = await ServiceVote.Create({
        signalementId: body.signalementId,
        vote: body.vote,
        userId,
      });

      return res.status(200).json({
        success: true,
        message: "Vote enregistré avec succès",
        data: vote,
      });
    } catch (error) {
      if (error instanceof VoteError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      console.error("ControllerVote.Create", error);
      return res.status(500).json({
        success: false,
        message: "Échec de l'enregistrement du vote",
      });
    }
  }
}
