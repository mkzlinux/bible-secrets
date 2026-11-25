"use client";
import Link from "next/link";
import { useState } from "react";
import { useCatalog } from "@/components/cinematic/CatalogProvider";
import { VolumeCard } from "@/components/cinematic/VolumeCard";
import type { SeriesCategory } from "@/lib/content/types";

const FILTERS: ReadonlyArray<{ id: SeriesCategory | "all"; label: string }> = [
  { id: "all", label: "All" },
  { id: "teaching", label: "Teaching Series" },
  { id: "special", label: "Specials" },
  { id: "book", label: "Books" },
  { id: "comic", label: "Comics" },
];

/** Collections: category chips + a poster grid, plus shortcuts to Secrets+ and Games. */
export function CollectionsGrid() {
  const { titles } = useCatalog();
  const [filter, setFilter] = useState<SeriesCategory | "all">("all");
  const available = FILTERS.filter((f) => f.id === "all" || titles.some((t) => t.category === f.id));
  const shown = filter === "all" ? titles : titles.filter((t) => t.category === filter);

  return (
    <div className="px-4 lg:px-12">
      <div className="flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Categories">
        {available.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`h-11 shrink-0 rounded-full border px-4 text-sm font-semibold transition ${
              filter === f.id ? "border-white bg-white text-black" : "border-white/20 bg-black/30 text-white/80 backdrop-blur hover:border-white/60"
            }`}
          >
            {f.label}
          </button>
        ))}
        <Link href="/secrets-plus" className="inline-flex h-11 shrink-0 items-center rounded-full border border-tint/50 px-4 text-sm font-semibold text-tint hover:bg-tint/10">
          Secrets+
        </Link>
        <Link href="/games" className="inline-flex h-11 shrink-0 items-center rounded-full border border-white/20 px-4 text-sm font-semibold text-white/80 hover:border-white/60">
          Games
        </Link>
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 lg:gap-5">
        {shown.map((t, i) => (
          <li key={t.slug}>
            <VolumeCard title={t} fluid priority={i < 4} />
          </li>
        ))}
      </ul>
    </div>
  );
}
