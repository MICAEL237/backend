import prisma from "../../../config/prisma";
import type { PaginationParams } from "../../../config/pagination";

export  class ModelCategorie{
    static async read (pagination: PaginationParams){
        const [data, total] = await Promise.all([
            prisma.categorie.findMany({
                orderBy: {nom: "asc"},
                skip: pagination.skip,
                take: pagination.limit,
            }),
            prisma.categorie.count(),
        ]);
        return { data, total };
    }

       static async readId (id: string){
        const read = await prisma.categorie.findFirst({
            where: {id},
            orderBy: {nom: "asc"}
        })
        return read
    }
}