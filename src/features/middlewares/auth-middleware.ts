import { NextFunction, Request, Response } from "express";
import  jwt  from "jsonwebtoken";
import dotenv from 'dotenv'
import prisma from "../../config/prisma";
dotenv.config()


export const VerrifyUser = async (req: Request, res: Response, next: NextFunction) =>{
  const token = req.cookies["access_token"];
  const secret = process.env.SECRET_KEY_JWT;

  if (!token) {
    return res.status(401).json({ success: false, message: "pas de token" });
  }

  let payload: jwt.JwtPayload;
  try {
    const decoded = jwt.verify(token, secret!);
    if (typeof decoded === "string" || typeof decoded.id !== "string") {
      return res.status(401).json({ success: false, message: "token invalide" });
    }
    payload = decoded;
  } catch (error) {
    console.error("VerrifyUser token", error);
    return res.status(401).json({ success: false, message: "token invalide" });
  }

  let user;
  try {
    user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: { isActive: true },
    });
  } catch (error) {
    console.error("VerrifyUser user lookup", error);
    return res.status(500).json({
      success: false,
      message: "Échec de la vérification du compte",
    });
  }

  if (!user || !user.isActive) {
    return res.status(403).json({ success: false, message: "compte désactivé" });
  }

  req.user = { id: payload.id, email: payload.email, role: payload.role };
  return next();
}


export const VerifyRoleadmin = (req: Request, res:Response, next: NextFunction) =>{
    const user  =   req.user

    if(!user){
        return res.status(401).json({success:false, message:"Non authentifier"})
    }

    const role = user.role

    if(!role || role != "admin"){
        return res.status(403).json({success:false, message:"desole espace reserve"})
    }

    next()

}




export const VerifyRoleA_m = (req: Request, res:Response, next: NextFunction) =>{
    const user  =   req.user

    if(!user){
        return res.status(401).json({success:false, message:"Non authentifier"})
    }

    const role = user.role

    if(!role || role != "agent_municipale" ){
        return res.status(403).json({success:false, message:"desole espace reserve"})
    }

    next()

}
