import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'
import { PayloadType } from '../../../types/payload.type'
dotenv.config()



const CreateRefreshToken = async (user: PayloadType): Promise<string> =>{
   const SECRET_REFRESH_JWT = process.env.SECRET_REFRESH_JWT
   const Payload = {id: user.id, email: user.email, role: user.role}
   const ExpireTime = process.env.EXPIRE_REFRESH_TOKEN ?? process.env.EXPIRE_TOKEN
   const expiresIn = Number(ExpireTime)

   if(!SECRET_REFRESH_JWT || !Number.isSafeInteger(expiresIn) || expiresIn <= 0){
    throw new Error("Configuration du jeton de renouvellement manquante")
   }

   const Refreshtoken = jwt.sign(
    { ...Payload, tokenType: "refresh" },
    SECRET_REFRESH_JWT,
    {expiresIn},
   )


   return Refreshtoken
}



export default CreateRefreshToken