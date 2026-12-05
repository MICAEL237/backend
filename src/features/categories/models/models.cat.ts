import prisma from "../../../config/prisma";

export  class ModelCategorie{
    static async read (){
        const read = await prisma.categorie.findMany({
            orderBy: {nom: "asc"}
        })
        return read
    }

       static async readId (id: string){
        const read = await prisma.categorie.findFirst({
            where: {id},
            orderBy: {nom: "asc"}
        })
        return read
    }
}