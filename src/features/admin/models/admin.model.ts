import prisma from "../../../config/prisma";

export class ModelAdmin {
  static async findUser(email: string) {

    try {
      const id = await prisma.user.findUnique({
        where: { email: email },
        select: { communeId: true },
      });

      if (id === null) {
        return "pas de commune";
      }
      const user = await prisma.user.findMany({
        where: { communeId: id.communeId },
        select: { first_name: true, last_name: true, email: true, tel: true, role:true },
      });
      return user;
    } catch (error) {
      console.log("findbyUsercommune", error);
    }
  }
}
