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

export const markAsChatted = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    res.status(400).json({ ok: false, message: "ID data tidak valid." });
    return;
  }

  const updated = await prisma.scraped_maps.update({
    where: { id },
    data: { chatted: req.body?.chatted !== false },
  });

  res.json({ ok: true, data: updated });
};

export const deleteMap = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    res.status(400).json({ ok: false, message: "ID data tidak valid." });
    return;
  }

  await prisma.scraped_maps.delete({ where: { id } });
  res.status(204).send();
};
