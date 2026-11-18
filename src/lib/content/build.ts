import { cleanTitle, compareTitles, slugify } from "./titles";
import type { ContentItem, ItemKind, Season, Series, SeriesCategory } from "./types";

/** A Drive file or folder as returned by files.list (plus children for folders). */
export interface DriveNode {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime: string;
  description?: string;
  children?: DriveNode[];
}

export const FOLDER_MIME = "application/vnd.google-apps.folder";

const KIND_BY_MIME: Record<string, ItemKind> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.google-apps.document": "gdoc",
};

/** Display overrides for folder names that read poorly as series titles. */
const TITLE_OVERRIDES: Record<string, string> = {
  others: "More Teachings",
  "books-by-tinotenda-gwiriri": "Books by Tinotenda Gwiriri",
  "heis-series": "Heis",
};

const DEFAULT_DESCRIPTIONS: Record<SeriesCategory, string> = {
  teaching: "A Bible Secrets study series, taught live on WhatsApp and compiled for deeper reading.",
  book: "Full-length books by Tinotenda Gwiriri.",
  comic: "Bible Secrets in comic-book form.",
  special: "Special releases from Bible Secrets.",
};

/** Files that live in content folders but are not teachings. */
const EXCLUDED_TITLE = /terms\s+and\s+conditions/i;

export function itemKind(mimeType: string): ItemKind | null {
  return KIND_BY_MIME[mimeType] ?? null;
}

export function categorize(folderName: string): SeriesCategory {
  if (/\bcomic/i.test(folderName)) return "comic";
  if (/\bbooks?\b/i.test(folderName)) return "book";
  return "teaching";
}

function readable(nodes: DriveNode[] = []): DriveNode[] {
  return nodes
    .filter((n) => itemKind(n.mimeType) && !EXCLUDED_TITLE.test(n.name))
    .sort((a, b) => compareTitles(a.name, b.name));
}

function newest(a: string, b: string): string {
  return a > b ? a : b;
}

export function buildSeries(folder: DriveNode, category: SeriesCategory = categorize(folder.name)): Series | null {
  const children = folder.children ?? [];
  const groups: Array<{ title: string | null; files: DriveNode[] }> = [];
  const loose = readable(children);
  if (loose.length) groups.push({ title: null, files: loose });
  children
    .filter((c) => c.mimeType === FOLDER_MIME)
    .sort((a, b) => compareTitles(a.name, b.name))
    .forEach((sub) => {
      const files = readable(sub.children);
      if (files.length) groups.push({ title: sub.name.trim(), files });
    });

  let index = 0;
  const seasons: Season[] = groups.map((g) => ({
    title: g.title ?? (groups.length > 1 ? "Main Series" : "Season 1"),
    items: g.files.map(
      (f): ContentItem => ({
        id: f.id,
        title: cleanTitle(f.name),
        kind: itemKind(f.mimeType)!,
        seasonTitle: g.title,
        index: index++,
        modifiedTime: f.modifiedTime,
      }),
    ),
  }));
  const items = seasons.flatMap((s) => s.items);
  if (!items.length) return null;

  const slug = slugify(folder.name);
  const cover = children.find((c) => c.mimeType.startsWith("image/") && /^cover\./i.test(c.name));
  return {
    id: folder.id,
    slug,
    title: TITLE_OVERRIDES[slug] ?? folder.name.trim(),
    description: folder.description?.trim() || DEFAULT_DESCRIPTIONS[category],
    category,
    coverId: cover?.id ?? null,
    seasons,
    items,
    updatedAt: items.reduce((acc, i) => newest(acc, i.modifiedTime), ""),
  };
}

/** Root folder → one series per subfolder, plus a "Specials" series for files sitting at the root. */
export function buildCatalogSeries(root: DriveNode): Series[] {
  const children = root.children ?? [];
  const series = children
    .filter((c) => c.mimeType === FOLDER_MIME)
    .map((f) => buildSeries(f))
    .filter((s): s is Series => s !== null);
  const specials = buildSeries(
    { id: `${root.id}-specials`, name: "Specials", mimeType: FOLDER_MIME, modifiedTime: root.modifiedTime, children: children.filter((c) => c.mimeType !== FOLDER_MIME) },
    "special",
  );
  if (specials) series.push(specials);
  return series.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
}
