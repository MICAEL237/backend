import { Request, Response } from "express";
import { ServiceAuth } from "../services/auth.service";
import { ModelAuth } from "../models/auth.model";
import { flattenError, success } from "zod";

export class AuthControllers {
  static async CreateUser(req: Request, res: Response) {
    const body = req.body;
    console.log("ici", body)
    try {
      const user = await ServiceAuth.create(body);

      if (user) {
        return res
          .status(409)
          .json({ success: false, message: "Cet email existe deja " });
      }
    } catch (error) {
      console.log(error);
    }

    return res
      .status(201)
      .json({ success: true, Message: "utilisateur creer avec succes" });
  }

  static async readUser(req: Request, res: Response) {
    const List = await ModelAuth.list();
    if (List) {
      return res.status(200).json({ List });
    }

    return res
      .status(404)
      .json({ success: false, message: "Aucun utilisateur" });
  }

  static async ListAbusiveUsers(req: Request, res: Response) {
    try {
      const users = await ModelAuth.ListAbusiveUsersForToday();
      return res.status(200).json({ success: true, data: users });
    } catch (error) {
      console.error("AuthControllers.ListAbusiveUsers", error);
      return res.status(500).json({
        success: false,
        message: "Échec de la récupération de la liste publique",
      });
    }
  }

  static async Login(req: Request, res: Response) {
    let token;
    try {
      const body = req.body;
      token = await ServiceAuth.Login(body);

      if (!token) {
        return res
          .status(404)
          .json({ success: false, message: "identifiants incorrects" });
      }
    } catch (error) {
      return res.status(500).json({ success: false, message: error });
    }

    const Cookie = res.cookie("access_token", token.token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7 * 1000,
    });

     const Cookie1 = res.cookie("refresh_token", token.Refreshtoken, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7 * 1000,
    });

    return res
      .status(200)
      .json({ success: true, token: token.token, refreshtoken: token.Refreshtoken });
  }

  static async Me(req: Request, res: Response) {
    const currentId = req.user?.id;
    console.log(currentId)

    try {
      if (!currentId) {
        return res
          .status(401)
          .json({ success: false, message: "utilisateur non connecter" });
      }

      const user = await ModelAuth.User(currentId);
      return res.status(200).json({ success: true, user: user });
    } catch (error) {
      res.status(500).json({ success: false, message: error });
    }
  }

  static async UpdatePassword(req: Request, res: Response){
    const body = req.body

    if(!body){
      return res.status(400).json({success: false, message: "Veuillez renseigner tous les champs"})
    }

    try {
      const update = await ServiceAuth.UpdatePassword(body)
      if(!update){
        return res.status(404).json({success:true, message:"cet utilisateur n'existe pas"})
      }
      return res.status(200)
    } catch (error) {
      res.status(500).json({success:false, message: error})
      
    }

    return res.status(200)
  }

  static async UpdateRole(req:Request, res: Response){
    const{ email, role} = req.body

    if (!email || !role){
      return res.status(400).json({success:false, message: "pas de donnees"})
    }

    try {
      const update = await ServiceAuth.UpdateRole(email, role)
      return res.status(200).json({success:true})
    } catch (error) {

      return res.status(500).json({success: false, error})
      
    }

    return res.status(404).json({success: false, message: "cet user existe pas"})

  }
}
