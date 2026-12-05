import { Router } from "express";
import { ControllersAdmin } from "../controllers/admin.controller";

const adminRouter = Router()

adminRouter.get("/", ControllersAdmin.findUser)

export default adminRouter