import { Router } from "express";
import { signalementControlleur } from "../controllers/signalemment.controllers";
import { VerifySchema } from "../../middlewares/validate.middleware";
import { SchemaSigna } from "../schemas/schema.signalemment";
import { UploadSignalementFiles } from "../../../config/multers/multer.sign";
import { VerifyRoleadmin, VerrifyUser } from "../../middlewares/auth-middleware";

const signRouter = Router();

signRouter.post(
  "/",
  VerrifyUser,
  UploadSignalementFiles,
  VerifySchema(SchemaSigna),
  signalementControlleur.create,
);
signRouter.get("/", signalementControlleur.ReadSign);
signRouter.get("/me", VerrifyUser, signalementControlleur.ReadByUser);
signRouter.patch("/:id", VerrifyUser,VerifyRoleadmin,signalementControlleur.UpdateStatus);
signRouter.get("/cat/:categorie", signalementControlleur.ReadSignBycat);
signRouter.get("/time", signalementControlleur.ReadSignByTime);
signRouter.get("/status/:status", signalementControlleur.ReadSignBySattus);
signRouter.get("/commune/:communeId", signalementControlleur.ReadSignByComune);

signRouter.get("/:id", signalementControlleur.ReadById);

export default signRouter;
