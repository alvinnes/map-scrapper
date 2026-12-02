import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type MouseEventHandler,
} from "react";
import {
  AlertCircle,
  Database,
  ExternalLink,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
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
import {
  Select,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { SelectContent } from "./ui/select";
import PixelSnow from "./PixelSnow";
import Footer from "./Footer";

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
const ITEMS_PER_PAGE = import.meta.env.VITE_ITEMS_PER_PAGE;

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
      const response = await fetch(API_URL);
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
        <PixelSnow
          color="#ffffff"
          variant="snowflake"
          density={0.5}
          speed={1}
          wind={0.25}
          flakeSize={1}
          pixelSize={2}
          glow={0.8}
          mouseInteraction
          sway={0.5}
          twinkle={0.35}
          accumulate
          depth={0.6}
          brightness={1}
          fade={0}
          opacity={1}
          intro
          lightMode={false}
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

              <TableBody className="divide-y divide-white/8 text-center">
                {paginatedMaps.map((item) => (
                  <TableRow
                    key={item.id}
                    className="border-white/8 transition-colors hover:bg-white/6"
                  >
                    <TableCell className="pl-6 font-mono text-xs text-zinc-400">
                      #{item.id}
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

type HeaderProps = {
  maps: ScrapedMap[];
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  selectedCategory: string;
  setSelectedCategory: React.Dispatch<React.SetStateAction<string>>;
  loading: boolean;
  fetchDataMaps: MouseEventHandler<HTMLElement>;
};

const Header = (props: HeaderProps) => {
  const {
    maps,
    search,
    setCurrentPage,
    setSearch,
    selectedCategory,
    setSelectedCategory,
    loading,
    fetchDataMaps,
  } = props;

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const item of maps) {
      if (item.category?.trim()) {
        unique.add(item.category.trim());
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [maps]);

  const categoryItems = useMemo(
    () => [
      { label: "All Categories", value: "all" },
      ...categories.map((cat) => ({ label: cat, value: cat })),
    ],
    [categories],
  );
  return (
    <header className="flex flex-col gap-4 border-b border-white/10 bg-[#2a2a30]/85 p-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-500/15 text-emerald-300">
          <MapPin className="h-5 w-5" />
        </div>
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg font-semibold tracking-tight text-white">
              Scraped Maps Data
            </h1>
            <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
              {maps.length} total
            </span>
          </div>
          <p className="text-xs text-zinc-300">
            Business listings collected from Google Maps
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-80 flex-1 sm:flex-initial">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search title, address, phone..."
            className="h-9 w-full rounded-lg border border-white/15 bg-[#1b1b1f]/90 py-1 pr-3 pl-9 text-sm text-zinc-100 transition placeholder:text-zinc-400 focus:border-white/30 focus:ring-1 focus:ring-white/15 focus:outline-none"
          />
        </div>

        <Select
          items={categoryItems}
          value={selectedCategory}
          onValueChange={(value) => {
            setSelectedCategory(value ?? "all");
            setCurrentPage(1);
          }}
        >
          <SelectTrigger className="h-9 w-48 cursor-pointer border-white/15 bg-[#1b1b1f]/90 text-zinc-100 hover:ring-1 hover:ring-white/15">
            <SelectValue
              placeholder="All Categories"
              className="text-zinc-100 data-placeholder:text-zinc-400"
            />
          </SelectTrigger>
          <SelectContent className="overflow-hidden border border-white/15 bg-[#1b1b1f] text-zinc-100 shadow-xl ring-0">
            <SelectGroup className="bg-[#1b1b1f]">
              {categoryItems.map((item) => (
                <SelectItem
                  key={item.value}
                  value={item.value}
                  className="cursor-pointer py-1.5 text-zinc-200 focus:bg-white/10 focus:text-white"
                >
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <button
          type="button"
          onClick={fetchDataMaps}
          disabled={loading}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3.5 text-sm font-medium text-zinc-100 transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>
    </header>
  );
};

export default App;
