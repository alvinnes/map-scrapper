import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  FilePlusCornerIcon,
  Loader2,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import {
  Dialog,
  DialogClose,
  DialogCloseIcon,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = [".xlsx", ".csv", ".sql"];

type SubmitStatus = {
  type: "success" | "error";
  title: string;
  message: string;
};

type UploadDialogProps = {
  onUploaded?: () => void | Promise<void>;
};

const formatFileSize = (bytes: number) =>
  `${(bytes / 1024 / 1024).toFixed(2)} MB`;

const UploadDialog = ({ onUploaded }: UploadDialogProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [nameError, setNameError] = useState("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus | null>(null);

  const clearSelectedFile = () => {
    setFile(null);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const resetForm = () => {
    clearSelectedFile();
    setFileName("");
    setNameError("");
    setDragging(false);
    setIsUploading(false);
    setSubmitStatus(null);
  };

  const validateFile = (candidate: File | undefined) => {
    if (!candidate) return;

    setSubmitStatus(null);

    const name = candidate.name.toLowerCase();
    const validExt = ACCEPTED_TYPES.some((ext) => name.endsWith(ext));
    if (!validExt) {
      setFile(null);
      setError("Format file harus XLSX, CSV, atau SQL.");
      return;
    }

    if (candidate.size > MAX_FILE_SIZE) {
      setFile(null);
      setError("Ukuran file maksimal 5 MB.");
      return;
    }

    setError("");
    setFile(candidate);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) =>
    validateFile(event.target.files?.[0]);

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    validateFile(event.dataTransfer.files?.[0]);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isUploading) return;

    setSubmitStatus(null);

    if (!file) {
      setError("Pilih satu file sebelum melanjutkan.");
      return;
    }

    const trimmedFileName = fileName.trim();
    if (!trimmedFileName) {
      setNameError("Nama file wajib diisi.");
      return;
    }

    setNameError("");
    setError("");
    setIsUploading(true);

    const url = import.meta.env.VITE_API_URL;
    const formData = new FormData();
    formData.append("file_maps", file);
    formData.append("filename", trimmedFileName);

    try {
      const upload = await fetch(`${url}/api/upload`, {
        method: "POST",
        body: formData,
      });
      const response = (await upload.json().catch(() => null)) as {
        message?: string;
      } | null;

      if (!upload.ok) {
        throw new Error(response?.message ?? "Upload gagal.");
      }

      setSubmitStatus({
        type: "success",
        title: "Upload berhasil",
        message: response?.message ?? "File berhasil diupload.",
      });
      clearSelectedFile();
      setFileName("");
      setNameError("");

      if (onUploaded) {
        Promise.resolve(onUploaded()).catch((error) => console.error(error));
      }
    } catch (err) {
      setSubmitStatus({
        type: "error",
        title: "Upload gagal",
        message:
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat mengupload file.",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen: boolean) => {
        if (isUploading) return;
        setOpen(nextOpen);
        if (!nextOpen) resetForm();
      }}
    >
      <DialogTrigger className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-3.5 text-sm font-medium text-emerald-300 transition hover:border-emerald-300/50 hover:bg-emerald-500/25 focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:outline-none">
        <Upload className="size-3.5" />
        Upload
      </DialogTrigger>
      <DialogContent>
        <div className="border-b border-white/10 bg-linear-to-br from-emerald-500/15 via-transparent to-transparent p-6">
          <DialogCloseIcon />
          <div className="mb-3 flex size-11 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-500/15 text-emerald-300">
            <FilePlusCornerIcon className="size-5" />
          </div>
          <DialogTitle>Upload File</DialogTitle>
          <DialogDescription className="mt-1">
            Tambahkan satu file untuk data Anda.
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {submitStatus && (
            <Alert
              variant={
                submitStatus.type === "success" ? "success" : "destructive"
              }
              className="animate-in fade-in slide-in-from-top-1 relative pr-10 duration-200"
            >
              {submitStatus.type === "success" ? (
                <CheckCircle2 />
              ) : (
                <AlertCircle />
              )}
              <AlertTitle>{submitStatus.title}</AlertTitle>
              <AlertDescription>{submitStatus.message}</AlertDescription>
              <button
                type="button"
                onClick={() => setSubmitStatus(null)}
                aria-label="Tutup notifikasi"
                className="absolute top-3 right-3 cursor-pointer rounded-full p-1 text-current/60 transition-colors hover:bg-white/10 hover:text-current"
              >
                <X className="size-3.5" />
              </button>
            </Alert>
          )}

          <div>
            <label htmlFor="filename">
              <p className="mb-1 ml-1 text-sm font-semibold text-zinc-200">
                Nama File
              </p>
              <input
                id="filename"
                name="filename"
                type="text"
                value={fileName}
                maxLength={200}
                placeholder="cth. data-maps-jakarta"
                onChange={(event) => {
                  setFileName(event.target.value);
                  setNameError("");
                  setSubmitStatus(null);
                }}
                className={`group relative flex size-full min-h-13 items-center justify-center overflow-hidden rounded-xl border border-dashed px-4 text-sm text-white outline-0 transition hover:border-emerald-400/60 hover:bg-emerald-500/6 ${nameError ? "border-red-400/70" : "border-white/20"}`}
              />
              {nameError && (
                <p
                  role="alert"
                  className="mt-2 ml-1 text-xs font-medium text-red-300"
                >
                  {nameError}
                </p>
              )}
            </label>
          </div>
          <div>
            <label
              htmlFor="upload-file"
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`group relative flex min-h-55 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed transition ${dragging ? "border-emerald-300 bg-emerald-500/15" : "border-white/20 bg-white/3 hover:border-emerald-400/60 hover:bg-emerald-500/6"} ${error ? "border-red-400/70" : ""}`}
            >
              <input
                ref={inputRef}
                id="upload-file"
                name="file_maps"
                type="file"
                accept=".xlsx,.csv,.sql"
                onChange={handleChange}
                className="sr-only"
              />
              {file ? (
                <div className="flex w-full flex-col items-center px-6 text-center">
                  <span className="mb-3 flex size-16 items-center justify-center rounded-2xl border border-emerald-400/25 bg-emerald-500/15 text-emerald-300">
                    <FileText className="size-7" />
                  </span>
                  <p className="max-w-full truncate text-sm font-medium text-zinc-100">
                    {file.name}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {formatFileSize(file.size)} - siap diupload
                  </p>
                  <span className="mt-4 rounded-lg bg-black/30 px-3 py-2 text-xs text-zinc-300">
                    Klik untuk mengganti file
                  </span>
                </div>
              ) : (
                <div className="px-6 text-center">
                  <span className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-white/8 text-zinc-300 transition group-hover:scale-105 group-hover:text-emerald-300">
                    <FilePlusCornerIcon className="size-5" />
                  </span>
                  <p className="text-sm font-medium text-zinc-100">
                    Klik untuk memilih atau drag file ke sini
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    XLSX, CSV, SQL - maksimal 5 MB
                  </p>
                </div>
              )}
            </label>
            {error && (
              <p role="alert" className="mt-2 text-xs font-medium text-red-300">
                {error}
              </p>
            )}
          </div>

          {file && (
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/4 p-3">
              <FileText className="size-5 shrink-0 text-emerald-300" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-zinc-100">{file.name}</p>
                <p className="text-xs text-zinc-500">
                  {formatFileSize(file.size)}
                </p>
              </div>
              <button
                type="button"
                onClick={clearSelectedFile}
                aria-label="Hapus file"
                className="cursor-pointer rounded-lg p-2 text-zinc-400 transition hover:bg-red-500/15 hover:text-red-300"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          )}

          <div className="flex justify-end gap-2 border-t border-white/10 pt-5">
            <DialogClose
              type="button"
              onClick={resetForm}
              disabled={isUploading}
              className="border border-white/15 px-4 py-2 text-sm text-zinc-300 hover:bg-white/8 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Batal
            </DialogClose>
            <button
              type="submit"
              disabled={!file || isUploading}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-[#102119] transition hover:bg-emerald-300 focus-visible:ring-2 focus-visible:ring-emerald-300/70 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUploading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Upload className="size-4" />
              )}
              {isUploading ? "Mengunggah..." : "Upload file"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default UploadDialog;
