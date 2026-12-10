import type { Prisma } from "../../../../generated/prisma/client";
import prisma from "../../../config/prisma";
import type { VoteInput } from "../schemas/vote.schema";
import type { PaginationParams } from "../../../config/pagination";

type VoteTransaction = Prisma.TransactionClient;
type VoteIds = Pick<VoteInput, "userId" | "signalementId">;

export class ModelVote {
  static async FindAllByUser(userId: string, pagination: PaginationParams) {
    const where = { userId };
    const [data, total] = await Promise.all([
      prisma.vote.findMany({
        where,
        orderBy: { dateVote: "desc" },
        skip: pagination.skip,
        take: pagination.limit,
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
      }),
      prisma.vote.count({ where }),
    ]);
    return { data, total };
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
