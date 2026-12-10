import { Request, Response } from "express";
import { ModelAdmin } from "../models/admin.model";
import { paginationMetadata, parsePagination } from "../../../config/pagination";

export class ControllersAdmin {
  static async findUser(req: Request, res: Response) {
    const email = req.user?.email;

    if (!email) {
      return res
        .status(401)
        .json({ success: false, message: "utilisateur non connecter" });
    }

    const pagination = parsePagination(req.query);
    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Paramètres de pagination invalides",
      });
    }

    try {
      const [users, agents] = await Promise.all([
        ModelAdmin.findUser(email, pagination),
        ModelAdmin.findUserAG(email, pagination),
      ]);
      if (!users || !agents) {
        return res.status(404).json({
          success: false,
          message: "Utilisateur ou commune introuvable",
        });
      }

      return res.status(200).json({
        success: true,
        user: users.data,
        agent: agents.data,
        pagination: {
          user: paginationMetadata(pagination, users.total),
          agent: paginationMetadata(pagination, agents.total),
        },
      });
    } catch {
      return res.status(500).json({
        success: false,
        message: "Erreur lors de la récupération des utilisateurs",
      });
    }
  }
}
