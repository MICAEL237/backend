import { Request, Response } from "express";
import { ModelCategorie } from "../models/models.cat";
import { paginationMetadata, parsePagination } from "../../../config/pagination";

export class ControllerCategorie {
  static async read(req: Request, res: Response) {
    const pagination = parsePagination(req.query);
    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Paramètres de pagination invalides",
      });
    }

    const result = await ModelCategorie.read(pagination);
    if (!result) {
      return res
        .status(404)
        .json({ success: false, message: "pas de categorie trouver" });
    }

    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: paginationMetadata(pagination, result.total),
    });
  }


   static async readId(req: Request, res: Response) {
    const id = req.params.id

    if(!id || Array.isArray(id)){
      return res.status(400)
    }
    const read = await ModelCategorie.readId(id);

    if (!read) {
      return res
        .status(404)
        .json({ success: false, message: "pas de categorie trouver" });
    }


    return res.status(200).json({success:true, data: read})
  }
}
