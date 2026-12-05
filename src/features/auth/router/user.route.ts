import { Router } from "express";
import { VerifySchema } from "../../middlewares/validate.middleware";
import { AuthControllers } from "../controllers/auth.controller";
import { LoginSchema } from "../schemas/login.schema";
import { UpdateRoleSchema } from "../schemas/update.status";
import { VerifyRoleadmin } from "../../middlewares/auth-middleware";
import RefreshToken from "../../admin/controllers/refresh.token";

// import { VerifyRoleA_m, VerifyRoleadmin } from "../../middlewares/auth-middleware";

const UserRoute = Router()


UserRoute.get('/', AuthControllers.readUser)
UserRoute.patch('/updatepassword',  VerifySchema(LoginSchema ), AuthControllers.UpdatePassword)
UserRoute.get('/me',  AuthControllers.Me)
UserRoute.patch('/updaterole',VerifyRoleadmin,  VerifySchema(UpdateRoleSchema ), AuthControllers.UpdateRole)
UserRoute.get("/token", RefreshToken)






export default UserRoute