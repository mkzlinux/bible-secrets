import type { ItemKind, Series, SeriesCategory } from "./types";

export const CATEGORY_LABEL: Record<SeriesCategory, string> = {
  teaching: "Teaching Series",
  book: "Book",
  comic: "Comic",
  special: "Special Release",
};

export const KIND_LABEL: Record<ItemKind, string> = { pdf: "PDF", docx: "Document", gdoc: "Document" };

export function partsLabel(count: number): string {
  return `${count} ${count === 1 ? "part" : "parts"}`;
}

export function seriesMeta(series: Series): string[] {
  const meta = [CATEGORY_LABEL[series.category], partsLabel(series.items.length)];
  if (series.seasons.length > 1) meta.push(`${series.seasons.length} seasons`);
  if (series.updatedAt) meta.push(series.updatedAt.slice(0, 4));
  return meta;
}

/** Poster image for a series via the thumbnail proxy (cover image, else page 1 of the first teaching). */
export function posterSrc(series: Series, driveOn: boolean): string | null {
  if (!driveOn) return null;
  const id = series.coverId ?? series.items[0]?.id;
  return id ? `/api/thumb/${id}` : null;
}
