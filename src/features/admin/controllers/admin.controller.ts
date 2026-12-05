import { Request, Response } from "express";
import { ModelAdmin } from "../models/admin.model";

export class ControllersAdmin {
  static async findUser(req: Request, res: Response) {
    const email = req.user?.email;
    console.log(email);
    console.log("ici");

    if (!email) {
      console.log("dedans");
      return res
        .status(401)
        .json({ success: false, message: "utilisateur non connecter" });
    }

    try {
      console.log("try dedans");

      const user = await ModelAdmin.findUser(email);
      const agent = await ModelAdmin.findUserAG(email)
      console.log(user);
      return res.status(200).json({ success: true, user: user, agent : agent });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ success: false, message: error });
    }
  }
}
