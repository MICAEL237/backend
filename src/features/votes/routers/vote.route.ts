import { Router } from "express";
import { ControllerVote } from "../controllers/vote.controller";
import {
  VerifyParamsSchema,
  VerifySchema,
} from "../../middlewares/validate.middleware";
import { VerrifyUser } from "../../middlewares/auth-middleware";
import {
  voteCountParamsSchema,
  voteSchema,
} from "../schemas/vote.schema";

const voteRouter = Router();

voteRouter.get("/me", VerrifyUser, ControllerVote.GetMyVotes);

voteRouter.get(
  "/signalement/:signalementId/me",
  VerrifyUser,
  VerifyParamsSchema(voteCountParamsSchema),
  ControllerVote.GetMyVote,
);

voteRouter.get(
  "/signalement/:signalementId/count",
  VerifyParamsSchema(voteCountParamsSchema),
  ControllerVote.CountBySignalement,
);

voteRouter.post(
  "/",
  VerrifyUser,
  VerifySchema(voteSchema),
  ControllerVote.Create,
);

export default voteRouter;
