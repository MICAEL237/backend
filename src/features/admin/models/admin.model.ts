import prisma from "../../../config/prisma";
import type { PaginationParams } from "../../../config/pagination";

export class ModelAdmin {
  static async findUser(email: string, pagination: PaginationParams) {
    const currentUser = await prisma.user.findUnique({
      where: { email },
      select: { communeId: true },
    });

    if (!currentUser) {
      return null;
    }

    const where = {
      communeId: currentUser.communeId,
      role: { not: "admin" as const },
    };
    const [data, total] = await Promise.all([
      prisma.user.findMany({
        orderBy: [{ first_name: "asc" }, { last_name: "asc" }],
        where,
        skip: pagination.skip,
        take: pagination.limit,
        select: {
          first_name: true,
          last_name: true,
          email: true,
          tel: true,
          role: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    return { data, total };
  }

  static async findUserAG(email: string, pagination: PaginationParams) {
    const currentUser = await prisma.user.findUnique({
      where: { email },
      select: { communeId: true },
    });

    if (!currentUser) {
      return null;
    }

    const where = {
      communeId: currentUser.communeId,
      role: "agent_municipale" as const,
    };
    const [data, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: [{ first_name: "asc" }, { last_name: "asc" }],
        skip: pagination.skip,
        take: pagination.limit,
        select: {
          id: true,
          first_name: true,
          last_name: true,
          email: true,
          tel: true,
          role: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    return { data, total };
  }
}


