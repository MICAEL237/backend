import prisma from "../../../config/prisma";
import {
  DAILY_REJECTION_THRESHOLD,
  getRejectionDayRange,
  LIFETIME_REJECTION_THRESHOLD,
} from "../../../config/abuse-thresholds";
import { status as SignalementStatus } from "../../../../generated/prisma";
import { TypeSigna } from "../schemas/schema.signalemment";

export class ModelSignalemment {
  static async create(data: TypeSigna) {
    try {
      const create = await prisma.signalemment.create({
        data: {
          description: data.description,
          image: data.image!,
          latitude: data.latitude,
          longitude: data.longitude,
          lieu: data.lieu,
          motif: data.motif,

          communeid: {
            connect: {
              id: data.commune,
            },
          },

          UderId: {
            connect: {
              id: data.user,
            },
          },

          categorieId: {
            connect: {
              id: data.categorie,
            },
          },
        },
      });
      return create;
    } catch (error) {
      console.log("createSignalemment", error);
    }
  }

  static async ReadSign() {
    try {
      const read = await prisma.signalemment.findMany();
      return read;
    } catch (error) {
      console.log(error);
    }
  }

  static async ReadById(id: string) {
    try {
      const detail = await prisma.signalemment.findFirst({
        where: {id: id}
      });
      return detail;
    } catch (error) {
      console.log(error);
    }
  }


   static async ReadByUser(user: string) {
    try {
      const detail = await prisma.signalemment.findMany({
        where: {user: user}
      });
      console.log(detail)
      return detail;
    } catch (error) {
      console.log(error);
    }
  }

  static async ReadSignBycat(categorie: string) {
    try {
      const read = await prisma.signalemment.findMany({
        where: { categorie: categorie },
      });
      return read;
    } catch (error) {
      console.log(error);
    }
  }

  static async ReadSignByTime() {
    try {
      const read = await prisma.signalemment.findMany({
        orderBy: { creer_le: "desc" },
      
      });
      return read;
    } catch (error) {
      console.log(error);
    }
  }

  static async ReadSignBySattus(status: any) {
    console.log(status)
    try {
      const read = await prisma.signalemment.findMany({
        where: { status: status },
        orderBy: { creer_le: "desc" },
      });
      return read;
    } catch (error) {
      console.log(error);
    }
  }

  static async ReadSignByComune(commune: string) {
    try {
      const read = await prisma.signalemment.findMany({
        where: { commune: commune },
        orderBy: { creer_le: "asc" },
      });
      return read;
    } catch (error) {
      console.log(error);
    }
  }


    static async UpdateStatus(
    id: string,
    status: SignalementStatus,
    motif?: string,
  ) {
      return prisma.$transaction(async (transaction) => {
        const current = await transaction.signalemment.findUnique({
          where: { id },
          select: { status: true, user: true },
      });

        if (!current) {
          return null;
        }

        const signalement = await transaction.signalemment.update({
          where: { id },
          data: { status, motif },
        });

        let deactivatedUser: {
          email: string;
          first_name: string;
          last_name: string;
        } | null = null;
        let warningUser: { email: string } | null = null;

        if (
          status === SignalementStatus.refusé &&
          current.status !== SignalementStatus.refusé
        ) {
          const rejection = await transaction.signalementRejet.createMany({
            data: [{ signalementId: id, userId: current.user }],
            skipDuplicates: true,
          });

          if (rejection.count > 0) {
            const { dayKey, start, end } = getRejectionDayRange();
            const dailyCount = await transaction.signalementRejet.count({
              where: {
                userId: current.user,
                rejeteLe: { gte: start, lt: end },
              },
            });

            if (dailyCount >= DAILY_REJECTION_THRESHOLD) {
              const user = await transaction.user.findUnique({
                where: { id: current.user },
                select: { email: true, isActive: true },
              });

              if (user?.isActive) {
                const warning =
                  await transaction.avertissementRejet.createMany({
                    data: [{ userId: current.user, jour: dayKey }],
                    skipDuplicates: true,
                  });

                if (warning.count > 0) {
                  warningUser = { email: user.email };
                }
              }
            }

            const rejectionCount = await transaction.signalementRejet.count({
              where: { userId: current.user },
            });

            if (rejectionCount >= LIFETIME_REJECTION_THRESHOLD) {
              const disabled = await transaction.user.updateMany({
                where: { id: current.user, isActive: true },
                data: { isActive: false },
              });

              if (disabled.count > 0) {
                deactivatedUser = await transaction.user.findUnique({
                  where: { id: current.user },
                  select: {
                    email: true,
                    first_name: true,
                    last_name: true,
                  },
                });
              }
            }
          }
        }

        return { signalement, deactivatedUser, warningUser };
      });
  }

}
