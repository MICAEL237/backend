import { Router } from "express";
import { controllersCommune } from "../controllers/controller.commune";

const commeRouter = Router()

commeRouter.get("/", controllersCommune.readList)
commeRouter.get("/:id", controllersCommune.readListId)


export default commeRouter