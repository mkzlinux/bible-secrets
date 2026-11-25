import type { ItemKind, SeriesCategory } from "./types";

/** Client-safe series summary (built on the server by summary.ts). */
export interface TitleItem {
  id: string;
  title: string;
  index: number;
  kind: ItemKind;
  season: string | null;
  modifiedTime: string; // ISO 8601
}

export interface TitleSummary {
  slug: string;
  title: string;
  description: string;
  category: SeriesCategory;
  categoryLabel: string;
  tags: string[];
  year: string;
  updatedAt: string;
  seasons: string[];
  top10: number | null;
  trending: boolean;
  featured: boolean;
  poster: string | null;
  backdrop: string | null;
  /** Dominant tint of the artwork (hex) or null to use the brand colour. */
  color: string | null;
  items: TitleItem[];
}

/** Art handed to the ambient backdrop. */
export interface BackdropArt {
  key: string;
  backdrop: string | null;
  portrait: string | null;
  color: string | null;
}

export function titleArt(t: TitleSummary): BackdropArt {
  return { key: t.slug, backdrop: t.backdrop ?? t.poster, portrait: t.poster ?? t.backdrop, color: t.color };
}

export function top10(titles: readonly TitleSummary[]): TitleSummary[] {
  return titles
    .filter((t) => t.top10 !== null)
    .sort((a, b) => (a.top10 ?? 0) - (b.top10 ?? 0))
    .slice(0, 10);
}

export function newest(titles: readonly TitleSummary[]): TitleSummary[] {
  return [...titles].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
}

/** Hero picks: featured titles in Top-10 order, topped up with the newest, max `count`. */
export function featuredTitles(titles: readonly TitleSummary[], count = 6): TitleSummary[] {
  const featured = top10(titles).filter((t) => t.featured);
  const rest = newest(titles).filter((t) => !featured.includes(t));
  return [...featured, ...rest].slice(0, count);
}
