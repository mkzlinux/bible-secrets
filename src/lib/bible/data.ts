import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { BOOKS, OLD_TESTAMENT_COUNT, type Reference } from "./books";
import { buildLetterStream, type LetterStream } from "../study/els";
import { buildVocabulary } from "../study/anagram";

/** Server-only access to the public-domain reference data in /data (built by scripts/build-data.py). */

interface KjvBook {
  name: string;
  chapters: string[][];
}

export interface Verse {
  book: number;
  chapter: number;
  verse: number;
  text: string;
}

export interface StrongsEntry {
  lemma: string;
  xlit: string;
  pron: string;
  deriv: string;
  def: string;
  kjv: string;
}

export interface DictionaryEntry {
  name: string;
  text: string;
}

type XrefTuple = [book: number, chapter: number, verseStart: number, verseEnd: number];

const DATA_DIR = path.join(process.cwd(), "data");
const cache = new Map<string, unknown>();

function load<T>(file: string): T {
  if (!cache.has(file)) cache.set(file, JSON.parse(readFileSync(path.join(DATA_DIR, file), "utf8")));
  return cache.get(file) as T;
}

function memo<T>(key: string, build: () => T): T {
  if (!cache.has(key)) cache.set(key, build());
  return cache.get(key) as T;
}

const kjv = (): KjvBook[] => load<KjvBook[]>("kjv.json");

export function allVerses(): Verse[] {
  return memo("allVerses", () =>
    kjv().flatMap((b, book) =>
      b.chapters.flatMap((ch, ci) => ch.map((text, vi) => ({ book, chapter: ci + 1, verse: vi + 1, text }))),
    ),
  );
}

export function chapterCount(book: number): number {
  return kjv()[book]?.chapters.length ?? 0;
}

export function getPassage(ref: Reference): Verse[] {
  const chapter = kjv()[ref.book]?.chapters[ref.chapter - 1];
  if (!chapter) return [];
  const from = ref.verseStart ?? 1;
  const to = Math.min(ref.verseEnd ?? chapter.length, chapter.length);
  const out: Verse[] = [];
  for (let v = from; v <= to; v++) out.push({ book: ref.book, chapter: ref.chapter, verse: v, text: chapter[v - 1] });
  return out;
}

export interface CrossReference {
  ref: Reference;
  text: string;
}

export function getCrossReferences(book: number, chapter: number, verse: number): CrossReference[] {
  const xrefs = load<Record<string, XrefTuple[]>>("xrefs.json");
  return (xrefs[`${book}.${chapter}.${verse}`] ?? []).map(([b, c, vs, ve]) => {
    const ref = { book: b, chapter: c, verseStart: vs, verseEnd: ve };
    return { ref, text: getPassage(ref).map((v) => v.text).join(" ") };
  });
}

const MAX_SEARCH_RESULTS = 100;

export function searchText(query: string, limit = MAX_SEARCH_RESULTS): { total: number; verses: Verse[] } {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return { total: 0, verses: [] };
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`\\b${escaped}\\b`, "i");
  const hits = allVerses().filter((v) => re.test(v.text));
  return { total: hits.length, verses: hits.slice(0, limit) };
}

export function lookupStrongs(query: string, limit = 40): Array<StrongsEntry & { id: string }> {
  const dict = load<Record<string, StrongsEntry>>("strongs.json");
  const q = query.trim();
  const id = q.toUpperCase().replace(/\s+/g, "").replace(/^([HG])0+/, "$1");
  if (/^[HG]\d+$/.test(id)) return dict[id] ? [{ id, ...dict[id] }] : [];
  const needle = q.toLowerCase();
  if (needle.length < 2) return [];
  const word = new RegExp(`\\b${needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
  const out: Array<StrongsEntry & { id: string }> = [];
  for (const [key, e] of Object.entries(dict)) {
    if (word.test(e.kjv) || word.test(e.def) || e.xlit.toLowerCase() === needle) out.push({ id: key, ...e });
    if (out.length >= limit) break;
  }
  return out;
}

export function lookupDictionary(query: string, limit = 30): DictionaryEntry[] {
  const dict = load<Record<string, DictionaryEntry>>("easton.json");
  const q = query.trim().toUpperCase();
  if (!q) return [];
  const exact = dict[q] ? [dict[q]] : [];
  const prefix = Object.entries(dict)
    .filter(([k]) => k !== q && k.startsWith(q))
    .map(([, v]) => v);
  const contains = q.length >= 3
    ? Object.entries(dict).filter(([k]) => !k.startsWith(q) && k.includes(q)).map(([, v]) => v)
    : [];
  return [...exact, ...prefix, ...contains].slice(0, limit);
}

export const ELS_SCOPES = {
  torah: { label: "Torah (Genesis–Deuteronomy)", from: 0, to: 4 },
  ot: { label: "Old Testament", from: 0, to: OLD_TESTAMENT_COUNT - 1 },
  nt: { label: "New Testament", from: OLD_TESTAMENT_COUNT, to: BOOKS.length - 1 },
  all: { label: "Whole Bible", from: 0, to: BOOKS.length - 1 },
} as const;

export type ElsScope = keyof typeof ELS_SCOPES | `book:${number}`;

export function resolveScope(scope: string): { from: number; to: number } | null {
  if (scope in ELS_SCOPES) return ELS_SCOPES[scope as keyof typeof ELS_SCOPES];
  const m = scope.match(/^book:(\d+)$/);
  if (m && Number(m[1]) < BOOKS.length) return { from: Number(m[1]), to: Number(m[1]) };
  return null;
}

export function scopeVerses(from: number, to: number): Verse[] {
  return allVerses().filter((v) => v.book >= from && v.book <= to);
}

export function letterStreamFor(from: number, to: number): { stream: LetterStream; verses: Verse[] } {
  return memo(`els:${from}-${to}`, () => {
    const verses = scopeVerses(from, to);
    return { stream: buildLetterStream(verses.map((v) => v.text)), verses };
  });
}

export function kjvVocabulary(): string[] {
  return memo("vocab", () => buildVocabulary(allVerses().map((v) => v.text)));
}
