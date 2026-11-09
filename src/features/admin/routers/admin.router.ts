import { Router } from "express";
import { ModelAdmin } from "../models/admin.model";
import { ControllersAdmin } from "../controllers/admin.controller";

const adminRouter = Router()

adminRouter.get("/", ControllersAdmin.findUser)

export default adminRouter