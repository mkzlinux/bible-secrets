"use client";
import { useCallback, useEffect, useState } from "react";

/** Per-device best score in localStorage (wrapped: storage can be unavailable in private mode). */
export function useBestScore(key: string): [number, (score: number) => void] {
  const storageKey = `bs:best:${key}`;
  const [best, setBest] = useState(0);

  useEffect(() => {
    try {
      setBest(Number(window.localStorage.getItem(storageKey)) || 0);
    } catch {
      setBest(0);
    }
  }, [storageKey]);

  const record = useCallback(
    (score: number) => {
      setBest((prev) => {
        if (score <= prev) return prev;
        try {
          window.localStorage.setItem(storageKey, String(score));
        } catch {
          // storage unavailable — keep the in-memory best only
        }
        return score;
      });
    },
    [storageKey],
  );

  return [best, record];
}

export function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
