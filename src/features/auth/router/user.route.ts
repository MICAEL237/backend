import { Router } from "express";
import { VerifySchema } from "../../middlewares/validate.middleware";
import { AuthControllers } from "../controllers/auth.controller";
import { UpdateRoleSchema } from "../schemas/update.status";
import { VerifyRoleadmin } from "../../middlewares/auth-middleware";
import RefreshToken from "../../admin/controllers/refresh.token";
import {
  UpdatePasswordSchema,
  VerifyPasswordUpdateOtpSchema,
} from "../schemas/password-update.schema";

// import { VerifyRoleA_m, VerifyRoleadmin } from "../../middlewares/auth-middleware";

const UserRoute = Router()


UserRoute.get('/', AuthControllers.readUser)
UserRoute.post(
  "/updatepassword/otp",
  AuthControllers.RequestPasswordUpdateOtp,
)
UserRoute.post(
  "/updatepassword/verify",
  VerifySchema(VerifyPasswordUpdateOtpSchema),
  AuthControllers.VerifyPasswordUpdateOtp,
)
UserRoute.patch(
  "/updatepassword",
  VerifySchema(UpdatePasswordSchema),
  AuthControllers.UpdatePassword,
)
UserRoute.get('/me',  AuthControllers.Me)
UserRoute.patch('/updaterole',VerifyRoleadmin,  VerifySchema(UpdateRoleSchema ), AuthControllers.UpdateRole)
UserRoute.get("/token", RefreshToken)






export default UserRoute