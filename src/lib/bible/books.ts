/** Canonical 66-book Protestant order, matching data/kjv.json and data/xrefs.json indices. */
export const BOOKS = [
  "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", "Judges", "Ruth",
  "1 Samuel", "2 Samuel", "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra",
  "Nehemiah", "Esther", "Job", "Psalms", "Proverbs", "Ecclesiastes", "Song of Solomon",
  "Isaiah", "Jeremiah", "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos",
  "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah", "Haggai", "Zechariah",
  "Malachi", "Matthew", "Mark", "Luke", "John", "Acts", "Romans", "1 Corinthians",
  "2 Corinthians", "Galatians", "Ephesians", "Philippians", "Colossians", "1 Thessalonians",
  "2 Thessalonians", "1 Timothy", "2 Timothy", "Titus", "Philemon", "Hebrews", "James",
  "1 Peter", "2 Peter", "1 John", "2 John", "3 John", "Jude", "Revelation",
] as const;

export const OLD_TESTAMENT_COUNT = 39;

const EXTRA_ALIASES: Record<string, string> = {
  gen: "Genesis", gn: "Genesis", ex: "Exodus", exo: "Exodus", lev: "Leviticus", lv: "Leviticus",
  num: "Numbers", nm: "Numbers", deut: "Deuteronomy", dt: "Deuteronomy", josh: "Joshua",
  judg: "Judges", jdg: "Judges", ps: "Psalms", psa: "Psalms", psalm: "Psalms",
  prov: "Proverbs", pr: "Proverbs", eccl: "Ecclesiastes", ecc: "Ecclesiastes", qoh: "Ecclesiastes",
  song: "Song of Solomon", sos: "Song of Solomon", songofsongs: "Song of Solomon",
  canticles: "Song of Solomon", isa: "Isaiah", jer: "Jeremiah", lam: "Lamentations",
  ezek: "Ezekiel", eze: "Ezekiel", dan: "Daniel", hos: "Hosea", obad: "Obadiah",
  jon: "Jonah", mic: "Micah", nah: "Nahum", hab: "Habakkuk", zeph: "Zephaniah",
  hag: "Haggai", zech: "Zechariah", zec: "Zechariah", mal: "Malachi", mt: "Matthew",
  matt: "Matthew", mk: "Mark", mrk: "Mark", lk: "Luke", luk: "Luke", jn: "John", jhn: "John",
  rom: "Romans", gal: "Galatians", eph: "Ephesians", phil: "Philippians", php: "Philippians",
  col: "Colossians", tit: "Titus", phlm: "Philemon", philem: "Philemon", heb: "Hebrews",
  jas: "James", jm: "James", rev: "Revelation", revelations: "Revelation", apocalypse: "Revelation",
};

function key(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

const ORDINAL_PREFIX: Record<string, string> = {
  i: "1", ii: "2", iii: "3", first: "1", second: "2", third: "3",
};

/** Resolve a book name/abbreviation ("1 Cor", "I Corinthians", "jn") to its index, or -1. */
export function findBook(input: string): number {
  let raw = input.trim().toLowerCase();
  const ord = raw.match(/^(iii|ii|i|first|second|third)\s+/);
  if (ord) raw = ORDINAL_PREFIX[ord[1]] + raw.slice(ord[0].length);
  const k = key(raw);
  if (!k) return -1;
  const exact = BOOKS.findIndex((b) => key(b) === k);
  if (exact >= 0) return exact;
  const alias = EXTRA_ALIASES[k];
  if (alias) return BOOKS.findIndex((b) => b === alias);
  const num = k.match(/^([123])(.+)$/);
  if (num) {
    const rest = key(EXTRA_ALIASES[num[2]] ?? num[2]);
    const hit = BOOKS.findIndex((b) => key(b).startsWith(num[1] + rest));
    if (hit >= 0) return hit;
  }
  if (k.length >= 3) return BOOKS.findIndex((b) => key(b).startsWith(k));
  return -1;
}

export interface Reference {
  book: number;
  chapter: number;
  verseStart?: number;
  verseEnd?: number;
}

/** Parse "John 3:16", "Jn 3:16-18", "Genesis 1", "1 Cor 13:4-7". Returns null if unparseable. */
export function parseReference(input: string): Reference | null {
  const m = input.trim().match(/^(.+?)\s*(\d+)(?:\s*[:.]\s*(\d+)(?:\s*[-–]\s*(\d+))?)?$/);
  if (!m) return null;
  const book = findBook(m[1]);
  if (book < 0) return null;
  const chapter = Number(m[2]);
  const verseStart = m[3] ? Number(m[3]) : undefined;
  const verseEnd = m[4] ? Number(m[4]) : verseStart;
  if (verseStart !== undefined && verseEnd !== undefined && verseEnd < verseStart) return null;
  return { book, chapter, verseStart, verseEnd };
}

export function formatReference(r: Reference): string {
  const base = `${BOOKS[r.book]} ${r.chapter}`;
  if (r.verseStart === undefined) return base;
  if (r.verseEnd === undefined || r.verseEnd === r.verseStart) return `${base}:${r.verseStart}`;
  return `${base}:${r.verseStart}-${r.verseEnd}`;
}
