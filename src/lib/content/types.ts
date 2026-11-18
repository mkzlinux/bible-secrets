export type ItemKind = "pdf" | "docx" | "gdoc";

export interface ContentItem {
  id: string; // Google Drive file id
  title: string; // cleaned display title
  kind: ItemKind;
  seasonTitle: string | null;
  /** 0-based position in the series reading order (across seasons). */
  index: number;
  modifiedTime: string; // ISO 8601, e.g. "2024-09-07T15:38:22.175Z"
}

export interface Season {
  title: string;
  items: ContentItem[];
}

export type SeriesCategory = "teaching" | "book" | "comic" | "special";

export interface Series {
  id: string; // Drive folder id
  slug: string;
  title: string;
  description: string;
  category: SeriesCategory;
  /** Drive file id of an image named "cover.*" in the series folder, if any. */
  coverId: string | null;
  seasons: Season[];
  items: ContentItem[]; // flattened reading order
  updatedAt: string; // newest modifiedTime in the series
}

export interface Catalog {
  source: "drive" | "snapshot";
  series: Series[];
}
