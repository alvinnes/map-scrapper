import { readFileSync, unlinkSync } from "node:fs";
import { parseImportRows, prepareScrapedMaps, } from "../utils/parseData.js";
import { PrismaClient } from "../prisma/generated/prisma/client.js";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
const FILENAME_MAX_LENGTH = 200;
const port = process.env.PORT_BACKEND ?? "3000";
const prisma = new PrismaClient({
    adapter: new PrismaMariaDb(process.env.DATABASE_URL ?? ""),
});
const removeUploadedFile = (filePath) => {
    try {
        unlinkSync(filePath);
    }
    catch (error) {
        console.error(error);
    }
};
const uplaodFile = async (req, res, next) => {
    const file = req.file;
    const rawFileName = req.body?.filename;
    const requestedFileName = typeof rawFileName === "string" ? rawFileName.trim() : "";
    if (!file) {
        res.status(400).json({ ok: false, message: "File tidak ditemukan." });
        return;
    }
    if (!requestedFileName) {
        removeUploadedFile(file.path);
        res.status(400).json({ ok: false, message: "Nama file wajib diisi." });
        return;
    }
    if (requestedFileName.length > FILENAME_MAX_LENGTH) {
        removeUploadedFile(file.path);
        res.status(400).json({
            ok: false,
            message: `Nama file maksimal ${FILENAME_MAX_LENGTH} karakter.`,
        });
        return;
    }
    if (/[\\/]/.test(requestedFileName)) {
        removeUploadedFile(file.path);
        res.status(400).json({
            ok: false,
            message: "Nama file tidak boleh mengandung karakter / atau \\.",
        });
        return;
    }
    const host = req.get("host") ?? `localhost:${port}`;
    const fileUrl = `${req.protocol}://${host}/uploads/${file.filename}`;
    const fileExtension = file.originalname.split(".").pop()?.toLowerCase() ?? "";
    let importRows = [];
    if (fileExtension === "csv" || fileExtension === "xlsx") {
        try {
            const fileBuffer = readFileSync(file.path);
            const rawRows = await parseImportRows(fileBuffer, fileExtension);
            importRows = prepareScrapedMaps(rawRows);
        }
        catch (error) {
            removeUploadedFile(file.path);
            console.error(error);
            res.status(400).json({
                ok: false,
                message: "Gagal membaca isi file. Pastikan format CSV/XLSX valid.",
            });
            return;
        }
        if (importRows.length === 0) {
            removeUploadedFile(file.path);
            res.status(400).json({
                ok: false,
                message: "Tidak ada data yang lolos filter.",
            });
            return;
        }
    }
    try {
        const createdFile = importRows.length > 0
            ? (await prisma.$transaction([
                prisma.map_file.create({
                    data: {
                        path: fileUrl,
                        filename: requestedFileName,
                    },
                }),
                prisma.scraped_maps.createMany({
                    data: importRows,
                    skipDuplicates: true,
                }),
            ]))[0]
            : await prisma.map_file.create({
                data: {
                    path: fileUrl,
                    filename: requestedFileName,
                },
            });
        res.status(200).json({
            ok: true,
            message: importRows.length > 0
                ? `File berhasil diupload. ${importRows.length} data masuk ke database.`
                : "File berhasil diupload.",
            data: createdFile,
            importedRows: importRows.length,
        });
    }
    catch (error) {
        removeUploadedFile(file.path);
        console.error(error);
        res.status(500).json({
            ok: false,
            message: "Gagal menyimpan file ke database.",
        });
    }
    next();
};
export default uplaodFile;
