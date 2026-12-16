import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../prisma/generated/prisma/client.js";
import type { Request, Response } from "express";

const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(process.env.DATABASE_URL ?? ""),
});

export const getFile = async (req: Request, res: Response) => {
  const user = await prisma.scraped_maps.findMany();
  res.json(user);
};
