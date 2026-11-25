import { seriesArt } from "./art";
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

/**
 * Poster image for a series: a Drive "cover.*" image wins (the owner chose it), then generated
 * key art, then Drive's thumbnail of page 1 of the first teaching.
 */
export function posterSrc(series: Series, driveOn: boolean): string | null {
  if (driveOn && series.coverId) return `/api/thumb/${series.coverId}`;
  const art = seriesArt(series.slug).poster;
  if (art) return art;
  const first = series.items[0]?.id;
  return driveOn && first ? `/api/thumb/${first}` : null;
}

/** Wide cinematic image for a series hero (generated backdrop, else its poster). */
export function backdropSrc(series: Series, driveOn: boolean): string | null {
  return seriesArt(series.slug).backdrop ?? posterSrc(series, driveOn);
}
