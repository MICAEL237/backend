import prisma from "../../../config/prisma";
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


    static async UpdateStatus(id: string, status: any) {
    try {
      const update = await prisma.signalemment.update({
        where: { id: id },
        data: { status: status },
      });

      return update
    } catch (error) {
      console.log("UpdateRole", error);
    }
  }

}
