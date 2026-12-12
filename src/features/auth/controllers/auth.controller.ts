import { Request, Response } from "express";
import { ServiceAuth } from "../services/auth.service";
import { ModelAuth } from "../models/auth.model";
import { paginationMetadata, parsePagination } from "../../../config/pagination";

export class AuthControllers {
  static async CreateUser(req: Request, res: Response) {
    const body = req.body;
    try {
      const user = await ServiceAuth.create(body);

      if (user) {
        return res
          .status(409)
          .json({ success: false, message: "Cet email existe deja " });
      }
      return res
        .status(201)
        .json({ success: true, Message: "utilisateur creer avec succes" });
    } catch {
      return res.status(500).json({
        success: false,
        message: "Échec de la création du compte",
      });
    }
  }

  static async readUser(req: Request, res: Response) {
    const pagination = parsePagination(req.query);
    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Paramètres de pagination invalides",
      });
    }

    const result = await ModelAuth.list(pagination);
    return res.status(200).json({
      List: result.data,
      pagination: paginationMetadata(pagination, result.total),
    });
  }

  static async ListAbusiveUsers(req: Request, res: Response) {
    const pagination = parsePagination(req.query);
    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Paramètres de pagination invalides",
      });
    }

    try {
      const result = await ModelAuth.ListAbusiveUsersForToday(pagination);
      return res.status(200).json({
        success: true,
        data: result.data,
        pagination: paginationMetadata(pagination, result.total),
      });
    } catch (error) {
      console.error("AuthControllers.VerifyPasswordUpdateOtp", error);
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
      console.error("AuthControllers.UpdatePassword", error);
      return res.status(500).json({
        success: false,
        message: "Échec de la connexion",
      });
    }

    const Cookie = res.cookie("access_token", token.token, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 60 * 60 * 24 * 7 * 1000,
    });

     const Cookie1 = res.cookie("refresh_token", token.Refreshtoken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 60 * 60 * 24 * 7 * 1000,
    });

    return res
      .status(200)
      .json({ success: true, token: token.token });
  }

  static async Refresh(req: Request, res: Response) {
    const refreshToken = req.cookies?.["refresh_token"];
    if (typeof refreshToken !== "string") {
      return res.status(401).json({
        success: false,
        message: "Jeton de renouvellement manquant",
      });
    }

    try {
      const accessToken = await ServiceAuth.RefreshAccessToken(refreshToken);
      if (!accessToken) {
        return res.status(401).json({
          success: false,
          message: "Jeton de renouvellement invalide ou expiré",
        });
      }

      res.cookie("access_token", accessToken, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 60 * 60 * 24 * 7 * 1000,
      });

      return res.status(200).json({ success: true, token: accessToken });
    } catch (error) {
      console.error("AuthControllers.Refresh", error);
      return res.status(500).json({
        success: false,
        message: "Échec du renouvellement de la session",
      });
    }
  }

  static async Me(req: Request, res: Response) {
    const currentId = req.user?.id;

    try {
      if (!currentId) {
        return res
          .status(401)
          .json({ success: false, message: "utilisateur non connecter" });
      }

      const user = await ModelAuth.User(currentId);
      return res.status(200).json({ success: true, user: user });
    } catch {
      return res.status(500).json({
        success: false,
        message: "Échec de la récupération du profil",
      });
    }
  }

  static async RequestPasswordUpdateOtp(req: Request, res: Response) {
    const user = req.user;
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Authentification requise",
      });
    }
    try {
      await ServiceAuth.RequestPasswordUpdateOtp(user.id, user.email);
      return res.status(200).json({
        success: true,
        message: "Un code de vérification a été envoyé par e-mail",
      });
    } catch (error) {
      console.error("AuthControllers.RequestPasswordUpdateOtp", error);
      return res.status(500).json({
        success: false,
        message: "Échec de l'envoi du code de vérification",
      });
    }
  }

  static async VerifyPasswordUpdateOtp(req: Request, res: Response) {
    const user = req.user;
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Authentification requise",
      });
    }

    try {
      const verified = await ServiceAuth.VerifyPasswordUpdateOtp(
        user.id,
        req.body,
      );
      if (!verified) {
        return res.status(403).json({
          success: false,
          message:
            "Code invalide, expiré ou vérification refusée. Après 3 tentatives, recommencez la demande de code.",
        });
      }
      return res.status(200).json({
        success: true,
        message: "Code vérifié. Vous pouvez maintenant modifier votre mot de passe.",
      });
    } catch (error) {
      console.error("AuthControllers.VerifyPasswordUpdateOtp", error);
      return res.status(500).json({
        success: false,
        message: "Échec de la vérification du code",
      });
    }
  }

  static async UpdatePassword(req: Request, res: Response) {
    const user = req.user;
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Authentification requise",
      });
    }

    try {
      const updated = await ServiceAuth.UpdatePassword(
        user.id,
        req.body,
      );
      if (!updated) {
        return res.status(403).json({
          success: false,
          message:
            "Vérifiez d'abord le code reçu par e-mail. Le code est invalide ou expiré.",
        });
      }
      return res.status(200).json({
        success: true,
        message: "Mot de passe modifié avec succès",
      });
    } catch (error) {
      console.error("AuthControllers.UpdatePassword", error);
      return res.status(500).json({
        success: false,
        message: "Échec de la modification du mot de passe",
      });
    }
  }

  static async UpdateRole(req:Request, res: Response){
    const{ email, role} = req.body

    if (!email || !role){
      return res.status(400).json({success:false, message: "pas de donnees"})
    }

    try {
      const update = await ServiceAuth.UpdateRole(email, role)
      return res.status(200).json({success:true})
    } catch {
      return res.status(500).json({
        success: false,
        message: "Échec de la modification du rôle",
      });
      
    }


  }
}
