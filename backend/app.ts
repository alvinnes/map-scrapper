import express, { type Express, type Request, type Response } from "express";
import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "./prisma/generated/prisma/client.ts";
import cors, { type CorsOptions } from "cors";

const app: Express = express();
const port: string | undefined = process.env.PORT_BACKEND;

app.use(cors());
app.use(express.json());

const databaseUrl = process.env.DATABASE_URL ?? "";

const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(databaseUrl),
});

app.get("/", async (req: Request, res: Response) => {
  const user = await prisma.scraped_maps.findMany();
  res.json(user);
});

app.listen(port, () => {
  console.log(`App successfully running on http://localhost:${port}`);
});
