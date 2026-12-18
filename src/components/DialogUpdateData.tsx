import type { ScrapedMap } from "./App";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "./ui/dialog";

interface DialogUpdateDataProps {
  selectedMap: ScrapedMap | null;
  setSelectedMap: (data: ScrapedMap | null) => void;
  markError: string;
  marking: boolean;
  markAsChatted: () => void;
}

const DialogUpdateData = (props: DialogUpdateDataProps) => {
  const { selectedMap, setSelectedMap, markError, markAsChatted, marking } =
    props;
  return (
    <Dialog
      open={selectedMap !== null}
      onOpenChange={(open) => !open && setSelectedMap(null)}
    >
      <DialogContent className="max-w-md p-6">
        <DialogTitle>
          {selectedMap?.chatted
            ? "Kembalikan status map?"
            : "Tandai map sudah di chat?"}
        </DialogTitle>
        <DialogDescription className="mt-2 leading-relaxed">
          {selectedMap?.chatted
            ? "Data akan dikembalikan menjadi belum di-chat dan garis tengah akan dihapus."
            : "Data akan ditandai sebagai sudah di-chat dan seluruh row akan dicoret. Tindakan ini tidak menghapus data."}
        </DialogDescription>
        {selectedMap?.title && (
          <p className="mt-4 rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-zinc-200">
            {selectedMap.title}
          </p>
        )}
        {markError && <p className="mt-3 text-sm text-red-300">{markError}</p>}
        <div className="mt-8 flex justify-end gap-2">
          <DialogClose className="cursor-pointer border border-white/10 px-3 py-2 text-sm text-zinc-300">
            Batal
          </DialogClose>
          <button
            type="button"
            onClick={markAsChatted}
            disabled={marking}
            className="cursor-pointer rounded-lg bg-emerald-500 px-3 py-2 text-sm font-medium text-black transition hover:bg-emerald-400 disabled:opacity-50"
          >
            {marking
              ? "Menyimpan..."
              : selectedMap?.chatted
                ? "Kembalikan status"
                : "Tandai sudah chat"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DialogUpdateData;
