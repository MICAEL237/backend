import prisma from "../../../config/prisma";

export class ModelAdmin {
  static async findUser(email: string) {

    try {
      console.log(email)
      console.log("ici")
      const id = await prisma.user.findUnique({
        where: { email: email },
        select: { communeId: true },
      });
            console.log("la", id)


      if (id === null) {
                    console.log("la le pb")

        return "pas de commune";
      }
      const user = await prisma.user.findMany({
        orderBy: {first_name: "asc"},
        where: { communeId: id.communeId, role: { not: "admin"} },
        select: { first_name: true, last_name: true, email: true, tel: true, role:true },
      });
                          console.log("la le pb", user)

      return user;
    } catch (error) {
      console.log("findbyUsercommune", error);
    }
  }



   static async findUserAG(email: string) {

    try {
      console.log(email)
      console.log("ici")
      const id = await prisma.user.findUnique({
        where: { email: email },
        select: { communeId: true },
      });
            console.log("la", id)


      if (id === null) {
                    console.log("la le pb")

        return "pas de commune";
      }
      const user = await prisma.user.findMany({
        where: { communeId: id.communeId, role: "agent_municipale" },
        select: { id: true, first_name: true, last_name: true, email: true, tel: true, role:true },
      });
                          console.log("la le pb", user)

      return user;
    } catch (error) {
      console.log("findbyUsercommune", error);
    }
  }
}


