/**
 * Editorial metadata for each series, keyed by slug (the Drive folder name, slugified).
 * - tags:      pills shown above titles and used by search
 * - top10:     position in the "Top 10 Series" row (1 = first); omit to leave it out
 * - trending:  include in the "Trending Now" row
 * - featured:  include in the home hero carousel (in top10 order, then newest)
 * Series not listed here still appear everywhere with sensible defaults.
 */
export interface SeriesMeta {
  tags: string[];
  top10?: number;
  trending?: boolean;
  featured?: boolean;
}

export const SERIES_META: Readonly<Record<string, SeriesMeta>> = {
  "the-return-of-melchizedek": { tags: ["Priesthood", "Prophecy", "Mysteries"], top10: 1, trending: true, featured: true },
  "the-days-of-noah": { tags: ["Origins", "Watchers", "End Times"], top10: 2, trending: true, featured: true },
  "unmasking-the-devil-series": { tags: ["Spiritual Warfare", "Deliverance"], top10: 3, trending: true, featured: true },
  "heis-series": { tags: ["Foundations", "Oneness"], top10: 4, featured: true },
  "word-of-god-series": { tags: ["Foundations", "The Word"], top10: 5, trending: true, featured: true },
  "abrahamic-series": { tags: ["Covenant", "Patriarchs"], top10: 6, trending: true },
  "meditation-series": { tags: ["Devotion", "Practice"], top10: 7 },
  "comic-book-issues": { tags: ["Comic", "Spiritual Warfare"], top10: 8, trending: true },
  specials: { tags: ["Mysteries", "Special Release"], top10: 9 },
  others: { tags: ["Collection", "Guest Teachers"], top10: 10 },
  "books-by-tinotenda-gwiriri": { tags: ["Books"] },
};

export const DEFAULT_META: SeriesMeta = { tags: [] };
