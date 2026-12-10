import prisma from "../../../config/prisma";
import { assignerType } from "../schemas/assigner.schema";
import type { PaginationParams } from "../../../config/pagination";

export class ModelAssignation {
  static async ReadByAgent(userId: string, pagination: PaginationParams) {
    const where = { userId };
    const [data, total] = await Promise.all([
      prisma.assignation.findMany({
        where,
        orderBy: { creer_le: "desc" },
        skip: pagination.skip,
        take: pagination.limit,
        select: {
          createdBy: true,
          creer_le: true,
          signalement: {
            select: {
              id: true,
              description: true,
              lieu: true,
              categorieId: { select: { id: true, nom: true } },
              image: true,
              media: true,
              latitude: true,
              longitude: true,
              status: true,
              creer_le: true,
            },
          },
        },
      }),
      prisma.assignation.count({ where }),
    ]);
    return { data, total };
  }

  static async ReadAgentsByCommune(
    communeId: string,
    pagination: PaginationParams,
  ) {
    const agentWhere = { communeId, role: "agent_municipale" as const };

    const [commune, agents, totalAgents] = await Promise.all([
      prisma.commune.findUnique({
        where: { id: communeId },
        select: { id: true, nom: true },
      }),
      prisma.user.findMany({
        where: agentWhere,
        orderBy: [{ first_name: "asc" }, { last_name: "asc" }],
        skip: pagination.skip,
        take: pagination.limit,
        select: {
          id: true,
          first_name: true,
          last_name: true,
          email: true,
          tel: true,
          assignation: {
            where: { signalement: { is: { commune: communeId } } },
            orderBy: { creer_le: "desc" },
            skip: pagination.skip,
            take: pagination.limit,
            select: {
              createdBy: true,
              creer_le: true,
              signalement: {
                select: {
                  id: true,
                  description: true,
                  lieu: true,
                  categorieId: { select: { id: true, nom: true } },
                  image: true,
                  media: true,
                  latitude: true,
                  longitude: true,
                  status: true,
                  creer_le: true,
                },
              },
            },
          },
        },
      }),
      prisma.user.count({ where: agentWhere }),
    ]);

    if (!commune) {
      return null;
    }

    const agentIds = agents.map(({ id }) => id);
    const assignmentCounts = agentIds.length
      ? await prisma.assignation.groupBy({
          by: ["userId"],
          where: {
            userId: { in: agentIds },
            signalement: { is: { commune: communeId } },
          },
          _count: { _all: true },
        })
      : [];
    const countsByAgent = new Map(
      assignmentCounts.map((entry) => [entry.userId, entry._count._all]),
    );

    return {
      ...commune,
      agents: agents.map(({ assignation, ...agent }) => ({
        ...agent,
        assignation,
        totalSignalements: countsByAgent.get(agent.id) ?? 0,
      })),
      totalAgents,
    };
  }

  static async Create(data: assignerType) {
    return prisma.assignation.create({ data });
  }

  static async Delete(userId: string, signalementId: string) {
    const supprimer = await prisma.assignation.delete({
      where: {
        userId_signalementId: {
          userId: userId,
          signalementId: signalementId,
        },
      },
    });

    return supprimer
  }
}
