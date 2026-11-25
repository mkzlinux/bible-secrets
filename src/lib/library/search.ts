import type { TitleSummary } from "@/lib/content/title";

export interface SearchHit {
  title: TitleSummary;
  /** Part whose title matched, when the match came from inside a series. */
  itemTitle?: string;
  score: number;
}

function norm(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N} ]/gu, " ").replace(/\s+/g, " ").trim();
}

/** Instant catalogue search over titles, tags, categories and part titles. */
export function searchTitles(titles: readonly TitleSummary[], query: string, limit = 8): SearchHit[] {
  const q = norm(query);
  if (q.length < 2) return [];
  const hits: SearchHit[] = [];
  for (const t of titles) {
    const name = norm(t.title);
    let score = 0;
    let itemTitle: string | undefined;
    if (name.startsWith(q)) score = 100;
    else if (name.includes(q)) score = 80;
    else if (t.tags.some((tag) => norm(tag).includes(q)) || norm(t.categoryLabel).includes(q)) score = 60;
    else {
      const item = t.items.find((i) => norm(i.title).includes(q));
      if (item) {
        score = 40;
        itemTitle = item.title;
      } else if (norm(t.description).includes(q)) score = 20;
    }
    if (score) hits.push({ title: t, itemTitle, score });
  }
  return hits.sort((a, b) => b.score - a.score || a.title.title.localeCompare(b.title.title)).slice(0, limit);
}
