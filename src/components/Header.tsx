import { MapPin, RefreshCw, Search } from "lucide-react";
import { useMemo } from "react";
import type { ScrapedMap } from "./App";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import UploadDialog from "./UploadDialog";

type HeaderProps = {
  maps: ScrapedMap[];
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  selectedCategory: string;
  setSelectedCategory: React.Dispatch<React.SetStateAction<string>>;
  loading: boolean;
  fetchDataMaps: () => void | Promise<void>;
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
        <UploadDialog onUploaded={fetchDataMaps} />
      </div>
    </header>
  );
};

export default Header;
