import multer from "multer";
import { uploadDirectory } from "../app.js";
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const storage = multer.diskStorage({
    destination: (req, res, cb) => {
        cb(null, uploadDirectory);
    },
    filename: (req, file, cb) => {
        const hasExtension = file.originalname.includes(".");
        const baseName = hasExtension
            ? file.originalname.slice(0, file.originalname.lastIndexOf("."))
            : file.originalname;
        const extension = hasExtension
            ? (file.originalname.split(".").pop()?.toLowerCase() ?? "")
            : "";
        const safeName = baseName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "") || "file";
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e5)}`;
        const filename = `${uniqueSuffix}-${safeName}${extension ? `.${extension}` : ""}`;
        cb(null, filename);
    },
});
const upload = multer({
    storage,
    limits: { fileSize: MAX_FILE_SIZE },
    fileFilter: (req, file, cb) => {
        const allowedTypes = ["xlsx", "csv", "sql"];
        const fileExtension = file.originalname.split(".").pop()?.toLowerCase();
        if (!allowedTypes.includes(fileExtension ?? "")) {
            return cb(new Error("Format file harus XLSX, CSV, atau SQL"));
        }
        cb(null, true);
    },
});
export default upload;
