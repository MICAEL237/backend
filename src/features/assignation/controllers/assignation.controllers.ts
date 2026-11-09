import { Request, Response } from "express";
import { ServiceAssignation } from "../services/assigner.service";

export class ControllerAdiignation {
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
