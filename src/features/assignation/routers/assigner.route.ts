import { Router } from "express";
import { ControllerAdiignation } from "../controllers/assignation.controllers";
import { VerifySchema } from "../../middlewares/validate.middleware";
import { assignerSchema, assignerVerriy } from "../schemas/assigner.schema";

const assignationRoute = Router()

assignationRoute.get(
  "/commune/:communeId",
  ControllerAdiignation.ReadAgentsByCommune,
)
assignationRoute.post("/",VerifySchema(assignerVerriy) , ControllerAdiignation.Create)
export default assignationRoute