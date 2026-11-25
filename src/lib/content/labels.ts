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
