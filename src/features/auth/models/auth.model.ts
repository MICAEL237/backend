import prisma from "../../../config/prisma";
import {
  DAILY_REJECTION_THRESHOLD,
  getRejectionDayRange,
  LIFETIME_REJECTION_THRESHOLD,
} from "../../../config/abuse-thresholds";
import { RegisterType } from "../schemas/register.schema";
import type { PaginationParams } from "../../../config/pagination";

export class ModelAuth {
  static async ListAbusiveUsersForToday(pagination: PaginationParams) {
    const { start, end } = getRejectionDayRange();
    const [pageEligible, totalRows] = await Promise.all([
      prisma.$queryRaw<Array<{ userId: string; rejectedCount: number }>>`
        SELECT "userId", COUNT(*)::int AS "rejectedCount"
        FROM "SignalementRejet"
        WHERE "rejeteLe" >= ${start} AND "rejeteLe" < ${end}
        GROUP BY "userId"
        HAVING COUNT(*) >= ${DAILY_REJECTION_THRESHOLD}
        ORDER BY COUNT(*) DESC, "userId" ASC
        LIMIT ${pagination.limit} OFFSET ${pagination.skip}
      `,
      prisma.$queryRaw<Array<{ total: number }>>`
        SELECT COUNT(*)::int AS total
        FROM (
          SELECT "userId"
          FROM "SignalementRejet"
          WHERE "rejeteLe" >= ${start} AND "rejeteLe" < ${end}
          GROUP BY "userId"
          HAVING COUNT(*) >= ${DAILY_REJECTION_THRESHOLD}
        ) AS daily_users
      `,
    ]);
    const total = totalRows[0]?.total ?? 0;
    if (pageEligible.length === 0) {
      return { data: [], total };
    }

    const users = await prisma.user.findMany({
      where: { id: { in: pageEligible.map((entry) => entry.userId) } },
      select: { id: true, first_name: true, last_name: true },
    });
    const usersById = new Map(users.map((user) => [user.id, user]));

    const data = pageEligible
      .flatMap((entry) => {
        const user = usersById.get(entry.userId);
        return user
          ? [
              {
                first_name: user.first_name,
                last_name: user.last_name,
                rejectedCount: entry.rejectedCount,
              },
            ]
          : [];
      })
    return { data, total };
  }

  static async RecordWarningsForUsersAtDailyThreshold() {
    const { dayKey, start, end } = getRejectionDayRange();
    const dailyCounts = await prisma.signalementRejet.groupBy({
      by: ["userId"],
      where: { rejeteLe: { gte: start, lt: end } },
      _count: { _all: true },
    });
    const eligible = dailyCounts.filter(
      (entry) => entry._count._all >= DAILY_REJECTION_THRESHOLD,
    );

    if (eligible.length === 0) {
      return [];
    }

    const users = await prisma.user.findMany({
      where: {
        id: { in: eligible.map((entry) => entry.userId) },
        isActive: true,
      },
      select: { id: true, email: true },
    });
    const emails: string[] = [];

    for (const user of users) {
      const warning = await prisma.avertissementRejet.createMany({
        data: [{ userId: user.id, jour: dayKey }],
        skipDuplicates: true,
      });

      if (warning.count > 0) {
        emails.push(user.email);
      }
    }

    return emails;
  }

  static async DeactivateUsersAtRejectionThreshold() {
    const lifetimeCounts = await prisma.signalementRejet.groupBy({
      by: ["userId"],
      _count: { _all: true },
    });
    const eligible = lifetimeCounts.filter(
      (entry) => entry._count._all >= LIFETIME_REJECTION_THRESHOLD,
    );
    const deactivatedUsers: { email: string }[] = [];

    for (const entry of eligible) {
      const update = await prisma.user.updateMany({
        where: { id: entry.userId, isActive: true },
        data: { isActive: false },
      });

      if (update.count > 0) {
        const user = await prisma.user.findUnique({
          where: { id: entry.userId },
          select: { email: true },
        });

        if (!user) {
          throw new Error(`Utilisateur ${entry.userId} introuvable après désactivation`);
        }

        deactivatedUsers.push(user);
      }
    }

    return deactivatedUsers;
  }

