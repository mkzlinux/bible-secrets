"use client";
import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { HeroBackground, HeroContent, type HeroSlideData } from "./Hero";

const ADVANCE_MS = 8000;
const SWIPE_PX = 50;

/** Rotating home banner: cross-fading key art, swipe on phones, pauses on hover/focus. */
export function HeroCarousel({ slides }: { slides: HeroSlideData[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = slides.length;

  const go = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => go(index + 1), ADVANCE_MS);
    return () => window.clearTimeout(id);
  }, [index, paused, count, go]);

  function handleTouchEnd(e: TouchEvent) {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > SWIPE_PX) go(index + (dx < 0 ? 1 : -1));
    touchX.current = null;
  }

  const slide = slides[index];
  if (!slide) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured series"
      className="relative isolate flex min-h-[86svh] items-end overflow-hidden md:min-h-[90vh]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={handleTouchEnd}
    >
      {slides.map((s, i) => (
        <HeroBackground key={s.seed} slide={s} active={i === index} />
      ))}
      <div key={slide.seed} className="w-full animate-rise" aria-live="polite">
        <HeroContent slide={slide} />
      </div>
      {count > 1 && (
        <div className="absolute bottom-5 left-4 flex gap-2 md:bottom-10 md:left-auto md:right-12">
          {slides.map((s, i) => (
            <button
              key={s.seed}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show ${s.title}`}
              aria-current={i === index}
              className="relative h-1.5 w-8 overflow-hidden rounded-full bg-white/25 md:w-12"
            >
              <span
                className={`absolute inset-y-0 left-0 rounded-full bg-gold ${
                  i === index ? (paused ? "w-full" : "animate-progress") : "w-0"
                }`}
                style={i === index && !paused ? { animationDuration: `${ADVANCE_MS}ms` } : undefined}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
