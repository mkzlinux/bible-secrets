"use client";
import { useEffect, useRef, useState } from "react";
import { library } from "@/lib/library/store";

const SAVE_EVERY_MS = 1500;

/**
 * Tracks how far through the teaching the reader has scrolled, shows a thin progress
 * line, and saves it for "Continue Reading" and "Resume".
 */
export function ReadingProgress({ itemId, seriesSlug, targetId }: { itemId: string; seriesSlug: string; targetId: string }) {
  const [pct, setPct] = useState(0);
  const last = useRef(0);

  useEffect(() => {
    library.progress({ itemId, seriesSlug, pct: 1 });
    let frame = 0;
    const measure = () => {
      frame = 0;
      const el = document.getElementById(targetId);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.6;
      const read = Math.min(1, Math.max(0, (window.innerHeight * 0.4 - rect.top) / Math.max(1, total)));
      const value = Math.round(read * 100);
      setPct(value);
      const now = Date.now();
      if (now - last.current > SAVE_EVERY_MS || value >= 98) {
        last.current = now;
        library.progress({ itemId, seriesSlug, pct: Math.max(1, value) });
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [itemId, seriesSlug, targetId]);

  return (
    <div
      className="absolute inset-x-0 bottom-0 h-0.5 bg-white/10"
      role="progressbar"
      aria-label="Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div className="h-full bg-tint transition-[width] duration-200" style={{ width: `${pct}%` }} />
    </div>
  );
}
