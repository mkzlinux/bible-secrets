"use client";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { titleArt, type TitleSummary } from "@/lib/content/title";
import { library, resumePoint, useLibrary } from "@/lib/library/store";
import { useBackdrop, useBackdropZone } from "./BackdropProvider";
import { useSheet } from "./CatalogProvider";

const SLIDE_MS = 7000;
const SWIPE_PX = 48;
const HOLD_MS = 250;

/** Timed, swipeable hero carousel. The artwork itself lives in the ambient backdrop. */
export function HeroCarousel({ slides }: { slides: TitleSummary[] }) {
  const regionId = useId();
  const ref = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [held, setHeld] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [announce, setAnnounce] = useState("");
  const remaining = useRef(SLIDE_MS);
  const startedAt = useRef(0);
  const touch = useRef<{ x: number; t: number } | null>(null);
  const holdTimer = useRef(0);
  const { setActive, preload } = useBackdrop();
  const isCurrent = useBackdropZone(regionId, ref);
  const count = slides.length;
  const paused = userPaused || hover || focusWithin || held || hidden || reduced;

  const go = useCallback(
    (next: number, manual: boolean) => {
      const i = ((next % count) + count) % count;
      remaining.current = SLIDE_MS;
      setIndex(i);
      if (manual) setAnnounce(`Slide ${i + 1} of ${count}: ${slides[i]?.title ?? ""}`);
    },
    [count, slides],
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onVis = () => setHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Autoplay with pause/resume that keeps the remaining time (and the progress dash) in sync.
  useEffect(() => {
    if (paused || count < 2) return;
    startedAt.current = performance.now();
    const t = window.setTimeout(() => go(index + 1, false), remaining.current);
    return () => {
      window.clearTimeout(t);
      remaining.current = Math.max(0, remaining.current - (performance.now() - startedAt.current));
    };
  }, [paused, index, count, go]);

  // Drive the backdrop while the hero is the zone in focus; warm the next slide's image.
  useEffect(() => {
    const slide = slides[index];
    if (!slide || !isCurrent) return;
    setActive(titleArt(slide), { immediate: true });
    const next = slides[(index + 1) % count];
    preload(next?.backdrop);
    preload(next?.poster);
  }, [index, isCurrent, slides, count, setActive, preload]);

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "ArrowRight") go(index + 1, true);
    if (e.key === "ArrowLeft") go(index - 1, true);
  }

  function onPointerDown(e: PointerEvent) {
    if (e.pointerType !== "touch") return;
    touch.current = { x: e.clientX, t: Date.now() };
    holdTimer.current = window.setTimeout(() => setHeld(true), HOLD_MS);
  }

  function onPointerUp(e: PointerEvent) {
    window.clearTimeout(holdTimer.current);
    setHeld(false);
    if (e.pointerType !== "touch" || !touch.current) return;
    const dx = e.clientX - touch.current.x;
    touch.current = null;
    if (Math.abs(dx) > SWIPE_PX) go(index + (dx < 0 ? 1 : -1), true);
  }

  const slide = slides[index];
  if (!slide) return null;

  return (
    <section
      ref={ref}
      id={regionId}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured series"
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocusWithin(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusWithin(false);
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="relative flex min-h-[calc(100svh-var(--tabbar-h))] touch-pan-y items-end lg:min-h-[86vh]"
    >
      <div aria-live="polite" className="sr-only">
        {announce}
      </div>
      <div
        key={slide.slug}
        role="group"
        aria-roledescription="slide"
        aria-label={`${index + 1} of ${count}: ${slide.title}`}
        className="w-full px-4 pb-20 pt-28 lg:max-w-3xl lg:px-12 lg:pb-24"
      >
        <HeroSlide slide={slide} />
      </div>

      {count > 1 && (
        <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 lg:inset-x-auto lg:bottom-10 lg:right-12">
          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
            className="grid size-11 shrink-0 place-items-center rounded-full border border-white/25 bg-black/30 backdrop-blur transition hover:border-white/60"
          >
            <Icon name={userPaused || reduced ? "play" : "pause"} filled={userPaused || reduced} className="size-4" />
          </button>
          <div className="flex flex-1 gap-1.5 lg:flex-none">
            {slides.map((s, i) => (
              <button
                key={s.slug}
                type="button"
                onClick={() => go(i, true)}
                aria-label={`Go to slide ${i + 1}: ${s.title}`}
                aria-current={i === index ? "true" : undefined}
                className="group flex h-11 flex-1 items-center lg:w-12 lg:flex-none"
              >
                <span className="relative h-1 w-full overflow-hidden rounded-full bg-white/25 transition group-hover:bg-white/40">
                  <span
                    key={i === index ? `${index}-active` : i}
                    className="absolute inset-y-0 left-0 rounded-full bg-tint"
                    style={
                      i === index
                        ? {
                            width: reduced ? "100%" : undefined,
                            animation: reduced ? undefined : `progress ${SLIDE_MS}ms linear both`,
                            animationPlayState: paused ? "paused" : "running",
                          }
                        : { width: i < index ? "100%" : "0%", opacity: i < index ? 0.5 : 1 }
                    }
                  />
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function HeroSlide({ slide }: { slide: TitleSummary }) {
  const { open } = useSheet();
  const lib = useLibrary();
  const resume = resumePoint(lib, slide.slug, slide.items);
  const inList = lib.myList.includes(slide.slug);
  const resumeLabel = resume && resume.pct > 0 ? "Resume" : "Read Now";

  return (
    <div className="stagger">
      <ul className="flex flex-wrap gap-2" aria-label="Tags">
        {slide.tags.map((t) => (
          <li key={t} className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider backdrop-blur">
            {t}
          </li>
        ))}
      </ul>
      <h1 className="mt-4 text-balance font-display text-[clamp(3rem,13vw,6.5rem)] leading-[0.88] tracking-wide [text-shadow:0_6px_40px_rgba(0,0,0,0.6)]">
        {slide.title}
      </h1>
      <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/85">
        <span className="font-bold text-success">Free preview</span>
        <span>{slide.items.length} parts</span>
        {slide.seasons.length > 1 && <span>{slide.seasons.length} seasons</span>}
        <span>{slide.year}</span>
        <span className="rounded border border-white/40 px-1.5 text-[11px] leading-5">{slide.categoryLabel}</span>
      </p>
      <p className="mt-3 line-clamp-2 max-w-xl text-[15px] leading-relaxed text-white/80 lg:text-base">{slide.description}</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {resume && (
          <Link
            href={`/read/${resume.itemId}`}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-white px-4 text-[15px] font-bold text-black transition hover:bg-brand-strong active:scale-[0.98] sm:flex-none sm:px-7"
          >
            <Icon name="play" filled className="size-5" />
            {resumeLabel}
          </Link>
        )}
        <button
          type="button"
          onClick={() => open(slide.slug)}
          className="inline-flex h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-white/20 px-4 text-[15px] font-semibold text-white backdrop-blur-md transition hover:bg-white/30 sm:flex-none sm:px-6"
        >
          <Icon name="info" className="size-5" />
          More Info
        </button>
        <button
          type="button"
          onClick={() => library.toggle(slide.slug)}
          aria-pressed={inList}
          aria-label={inList ? "Remove from My List" : "Add to My List"}
          className="grid size-12 place-items-center rounded-full border-2 border-white/50 bg-black/20 backdrop-blur transition hover:border-white"
        >
          <Icon name={inList ? "check" : "plus"} className="size-5" />
        </button>
      </div>
    </div>
  );
}
