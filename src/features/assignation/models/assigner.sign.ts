import prisma from "../../../config/prisma";
import { assignerType } from "../schemas/assigner.schema";

export class ModelAssignation {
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
