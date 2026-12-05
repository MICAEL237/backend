import { Router } from "express";
import { AuthControllers } from "../controllers/auth.controller";

const publicUserRouter = Router();

publicUserRouter.get("/abusive", AuthControllers.ListAbusiveUsers);

export default publicUserRouter;
