import type { Prisma } from "../../../../generated/prisma/client";
import prisma from "../../../config/prisma";
import type { VoteInput } from "../schemas/vote.schema";

type VoteTransaction = Prisma.TransactionClient;
type VoteIds = Pick<VoteInput, "userId" | "signalementId">;

export class ModelVote {
  static async FindAllByUser(userId: string) {
    return prisma.vote.findMany({
      where: { userId },
      orderBy: { dateVote: "desc" },
      select: {
        signalementId: true,
        vote: true,
        dateVote: true,
        signalement: {
          select: {
            description: true,
            status: true,
            creer_le: true,
          },
        },
      },
    });
  }

  static async CountTrueBySignalement(signalementId: string) {
    return prisma.vote.count({
      where: {
        signalementId,
        vote: true,
      },
    });
  }

  static async FindFirst(transaction: VoteTransaction, ids: VoteIds) {
    return transaction.vote.findFirst({
      where: {
        userId: ids.userId,
        signalementId: ids.signalementId,
      },
    });
  }

  static async FindByUserAndSignalement(ids: VoteIds) {
    return prisma.vote.findUnique({
      where: {
        userId_signalementId: {
          userId: ids.userId,
          signalementId: ids.signalementId,
        },
      },
      select: { vote: true },
    });
  }

  static async Update(
    transaction: VoteTransaction,
    ids: VoteIds,
    vote: boolean,
  ) {
    return transaction.vote.update({
      where: {
        userId_signalementId: {
          userId: ids.userId,
          signalementId: ids.signalementId,
        },
      },
      data: { vote },
    });
  }

  static async Create(transaction: VoteTransaction, data: VoteInput) {
    return transaction.vote.create({ data });
  }
}
