import prisma from "../../../config/prisma";
import type { PaginationParams } from "../../../config/pagination";

export class ModelCommune {
  static async readList(pagination: PaginationParams) {
    const [data, total] = await Promise.all([
      prisma.commune.findMany({
        orderBy: { nom: "asc" },
        skip: pagination.skip,
        take: pagination.limit,
      }),
      prisma.commune.count(),
    ]);
    return { data, total };
  }


   static async readListId(id: string) {
    return prisma.commune.findFirst({
      where: { id },
    });
  }
}
