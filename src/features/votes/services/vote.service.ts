import prisma from "../../../config/prisma";
import { ModelVote } from "../models/vote.model";
import type { VoteInput } from "../schemas/vote.schema";
import type { PaginationParams } from "../../../config/pagination";

export class VoteError extends Error {
  constructor(
    message: string,
    readonly statusCode: number,
  ) {
    super(message);
    this.name = "VoteError";
  }
}

export class ServiceVote {
  static async GetMyVotes(userId: string, pagination: PaginationParams) {
    return ModelVote.FindAllByUser(userId, pagination);
  }

  static async CountTrueBySignalement(signalementId: string) {
    return ModelVote.CountTrueBySignalement(signalementId);
  }

  static async GetMyVote(signalementId: string, userId: string) {
    const vote = await ModelVote.FindByUserAndSignalement({
      signalementId,
      userId,
    });

    return Boolean(vote?.vote);
  }

  static async Create(data: VoteInput) {
    return prisma.$transaction(async (transaction) => {
      const signalement = await transaction.signalemment.findUnique({
        where: { id: data.signalementId },
        select: { user: true },
      });

      if (!signalement) {
        throw new VoteError("Signalement introuvable", 404);
      }

      if (signalement.user === data.userId) {
        throw new VoteError(
          "Vous ne pouvez pas voter pour votre propre signalement",
          403,
        );
      }

      const existingVote = await ModelVote.FindFirst(transaction, data);

      if (existingVote) {
        return ModelVote.Update(transaction, data, !existingVote.vote);
      }

      return ModelVote.Create(transaction, data);
    });
  }
}
