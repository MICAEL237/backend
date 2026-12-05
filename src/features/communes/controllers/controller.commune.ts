import { Request, Response } from "express";
import { ModelCommune } from "../models/model.commune";
import { Param } from "../../../../generated/prisma/runtime/client";

export class controllersCommune {
  static async readList(req: Request, res: Response) {
    try {
      const Listcommune = await ModelCommune.readList();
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
