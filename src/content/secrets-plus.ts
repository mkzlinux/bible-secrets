/**
 * Secrets+ — AI-produced Bible movies, animations and cartoons.
 * Add a production by appending to this list; set `youtubeId` (an unlisted
 * or public YouTube video id) when an episode is ready and it becomes playable.
 */

export type ProductionFormat = "Animated Series" | "Animated Feature" | "Motion Comic" | "Kids Cartoon" | "Short Film";

export interface Production {
  slug: string;
  title: string;
  format: ProductionFormat;
  logline: string;
  /** Slug of the teaching series it adapts, if any. */
  basedOn?: string;
  youtubeId?: string;
  audience: "All ages" | "Teens & adults" | "Kids";
}

export const PRODUCTIONS: readonly Production[] = [
  {
    slug: "return-of-melchizedek",
    title: "The Return of Melchizedek",
    format: "Animated Series",
    logline: "The priest-king without beginning of days steps out of Genesis 14 — and into the end of the age.",
    basedOn: "the-return-of-melchizedek",
    audience: "Teens & adults",
  },
  {
    slug: "days-of-noah",
    title: "The Days of Noah",
    format: "Animated Feature",
    logline: "Watchers, giants and a righteous man who built against the storm. As it was, so shall it be.",
    basedOn: "the-days-of-noah",
    audience: "Teens & adults",
  },
  {
    slug: "church-witchcraft",
    title: "Church Witchcraft",
    format: "Motion Comic",
    logline: "Issue #1 of the Bible Secrets comic, brought to life panel by panel.",
    basedOn: "comic-book-issues",
    audience: "Teens & adults",
  },
  {
    slug: "unmasking-the-devil",
    title: "Unmasking the Devil",
    format: "Animated Series",
    logline: "How it all went wrong — from the fall of Lucifer to the war within the flesh.",
    basedOn: "unmasking-the-devil-series",
    audience: "Teens & adults",
  },
  {
    slug: "little-seekers",
    title: "Little Seekers",
    format: "Kids Cartoon",
    logline: "Short, joyful cartoons that hide a Bible secret in every episode for children to find.",
    audience: "Kids",
  },
  {
    slug: "the-word",
    title: "The Word",
    format: "Short Film",
    logline: "Eating, hiding and sleeping on the Word — a visual meditation on Scripture.",
    basedOn: "word-of-god-series",
    audience: "All ages",
  },
];

export function findProduction(slug: string): Production | undefined {
  return PRODUCTIONS.find((p) => p.slug === slug);
}