  static async createUser(data: RegisterType) {
    return prisma.user.create({
      data: {
        first_name: data.first_name,
        last_name: data.last_name,
        password: data.password,
        tel: data.tel,
        email: data.email,
        commune: {
          connect: {
            id: data.communeId,
          },
        },
      },
    });
  }

  static async list(pagination: PaginationParams) {
    const [data, total] = await Promise.all([
      prisma.user.findMany({
        omit: { password: true },
        orderBy: [{ first_name: "asc" }, { last_name: "asc" }],
        skip: pagination.skip,
        take: pagination.limit,
      }),
      prisma.user.count(),
    ]);
    return { data, total };
  }

  static async listForNotification() {
    return prisma.user.findMany({
      select: { email: true, first_name: true, last_name: true },
    });
  }
  static async selctPasword(email: string) {
    return prisma.user.findUnique({
      where: { email },
      select: { password: true },
    });
  }

  static async User(id: string): Promise<any> {
    return prisma.user.findFirst({
      where: { id },
      omit: { password: true },
    });
  }

  static async FindUserForTokenRefresh(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, role: true, isActive: true },
    });
  }

  static async FindPasswordOtp(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        otpTpken: true,
        otpExpiresAt: true,
        otpAttempts: true,
        otpVerifiedAt: true,
      },
    });
  }

  static async StorePasswordOtp(
    userId: string,
    otpHash: string,
    expiresAt: Date,
  ) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        otpTpken: otpHash,
        otpExpiresAt: expiresAt,
        otpAttempts: 0,
        otpVerifiedAt: null,
      },
    });
  }

  static async IncrementPasswordOtpAttempts(
    userId: string,
    otpHash: string,
    now: Date,
  ) {
    return prisma.user.updateMany({
      where: {
        id: userId,
        otpTpken: otpHash,
        otpAttempts: { lt: 3 },
        otpExpiresAt: { gt: now },
        otpVerifiedAt: null,
      },
      data: { otpAttempts: { increment: 1 } },
    });
  }

  static async MarkPasswordOtpVerified(
    userId: string,
    otpHash: string,
    attempts: number,
    now: Date,
  ) {
    return prisma.user.updateMany({
      where: {
        id: userId,
        otpTpken: otpHash,
        otpAttempts: attempts,
        otpExpiresAt: { gt: now },
        otpVerifiedAt: null,
      },
      data: { otpVerifiedAt: now },
    });
  }

  static async ClearPasswordOtp(userId: string, otpHash?: string) {
    return prisma.user.updateMany({
      where: {
        id: userId,
        ...(otpHash ? { otpTpken: otpHash } : {}),
      },
      data: {
        otpTpken: null,
        otpExpiresAt: null,
        otpAttempts: 0,
        otpVerifiedAt: null,
      },
    });
  }

  static async UpdatePasswordWithVerifiedOtp(
    userId: string,
    password: string,
    now: Date,
  ) {
    return prisma.user.updateMany({
      where: {
        id: userId,
        otpTpken: { not: null },
        otpExpiresAt: { gt: now },
        otpVerifiedAt: { not: null },
      },
      data: {
        password,
        otpTpken: null,
        otpExpiresAt: null,
        otpAttempts: 0,
        otpVerifiedAt: null,
      },
    });
  }

  static async ClearExpiredPasswordOtps(now: Date) {
    return prisma.user.updateMany({
      where: { otpExpiresAt: { lte: now } },
      data: {
        otpTpken: null,
        otpExpiresAt: null,
        otpAttempts: 0,
        otpVerifiedAt: null,
      },
    });
  }

  static async UpdateRole(email: string, role: any) {
    return prisma.user.update({
      where: { email },
      data: { role },
    });
  }
}
