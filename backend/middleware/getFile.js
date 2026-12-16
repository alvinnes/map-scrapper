import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../prisma/generated/prisma/client.js";
const prisma = new PrismaClient({
    adapter: new PrismaMariaDb(process.env.DATABASE_URL ?? ""),
});
export const getFile = async (req, res) => {
    const user = await prisma.scraped_maps.findMany();
    res.json(user);
};
