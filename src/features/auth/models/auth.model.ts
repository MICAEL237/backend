import prisma from "../../../config/prisma";
import {
  DAILY_REJECTION_THRESHOLD,
  getRejectionDayRange,
  LIFETIME_REJECTION_THRESHOLD,
} from "../../../config/abuse-thresholds";
import { RegisterType } from "../schemas/register.schema";

export class ModelAuth {
  static async ListAbusiveUsersForToday() {
    const { start, end } = getRejectionDayRange();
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
      where: { id: { in: eligible.map((entry) => entry.userId) } },
      select: { id: true, first_name: true, last_name: true },
    });
    const usersById = new Map(users.map((user) => [user.id, user]));

    return eligible
      .flatMap((entry) => {
        const user = usersById.get(entry.userId);
        return user
          ? [
              {
                first_name: user.first_name,
                last_name: user.last_name,
                rejectedCount: entry._count._all,
              },
            ]
          : [];
      })
      .sort((a, b) => b.rejectedCount - a.rejectedCount);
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
    try {
      const create = await prisma.user.create({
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
      console.log(data.first_name);
      return create;
    } catch (error) {
      console.log("Prisma createUser", error);
    }
  }

  static async list() {
    try {
      const List = await prisma.user.findMany({
        omit:{password: true}
      }
      );
      return List;
    } catch (error) {
      console.log(error);
    }
  }
  static async selctPasword(email: string) {
    try {
      const password = await prisma.user.findUnique({
        where: { email: email },
        select: { password: true },
      });
      return password;
    } catch (error) {
      console.log("password", error);
    }
  }

  static async User(id: string): Promise<any> {
    try {
      const User = await prisma.user.findFirst({
        where: { id: id },
        omit: { password: true },
      });
      console.log(User);
      return User;
    } catch (error) {
      console.log("user", error);
    }
  }

  static async UpdatePassword(email: string, password: string) {
    try {
      const update = await prisma.user.update({
        where: { email: email },
        data: { password },
      });
      return update;
    } catch (error) {
      console.log("UpdatePassword", error);
    }
  }

  static async UpdateRole(email: string, role: any) {
    try {
      const update = await prisma.user.update({
        where: { email: email },
        data: { role: role },
      });

      return update
    } catch (error) {
      console.log("UpdateRole", error);
    }
  }
}
