import prisma from "../../../config/prisma";
import { assignerType } from "../schemas/assigner.schema";

export class ModelAssignation {
  static async ReadAgentsByCommune(communeId: string) {
    return prisma.commune.findUnique({
      where: { id: communeId },
      select: {
        id: true,
        nom: true,
        user: {
          where: { role: "agent_municipale" },
          orderBy: [{ first_name: "asc" }, { last_name: "asc" }],
          select: {
            id: true,
            first_name: true,
            last_name: true,
            email: true,
            tel: true,
            assignation: {
              where: {
                signalement: { is: { commune: communeId } },
              },
              orderBy: { creer_le: "desc" },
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
                    latitude: true,
                    longitude: true,
                    status: true,
                    creer_le: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  static async Create(data: assignerType) {
    try {
      const create = await prisma.assignation.create({
        data: data,
      });
      return create;
    } catch (error) {
      console.log("erreur assignation", error);
    }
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
