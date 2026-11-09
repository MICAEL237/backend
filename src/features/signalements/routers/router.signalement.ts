import { Router } from "express";
import { signalementControlleur } from "../controllers/signalemment.controllers";
import { VerifySchema } from "../../middlewares/validate.middleware";
import { SchemaSigna } from "../schemas/schema.signalemment";
import { SIGN_MULTER } from "../../../config/multers/multer.sign";
import { VerrifyUser } from "../../middlewares/auth-middleware";

const signRouter = Router();

signRouter.post(
  "/",
  VerrifyUser,
  SIGN_MULTER.single("image"),
  VerifySchema(SchemaSigna),
  signalementControlleur.create,
);
signRouter.get("/", signalementControlleur.ReadSign);
signRouter.get("/cat/:categorie", signalementControlleur.ReadSignBycat);
signRouter.get("/time", signalementControlleur.ReadSignByTime);
signRouter.get("/status/:status", signalementControlleur.ReadSignBySattus);
signRouter.get("/commune/:communeId", signalementControlleur.ReadSignByComune);

export default signRouter;
