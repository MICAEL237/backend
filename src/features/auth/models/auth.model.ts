import prisma from "../../../config/prisma";
import { RegisterType } from "../schemas/register.schema";

export class ModelAuth {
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
