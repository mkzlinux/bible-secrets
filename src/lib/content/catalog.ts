import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { unstable_cache } from "next/cache";
import { driveConfigured, fetchDriveTree } from "@/lib/drive/client";
import { buildCatalogSeries, type DriveNode } from "./build";
import type { Catalog, ContentItem, Series } from "./types";

/** New PDFs dropped into Drive appear on the site within this many seconds. */
const CATALOG_REVALIDATE_SECONDS = 600;

function snapshotCatalog(): Catalog {
  const tree = JSON.parse(readFileSync(path.join(process.cwd(), "data", "catalog-snapshot.json"), "utf8")) as DriveNode;
  return { source: "snapshot", series: buildCatalogSeries(tree) };
}

const driveCatalog = unstable_cache(
  async (): Promise<Catalog> => ({ source: "drive", series: buildCatalogSeries(await fetchDriveTree()) }),
  ["drive-catalog"],
  { revalidate: CATALOG_REVALIDATE_SECONDS, tags: ["catalog"] },
);

export async function getCatalog(): Promise<Catalog> {
  if (!driveConfigured()) return snapshotCatalog();
  try {
    return await driveCatalog();
  } catch (err: unknown) {
    console.error("Drive catalog unavailable, serving snapshot:", err instanceof Error ? err.message : err);
    return snapshotCatalog();
  }
}

export async function getSeries(slug: string): Promise<Series | null> {
  const { series } = await getCatalog();
  return series.find((s) => s.slug === slug) ?? null;
}

export interface ItemLookup {
  series: Series;
  item: ContentItem;
}

/** Only files that belong to the catalog can be served — never arbitrary Drive ids. */
export async function findItem(fileId: string): Promise<ItemLookup | null> {
  const { series } = await getCatalog();
  for (const s of series) {
    const item = s.items.find((i) => i.id === fileId);
    if (item) return { series: s, item };
  }
  return null;
}

/** Ids allowed as poster thumbnails: series covers and each series' first item. */
export async function isPosterId(fileId: string): Promise<boolean> {
  const { series } = await getCatalog();
  return series.some((s) => s.coverId === fileId || s.items[0]?.id === fileId);
}
