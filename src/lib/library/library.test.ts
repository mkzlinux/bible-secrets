import { describe, expect, test } from "vitest";
import type { TitleSummary } from "@/lib/content/title";
import { featuredTitles, newest, titleArt, top10 } from "@/lib/content/title";
import { searchTitles } from "./search";
import { continueReading, EMPTY_LIBRARY, parseLibrary, recordProgress, toggleInList } from "./store";

function title(partial: Partial<TitleSummary> & { slug: string }): TitleSummary {
  return {
    title: partial.slug,
    description: "",
    category: "teaching",
    categoryLabel: "Teaching Series",
    tags: [],
    year: "2024",
    updatedAt: "2024-01-01T00:00:00Z",
    seasons: [],
    top10: null,
    trending: false,
    featured: false,
    poster: null,
    backdrop: null,
    color: null,
    items: [],
    ...partial,
  };
}

describe("library store", () => {
  test("toggleInList adds to the front and removes on second toggle", () => {
    const once = toggleInList(toggleInList(EMPTY_LIBRARY, "a"), "b");
    expect(once.myList).toEqual(["b", "a"]);
    expect(toggleInList(once, "a").myList).toEqual(["b"]);
  });

  test("recordProgress clamps and rounds the percentage", () => {
    const s = recordProgress(EMPTY_LIBRARY, { itemId: "i", seriesSlug: "s", pct: 140.4, updatedAt: "2026-01-01T00:00:00Z" });
    expect(s.progress.i.pct).toBe(100);
  });

  test("continueReading keeps the latest unfinished item per series, newest first", () => {
    let s = EMPTY_LIBRARY;
    s = recordProgress(s, { itemId: "a1", seriesSlug: "a", pct: 30, updatedAt: "2026-01-01T00:00:00Z" });
    s = recordProgress(s, { itemId: "a2", seriesSlug: "a", pct: 10, updatedAt: "2026-01-03T00:00:00Z" });
    s = recordProgress(s, { itemId: "b1", seriesSlug: "b", pct: 50, updatedAt: "2026-01-02T00:00:00Z" });
    s = recordProgress(s, { itemId: "c1", seriesSlug: "c", pct: 100, updatedAt: "2026-01-04T00:00:00Z" });
    expect(continueReading(s).map((e) => e.itemId)).toEqual(["a2", "b1"]);
  });

  test("parseLibrary tolerates garbage", () => {
    expect(parseLibrary("not json")).toEqual(EMPTY_LIBRARY);
    expect(parseLibrary(JSON.stringify({ myList: ["x", 3] })).myList).toEqual(["x"]);
    expect(parseLibrary(null)).toEqual(EMPTY_LIBRARY);
  });
});

describe("searchTitles", () => {
  const titles = [
    title({ slug: "noah", title: "The Days of Noah", tags: ["Origins"] }),
    title({
      slug: "mel",
      title: "The Return of Melchizedek",
      items: [{ id: "1", title: "Lab Session 4", index: 0, kind: "pdf", season: null, modifiedTime: "2024-01-01T00:00:00Z" }],
    }),
    title({ slug: "word", title: "Word of God", description: "eating the word" }),
  ];

  test("ranks title prefix over contains over tags over parts", () => {
    // two title-prefix hits (alphabetical), then a description-only hit
    expect(searchTitles(titles, "the").map((h) => h.title.slug)).toEqual(["noah", "mel", "word"]);
    expect(searchTitles(titles, "origins")[0].title.slug).toBe("noah");
    expect(searchTitles(titles, "lab session")[0]).toMatchObject({ itemTitle: "Lab Session 4" });
  });

  test("ignores queries shorter than two characters", () => {
    expect(searchTitles(titles, "a")).toEqual([]);
  });
});

describe("title ordering", () => {
  const titles = [
    title({ slug: "a", top10: 2, featured: true, updatedAt: "2020-01-01T00:00:00Z" }),
    title({ slug: "b", top10: 1, updatedAt: "2025-01-01T00:00:00Z" }),
    title({ slug: "c", updatedAt: "2026-01-01T00:00:00Z", poster: "/p.webp" }),
  ];

  test("top10 sorts by rank and drops unranked", () => {
    expect(top10(titles).map((t) => t.slug)).toEqual(["b", "a"]);
  });

  test("newest sorts by updatedAt descending", () => {
    expect(newest(titles).map((t) => t.slug)).toEqual(["c", "b", "a"]);
  });

  test("featuredTitles puts featured first then newest", () => {
    expect(featuredTitles(titles, 2).map((t) => t.slug)).toEqual(["a", "c"]);
  });

  test("titleArt falls back between poster and backdrop", () => {
    expect(titleArt(titles[2])).toMatchObject({ backdrop: "/p.webp", portrait: "/p.webp" });
  });
});
