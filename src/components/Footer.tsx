import { useMemo } from "react";
import type { ScrapedMap } from "./App";
import { ChevronLeft, ChevronRight } from "lucide-react";

const ITEMS_PER_PAGE = 8;

type FooterProps = {
  filteredMaps: ScrapedMap[];
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  maps: ScrapedMap[];
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  selectedCategory: string;
  setSelectedCategory: React.Dispatch<React.SetStateAction<string>>;
  totalPages: number;
  safePage: number;
  startIndex: number;
};

const getPageNumbers = (current: number, total: number): (number | "...")[] => {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 3) {
    return [1, 2, 3, 4, "...", total];
  }
  if (current >= total - 2) {
    return [1, "...", total - 3, total - 2, total - 1, total];
  }
  return [1, "...", current - 1, current, current + 1, "...", total];
};

const Footer = (props: FooterProps) => {
  const {
    filteredMaps,
    safePage,
    totalPages,
    startIndex,
    maps,
    search,
    selectedCategory,
    setSelectedCategory,
    setSearch,
    setCurrentPage,
  } = props;

  const pageNumbers = useMemo(
    () => getPageNumbers(safePage, totalPages),
    [safePage, totalPages],
  );

  return (
    <footer className="flex flex-col gap-3 border-t border-white/10 bg-[#2a2a30]/80 px-4 py-4 text-xs text-zinc-300 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4.75">
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
        <span className="truncate">
          Showing{" "}
          <strong className="font-semibold text-white">
            {filteredMaps.length === 0 ? 0 : startIndex + 1}–
            {Math.min(startIndex + ITEMS_PER_PAGE, filteredMaps.length)}
          </strong>{" "}
          of{" "}
          <strong className="font-semibold text-white">
            {filteredMaps.length}
          </strong>{" "}
          records
          {filteredMaps.length !== maps.length && (
            <span className="text-zinc-400"> (from {maps.length} total)</span>
          )}
        </span>
        {(search || selectedCategory !== "all") && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSelectedCategory("all");
              setCurrentPage(1);
            }}
            className="cursor-pointer font-medium text-zinc-200 underline-offset-4 hover:text-white hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>
      {filteredMaps.length > 0 && (
        <div className="flex w-full items-center justify-between gap-1.5 sm:w-auto sm:justify-end">
          <button
            type="button"
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            disabled={safePage === 1}
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-[#1b1b1f]/90 px-2.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          {pageNumbers.map((page, index) =>
            page === "..." ? (
              <span
                key={`ellipsis-${index}`}
                className="px-1.5 text-zinc-500 select-none"
              >
                ...
              </span>
            ) : (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`inline-flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg border px-2 text-xs font-medium transition ${
                  page === safePage
                    ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-300"
                    : "border-white/15 bg-[#1b1b1f]/90 text-zinc-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {page}
              </button>
            ),
          )}

          <button
            type="button"
            onClick={() =>
              setCurrentPage((prev) => Math.min(totalPages, prev + 1))
            }
            disabled={safePage === totalPages}
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-[#1b1b1f]/90 px-2.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </footer>
  );
};

export default Footer;
