"use client";
import { useSyncExternalStore } from "react";

/**
 * Per-device library: "My List" and reading progress, persisted in localStorage.
 * Storage key: bs:library:v1
 *   { myList: string[] (series slugs), progress: { [itemId]: ProgressEntry } }
 */

export interface ProgressEntry {
  itemId: string;
  seriesSlug: string;
  /** 0–100 */
  pct: number;
  updatedAt: string; // ISO 8601
}

export interface LibraryState {
  myList: string[];
  progress: Record<string, ProgressEntry>;
}

export const EMPTY_LIBRARY: LibraryState = { myList: [], progress: {} };
const STORAGE_KEY = "bs:library:v1";
const MAX_PROGRESS_ENTRIES = 300;
export const FINISHED_PCT = 98;

/* ---------- pure state transitions (unit-tested) ---------- */

export function toggleInList(state: LibraryState, slug: string): LibraryState {
  const has = state.myList.includes(slug);
  return { ...state, myList: has ? state.myList.filter((s) => s !== slug) : [slug, ...state.myList] };
}

export function recordProgress(state: LibraryState, entry: ProgressEntry): LibraryState {
  const pct = Math.max(0, Math.min(100, Math.round(entry.pct)));
  const progress: Record<string, ProgressEntry> = { ...state.progress, [entry.itemId]: { ...entry, pct } };
  const ids = Object.keys(progress);
  if (ids.length > MAX_PROGRESS_ENTRIES) {
    const oldest = [...ids].sort((a, b) => (progress[a].updatedAt < progress[b].updatedAt ? -1 : 1))[0];
    return { ...state, progress: Object.fromEntries(Object.entries(progress).filter(([id]) => id !== oldest)) };
  }
  return { ...state, progress };
}

/** Most recent unfinished item per series, newest first. */
export function continueReading(state: LibraryState): ProgressEntry[] {
  const bySeries = new Map<string, ProgressEntry>();
  for (const e of Object.values(state.progress)) {
    const prev = bySeries.get(e.seriesSlug);
    if (!prev || e.updatedAt > prev.updatedAt) bySeries.set(e.seriesSlug, e);
  }
  return [...bySeries.values()]
    .filter((e) => e.pct < FINISHED_PCT)
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
}

/** Where "Read Now" should land for a series: the latest unfinished part, else part 1. */
export function resumePoint(
  state: LibraryState,
  seriesSlug: string,
  items: ReadonlyArray<{ id: string; index: number }>,
): { itemId: string; pct: number } | null {
  const entry = continueReading(state).find((e) => e.seriesSlug === seriesSlug);
  if (entry && items.some((i) => i.id === entry.itemId)) return { itemId: entry.itemId, pct: entry.pct };
  return items[0] ? { itemId: items[0].id, pct: 0 } : null;
}

export function parseLibrary(raw: string | null): LibraryState {
  if (!raw) return EMPTY_LIBRARY;
  try {
    const data = JSON.parse(raw) as Partial<LibraryState>;
    return {
      myList: Array.isArray(data.myList) ? data.myList.filter((s): s is string => typeof s === "string") : [],
      progress: data.progress && typeof data.progress === "object" ? data.progress : {},
    };
  } catch {
    return EMPTY_LIBRARY;
  }
}

/* ---------- localStorage-backed store ---------- */

let state: LibraryState = EMPTY_LIBRARY;
let loaded = false;
const listeners = new Set<() => void>();

function load(): void {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    state = parseLibrary(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    state = EMPTY_LIBRARY;
  }
}

function commit(next: LibraryState): void {
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // storage full or unavailable (private mode) — keep in memory only
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  load();
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY) return;
    state = parseLibrary(e.newValue);
    listeners.forEach((l) => l());
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useLibrary(): LibraryState {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return state;
    },
    () => EMPTY_LIBRARY,
  );
}

export const library = {
  toggle(slug: string): void {
    load();
    commit(toggleInList(state, slug));
  },
  progress(entry: Omit<ProgressEntry, "updatedAt">): void {
    load();
    const prev = state.progress[entry.itemId];
    if (prev && Math.abs(prev.pct - entry.pct) < 1) return;
    commit(recordProgress(state, { ...entry, updatedAt: new Date().toISOString() }));
  },
};
