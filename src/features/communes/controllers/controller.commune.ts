import { Request, Response } from "express";
import { ModelCommune } from "../models/model.commune";
import { paginationMetadata, parsePagination } from "../../../config/pagination";

export class controllersCommune {
  static async readList(req: Request, res: Response) {
    const pagination = parsePagination(req.query);
    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Paramètres de pagination invalides",
      });
    }

    try {
      const result = await ModelCommune.readList(pagination);

      return res
        .status(200)
        .json({
          success: true,
          message: "reussi",
          data: result.data,
          pagination: paginationMetadata(pagination, result.total),
        });
    } catch (error) {
      return res.status(500).json({ success: false, error });
    }
  }


    static async readListId(req: Request, res: Response) {
    try {
      const id = req.params.id
      if(!id || Array.isArray(id)){
        return res.status(400)
      }
      const Listcommune = await ModelCommune.readListId(id);
      if (!Listcommune) {
        res
          .status(404)
          .json({ success: false, message: "ressource inexistante" });
      }

      return res
        .status(200)
        .json({ success: true, message: "reussi", data: Listcommune });
    } catch (error) {
      return res.status(500).json({ success: false, error });
    }
  }
}
