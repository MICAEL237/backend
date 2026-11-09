import { Request, Response } from "express";
import { ModelAdmin } from "../models/admin.model";

export class ControllersAdmin{
    static async findUser(req: Request, res: Response){
        const email = req.user?.email

        if(!email){
           return res.status(401).json({success: false, message: "utilisateur non connecter"})
        }

        try {
            const user = await ModelAdmin.findUser(email)
            return res.status(200).json({success:true, user: user})
        } catch (error) {
            return res.status(500).json({success:false, message: error})
            
        }
    }
}