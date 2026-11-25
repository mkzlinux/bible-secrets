"use client";
import Link from "next/link";
import { useCatalog } from "@/components/cinematic/CatalogProvider";
import { VolumeCard } from "@/components/cinematic/VolumeCard";
import { Icon } from "@/components/ui/Icon";
import type { TitleSummary } from "@/lib/content/title";
import { useLibrary } from "@/lib/library/store";

/** Saved titles (per device). */
export function MyListGrid() {
  const { bySlug } = useCatalog();
  const lib = useLibrary();
  const saved = lib.myList.map(bySlug).filter((t): t is TitleSummary => t !== undefined);

  if (!saved.length) {
    return (
      <div className="mx-4 rounded-3xl border border-dashed border-white/15 bg-surface/60 p-8 text-center backdrop-blur lg:mx-12">
        <Icon name="plus" className="mx-auto size-10 text-tint" />
        <h2 className="mt-3 font-display text-3xl tracking-wide">Your list is empty</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-ink-muted">
          Tap <strong>+</strong> on any series to save it here and pick it up later.
        </p>
        <Link href="/" className="mt-6 inline-flex h-12 items-center rounded-lg bg-brand px-6 font-bold text-black hover:bg-brand-strong">
          Browse series
        </Link>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-3 px-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 lg:gap-5 lg:px-12">
      {saved.map((t) => (
        <li key={t.slug}>
          <VolumeCard title={t} fluid />
        </li>
      ))}
    </ul>
  );
}
