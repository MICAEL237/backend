import { Router } from "express";
import { ControllerAdiignation } from "../controllers/assignation.controllers";
import { VerifySchema } from "../../middlewares/validate.middleware";
import { assignerSchema, assignerVerriy } from "../schemas/assigner.schema";
import { VerifyRoleA_m } from "../../middlewares/auth-middleware";

const assignationRoute = Router()
export const assignationAgentRoute = Router()

assignationAgentRoute.get(
  "/mes-signalements",
  VerifyRoleA_m,
  ControllerAdiignation.ReadByAgent,
)

assignationRoute.get(
  "/commune/:communeId",
  ControllerAdiignation.ReadAgentsByCommune,
)
assignationRoute.post("/",VerifySchema(assignerVerriy) , ControllerAdiignation.Create)
export default assignationRoute