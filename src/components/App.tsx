import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Database,
  ExternalLink,
  Loader2,
  MessageCircle,
  Phone,
  RefreshCw,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { formatDistanceToNow } from "date-fns";
import Footer from "./Footer";
import Header from "./Header";
import ShapeWaves from "./ShapeWaves";

export interface ScrapedMap {
  id: number;
  link: string | null;
  title: string | null;
  category: string | null;
  address: string | null;
  phone: string | null;
  link_wa: string | null;
  timestamp: string;
}

const API_URL = import.meta.env.VITE_API_URL;
const ITEMS_PER_PAGE = 8;

const App = () => {
  const [maps, setMaps] = useState<ScrapedMap[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const fetchDataMaps = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(API_URL + '/api/maps');
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      const data: ScrapedMap[] = await response.json();
      setMaps(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch maps data.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDataMaps();
  }, [fetchDataMaps]);

  const filteredMaps = useMemo(() => {
    const query = search.trim().toLowerCase();
    return maps.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" ||
        item.category?.trim() === selectedCategory;

      if (!matchesCategory) return false;
      if (!query) return true;

      return [
        item.title,
        item.category,
        item.address,
        item.phone,
        String(item.id),
      ]
        .filter(Boolean)
        .some((field) => field!.toLowerCase().includes(query));
    });
  }, [maps, search, selectedCategory]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredMaps.length / ITEMS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;

  const paginatedMaps = useMemo(
    () => filteredMaps.slice(startIndex, startIndex + ITEMS_PER_PAGE),
    [filteredMaps, startIndex],
  );
  return (
    <main className="font-poppins relative h-screen overflow-hidden bg-black text-zinc-100">
      <div style={{ width: "100%", height: "100vh", position: "relative" }}>
        <ShapeWaves
          text="</>"
          fontFamily='Geist, "Geist Sans", system-ui, sans-serif'
          fontWeight={500}
          textSize={0.6}
          shapes="mixed"
          cellSize={10}
          dotSize={0.75}
          color="#929292"
          hoverColor="#ffffff"
          backgroundColor="#0b0b0c"
          speed={1.1}
          scale={1.1}
          contrast={1}
          brightness={0.4}
          flow={0}
          direction={0}
          fade={0.25}
          interactive
          splashRadius={40}
          splashStrength={0.4}
          glow={0.35}
          intro
          introDuration={1.6}
          paused={false}
        />
      </div>

      <section className="absolute top-1/2 left-1/2 flex h-[85vh] w-[92%] max-w-7xl -translate-1/2 flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#222226]/92 text-zinc-100 shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <Header
          maps={maps}
          search={search}
          setSearch={setSearch}
          setCurrentPage={setCurrentPage}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          loading={loading}
          fetchDataMaps={fetchDataMaps}
        />

        {/* Table Body Area */}
        <div className="relative flex-1 overflow-hidden">
          {loading ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-zinc-300">
              <Loader2 className="h-7 w-7 animate-spin text-emerald-400" />
              <p className="text-sm">Loading maps data...</p>
            </div>
          ) : error ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-red-400/30 bg-red-500/15 text-red-300">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Failed to load data from backend
                </p>
                <p className="mt-1 text-xs text-zinc-300">{error}</p>
              </div>
              <button
                type="button"
                onClick={fetchDataMaps}
                className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-zinc-100 transition hover:bg-white/20"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Try Again
              </button>
            </div>
          ) : filteredMaps.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-zinc-300">
              <Database className="h-8 w-8 text-zinc-500" />
              <p className="text-sm font-semibold text-white">
                No matching records found
              </p>
              <p className="text-xs text-zinc-400">
                Try clearing your search or selecting another category.
              </p>
            </div>
          ) : (
            <Table className="w-full border-collapse text-left">
              <TableHeader className="sticky top-0 z-10 bg-[#2d2d33]/95 backdrop-blur-md [&_tr]:border-b [&_tr]:border-white/10">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-16 pl-6 text-center text-[11px] font-semibold text-zinc-300">
                    ID
                  </TableHead>
                  <TableHead className="text-center text-[11px] font-semibold text-zinc-300">
                    Judul
                  </TableHead>
                  <TableHead className="text-center text-[11px] font-semibold text-zinc-300">
                    Kategori
                  </TableHead>
                  <TableHead className="text-center text-[11px] font-semibold text-zinc-300">
                    Alamat
                  </TableHead>
                  <TableHead className="text-center text-[11px] font-semibold text-zinc-300">
                    No. HP
                  </TableHead>
                  <TableHead className="text-center text-[11px] font-semibold text-zinc-300">
                    Maps
                  </TableHead>
                  <TableHead className="text-center text-[11px] font-semibold text-zinc-300">
                    WhatsApp
                  </TableHead>
                  <TableHead className="text-center text-[11px] font-semibold text-zinc-300">
                    Waktu
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody
                key={safePage}
                className="animate-pagination-enter divide-y divide-white/8 text-center"
              >
                {paginatedMaps.map((item, id) => (
                  <TableRow
                    key={id}
                    className="border-white/8 transition-colors hover:bg-white/6"
                  >
                    <TableCell className="pl-6 font-mono text-xs text-zinc-400">
                      #{(currentPage - 1) * ITEMS_PER_PAGE + id + 1}
                    </TableCell>

                    <TableCell className="max-w-55">
                      <div
                        className="truncate font-medium text-white"
                        title={item.title ?? undefined}
                      >
                        {item.title || (
                          <span className="font-normal text-zinc-400 italic">
                            Untitled
                          </span>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      {item.category ? (
                        <span className="inline-flex items-center rounded-md border border-sky-400/25 bg-sky-400/15 px-2 text-xs font-medium text-sky-300">
                          {item.category}
                        </span>
                      ) : (
                        <span className="text-xs text-zinc-500">—</span>
                      )}
                    </TableCell>

                    <TableCell className="max-w-65">
                      <div
                        className="truncate text-xs text-zinc-300"
                        title={item.address ?? undefined}
                      >
                        {item.address || (
                          <span className="text-zinc-500">—</span>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      {item.phone ? (
                        <a
                          href={`tel:${item.phone}`}
                          className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-zinc-200 transition hover:text-white"
                        >
                          <Phone className="h-3 w-3 text-zinc-400" />
                          {item.phone}
                        </a>
                      ) : (
                        <span className="text-xs text-zinc-500">—</span>
                      )}
                    </TableCell>

                    <TableCell>
                      {item.link ? (
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/10 px-2.5 py-2 text-xs font-medium text-zinc-100 transition hover:border-white/25 hover:bg-white/20"
                        >
                          Open
                          <ExternalLink className="h-3 w-3 text-zinc-300" />
                        </a>
                      ) : (
                        <span className="text-xs text-zinc-500">—</span>
                      )}
                    </TableCell>

                    <TableCell>
                      {item.link_wa ? (
                        <a
                          href={item.link_wa}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-md border border-emerald-400/30 bg-emerald-500/15 p-2.5 text-xs font-medium text-emerald-300 transition hover:border-emerald-400/45 hover:bg-emerald-500/25"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Chat WA
                        </a>
                      ) : (
                        <span className="text-xs text-zinc-500">—</span>
                      )}
                    </TableCell>

                    <TableCell className="pr-6 text-right text-xs text-zinc-300">
                      {formatDistanceToNow(item.timestamp, {
                        addSuffix: true,
                      })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Footer */}
        <Footer
          filteredMaps={filteredMaps}
          setCurrentPage={setCurrentPage}
          maps={maps}
          search={search}
          setSearch={setSearch}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          totalPages={totalPages}
          safePage={safePage}
          startIndex={startIndex}
        />
      </section>
    </main>
  );
};

export default App;
