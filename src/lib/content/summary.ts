import "server-only";
import { DEFAULT_META, SERIES_META } from "@/content/series-meta";
import { seriesArt } from "./art";
import { CATEGORY_LABEL } from "./labels";
import type { TitleSummary } from "./title";
import type { Series } from "./types";

/** Serializable, client-safe view of a series ("title" in streaming terms). */
export function toTitleSummary(series: Series, driveOn: boolean): TitleSummary {
  const meta = SERIES_META[series.slug] ?? DEFAULT_META;
  const art = seriesArt(series.slug);
  const firstItem = series.items[0]?.id;
  const driveCover = driveOn && series.coverId ? `/api/thumb/${series.coverId}` : undefined;
  return {
    slug: series.slug,
    title: series.title,
    description: series.description,
    category: series.category,
    categoryLabel: CATEGORY_LABEL[series.category],
    tags: meta.tags.length ? meta.tags : [CATEGORY_LABEL[series.category]],
    year: series.updatedAt.slice(0, 4),
    updatedAt: series.updatedAt,
    seasons: series.seasons.map((s) => s.title),
    top10: meta.top10 ?? null,
    trending: Boolean(meta.trending),
    featured: Boolean(meta.featured),
    poster: driveCover ?? art.poster ?? (driveOn && firstItem ? `/api/thumb/${firstItem}` : null),
    backdrop: art.backdrop ?? driveCover ?? null,
    color: art.color ?? null,
    items: series.items.map((i) => ({
      id: i.id,
      title: i.title,
      index: i.index,
      kind: i.kind,
      season: i.seasonTitle,
      modifiedTime: i.modifiedTime,
    })),
  };
}
