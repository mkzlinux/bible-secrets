"use client";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import type { BackdropArt } from "@/lib/content/title";
import { useBackdrop, useBackdropZone } from "./BackdropProvider";

interface ShelfRowProps {
  title: string;
  subtitle?: string;
  seeAllHref?: string;
  /** Backdrop art for each card, in the same order as the children. */
  arts?: Array<BackdropArt | null>;
  children: ReactNode;
}

const SETTLE_MS = 120;

/**
 * Horizontal shelf with scroll-snap, desktop arrow controls and a "card in focus" that
 * drives the ambient backdrop when this row is the one crossing the middle of the screen.
 */
export function ShelfRow({ title, subtitle, seeAllHref, arts, children }: ShelfRowProps) {
  const headingId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [focusIndex, setFocusIndex] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });
  const { setActive, preload } = useBackdrop();
  const isCurrent = useBackdropZone(headingId, sectionRef);

  const cards = useCallback(
    () => Array.from(scroller.current?.querySelectorAll<HTMLElement>(":scope > [data-card], :scope > * > [data-card]") ?? []),
    [],
  );

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const padLeft = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const anchor = el.getBoundingClientRect().left + padLeft;
    let best = 0;
    let bestDist = Infinity;
    cards().forEach((c, i) => {
      const d = Math.abs(c.getBoundingClientRect().left - anchor);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    setFocusIndex(best);
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  }, [cards]);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let t = 0;
    const onScroll = () => {
      window.clearTimeout(t);
      t = window.setTimeout(measure, SETTLE_MS);
    };
    measure();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.clearTimeout(t);
    };
  }, [measure]);

  // Mark the in-focus card and, when this row leads, send its art to the backdrop.
  useEffect(() => {
    cards().forEach((c, i) => c.setAttribute("data-active", String(isCurrent && i === focusIndex)));
    const art = arts?.[focusIndex];
    if (isCurrent && art) {
      setActive(art);
      preload(arts?.[focusIndex + 1]?.backdrop);
    }
  }, [isCurrent, focusIndex, arts, cards, setActive, preload]);

  function page(dir: 1 | -1) {
    const el = scroller.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  }

  return (
    <section ref={sectionRef} aria-labelledby={headingId} className="relative py-3 lg:py-5">
      <div className="flex items-end justify-between gap-4 px-4 lg:px-12">
        <div className="min-w-0">
          <h2 id={headingId} className="font-display text-[1.75rem] leading-none tracking-wide text-ink lg:text-[2.1rem]">
            {title}
          </h2>
          {subtitle && <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {seeAllHref && (
            <Link href={seeAllHref} className="text-sm font-semibold text-brand hover:text-brand-strong">
              See all
            </Link>
          )}
          <div className="hidden gap-2 lg:flex">
            <ArrowButton dir={-1} disabled={edges.start} onClick={() => page(-1)} label={`Scroll ${title} left`} />
            <ArrowButton dir={1} disabled={edges.end} onClick={() => page(1)} label={`Scroll ${title} right`} />
          </div>
        </div>
      </div>
      <div ref={scroller} className="row-scroll">
        {children}
      </div>
    </section>
  );
}

function ArrowButton({ dir, disabled, onClick, label }: { dir: 1 | -1; disabled: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="grid size-10 place-items-center rounded-full border border-white/20 bg-white/5 text-ink backdrop-blur transition hover:border-white/60 hover:bg-white/10 disabled:opacity-30"
    >
      <Icon name={dir === 1 ? "chevron-right" : "chevron-left"} className="size-5" />
    </button>
  );
}
