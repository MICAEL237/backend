import prisma from "../../../config/prisma";
import {
  DAILY_REJECTION_THRESHOLD,
  getRejectionDayRange,
  LIFETIME_REJECTION_THRESHOLD,
} from "../../../config/abuse-thresholds";
import { status as SignalementStatus } from "../../../../generated/prisma";
import { TypeSigna } from "../schemas/schema.signalemment";
import type { PaginationParams } from "../../../config/pagination";

export class ModelSignalemment {
  static async create(data: TypeSigna) {
    return prisma.signalemment.create({
      data: {
        description: data.description,
        image: data.image ?? null,
        media: data.media ?? [],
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
  }

  static async ReadSign(pagination: PaginationParams) {
    const [data, total] = await Promise.all([
      prisma.signalemment.findMany({
        orderBy: { creer_le: "desc" },
        skip: pagination.skip,
        take: pagination.limit,
      }),
      prisma.signalemment.count(),
    ]);
    return { data, total };
  }

  static async ReadById(id: string) {
    return prisma.signalemment.findFirst({
      where: { id },
    });
  }


  static async ReadByUser(user: string, pagination: PaginationParams) {
    const where = { user };
    const [data, total] = await Promise.all([
      prisma.signalemment.findMany({
        where,
        orderBy: { creer_le: "desc" },
        skip: pagination.skip,
        take: pagination.limit,
      }),
      prisma.signalemment.count({ where }),
    ]);
    return { data, total };
  }

  static async ReadSignBycat(categorie: string, pagination: PaginationParams) {
    const where = { categorie };
    const [data, total] = await Promise.all([
      prisma.signalemment.findMany({
        where,
        orderBy: { creer_le: "desc" },
        skip: pagination.skip,
        take: pagination.limit,
      }),
      prisma.signalemment.count({ where }),
    ]);
    return { data, total };
  }

  static async ReadSignByTime(pagination: PaginationParams) {
    const [data, total] = await Promise.all([
      prisma.signalemment.findMany({
        orderBy: { creer_le: "desc" },
        skip: pagination.skip,
        take: pagination.limit,
      }),
      prisma.signalemment.count(),
    ]);
    return { data, total };
  }

  static async ReadSignBySattus(
    status: any,
    pagination: PaginationParams,
  ) {
    const where = { status };
    const [data, total] = await Promise.all([
      prisma.signalemment.findMany({
        where,
        orderBy: { creer_le: "desc" },
        skip: pagination.skip,
        take: pagination.limit,
      }),
      prisma.signalemment.count({ where }),
    ]);
    return { data, total };
  }

  static async ReadSignByComune(
    commune: string,
    pagination: PaginationParams,
  ) {
    const where = { commune };
    const [data, total] = await Promise.all([
      prisma.signalemment.findMany({
        where,
        orderBy: { creer_le: "asc" },
        skip: pagination.skip,
        take: pagination.limit,
      }),
      prisma.signalemment.count({ where }),
    ]);
    return { data, total };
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
