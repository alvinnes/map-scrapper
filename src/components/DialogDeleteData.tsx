import type { ScrapedMap } from "./App";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "./ui/dialog";

interface DialogDeleteeDataProps {
  deleteData: ScrapedMap | null;
  setDeleteData: (data: ScrapedMap | null) => void;
  markError: string;
  marking: boolean;
  fetchDeleteData: () => void;
}

const DialogDeleteeData = (props: DialogDeleteeDataProps) => {
  const { deleteData, setDeleteData, markError, fetchDeleteData, marking } =
    props;
  return (
    <Dialog
      open={deleteData !== null}
      onOpenChange={(open) => !open && setDeleteData(null)}
    >
      <DialogContent className="max-w-md p-6">
        <DialogTitle className="text-xl">
          Apakah anda yakin ingin menghapus data pelanggan ini?
        </DialogTitle>
        <DialogDescription className="mt-2 leading-relaxed">
          Data yang sudah dihapus tidak dapat dikembalikan. Pastikan anda yakin
          sebelum menghapus data ini.
        </DialogDescription>
        {deleteData?.title && (
          <p className="mt-4 rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-zinc-200">
            {deleteData.title}
          </p>
        )}
        {markError && <p className="mt-3 text-sm text-red-300">{markError}</p>}
        <div className="mt-8 flex justify-end gap-2">
          <DialogClose className="cursor-pointer border border-white/10 px-3 py-2 text-sm text-zinc-300">
            Batal
          </DialogClose>
          <button
            type="button"
            onClick={fetchDeleteData}
            disabled={marking}
            className="cursor-pointer rounded-lg bg-red-500 px-3 py-2 text-sm font-medium text-white transition hover:bg-red-400 disabled:opacity-50"
          >
            {marking ? "Menghapus..." : "Hapus Data"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DialogDeleteeData;
