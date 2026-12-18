import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "./prisma/generated/prisma/client.js";
import multer from "multer";
import cors from "cors";
import { mkdirSync } from "node:fs";
import path from "node:path";
import upload from "./utils/multer.js";
import { deleteMap, getFile, markAsChatted } from "./middleware/getFile.js";
import uplaodFile from "./middleware/uploadFile.js";

const app: Express = express();
export const port: string | undefined = process.env.PORT_BACKEND;
const databaseUrl = process.env.DATABASE_URL ?? "";

export const uploadDirectory = path.resolve("uploads");
mkdirSync(uploadDirectory, { recursive: true });

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(uploadDirectory));

const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(databaseUrl),
});

app.get("/api/maps", getFile);
app.patch("/api/maps/:id/chatted", markAsChatted);
app.delete("/api/maps/:id", deleteMap);
app.post("/api/upload", upload.single("file_maps"), uplaodFile);

app.use((error: Error, req: Request, res: Response, _next: NextFunction) => {
  console.error(error);

  let message = "Upload gagal.";

  if (error instanceof multer.MulterError) {
    message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Ukuran file maksimal 5 MB."
        : error.message;
  } else if (error instanceof Error) {
    message = error.message;
  }

  res.status(400).json({ ok: false, message });
});

app.listen(port, () => {
  console.log(`App successfully running on http://localhost:${port}`);
});
