import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { artFor } from "./art";

export interface HeroAction {
  href: string;
  label: string;
}

export interface HeroSlideData {
  seed: string;
  eyebrow: string;
  title: string;
  meta: string[];
  description: string;
  primary: HeroAction;
  secondary?: HeroAction;
  /** Wide (16:9) image for tablets/desktop. */
  backdrop?: string | null;
  /** Tall (2:3) image used on phones so the art isn't cropped to a sliver. */
  portrait?: string | null;
}

interface HeroProps extends HeroSlideData {
  children?: ReactNode;
  compact?: boolean;
}

/** Full-bleed cinematic banner with title, meta line and actions (Netflix-style). */
export function Hero({ children, compact = false, ...slide }: HeroProps) {
  return (
    <section
      className={`relative isolate flex items-end overflow-hidden ${compact ? "min-h-[68svh] md:min-h-[64vh]" : "min-h-[86svh] md:min-h-[88vh]"}`}
    >
      <HeroBackground slide={slide} active />
      <HeroContent slide={slide}>{children}</HeroContent>
    </section>
  );
}

export function HeroBackground({ slide, active }: { slide: HeroSlideData; active: boolean }) {
  const art = artFor(slide.seed);
  const wide = slide.backdrop ?? slide.portrait;
  const tall = slide.portrait ?? slide.backdrop;
  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 -z-10 transition-opacity duration-[1200ms] ${active ? "opacity-100" : "opacity-0"}`}
      style={{ background: art.background }}
    >
      {wide || tall ? (
        <picture>
          {tall && <source media="(max-width: 767px)" srcSet={tall} />}
          <img
            src={wide ?? tall ?? ""}
            alt=""
            fetchPriority={active ? "high" : "low"}
            className={`size-full object-cover object-[center_20%] md:object-center ${active ? "animate-kenburns" : ""}`}
          />
        </picture>
      ) : (
        <HeroGlyph color={art.accent} />
      )}
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/70 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/55 to-transparent md:via-bg/20" />
      <div className="absolute inset-0 hidden bg-gradient-to-r from-bg/95 via-bg/45 to-transparent md:block" />
      <div className="grain absolute inset-0" />
    </div>
  );
}

export function HeroContent({ slide, children }: { slide: HeroSlideData; children?: ReactNode }) {
  const art = artFor(slide.seed);
  return (
    <div className="w-full px-4 pb-12 pt-28 md:max-w-3xl md:px-12 md:pb-24">
      <p className="mb-3 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.32em]" style={{ color: art.accent }}>
        <span className="h-px w-8 bg-current" aria-hidden="true" />
        {slide.eyebrow}
      </p>
      <h1 className="text-balance font-display text-[2.6rem] font-bold uppercase leading-[0.98] tracking-wide text-ink [text-shadow:0_4px_30px_rgba(0,0,0,0.75)] md:text-[5.25rem]">
        {slide.title}
      </h1>
      <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink/85">
        {slide.meta.map((m, i) => (
          <span key={m} className="flex items-center gap-2">
            {i > 0 && <span className="size-1 rounded-full bg-ink/40" aria-hidden="true" />}
            <span className={i === 0 ? "font-semibold text-gold-strong" : ""}>{m}</span>
          </span>
        ))}
      </p>
      <p className="mt-3 line-clamp-3 max-w-xl text-[15px] leading-relaxed text-ink/80 [text-shadow:0_2px_12px_rgba(0,0,0,0.8)] md:text-base">
        {slide.description}
      </p>
      <div className="mt-7 flex flex-wrap items-center gap-3">
        <Link
          href={slide.primary.href}
          className="inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-black shadow-[0_10px_40px_-8px_rgba(217,180,90,0.8)] transition hover:bg-gold-strong active:scale-95"
        >
          <Icon name="play" filled className="size-4" />
          {slide.primary.label}
        </Link>
        {slide.secondary && (
          <Link
            href={slide.secondary.href}
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold backdrop-blur-md transition hover:bg-white/20"
          >
            <Icon name="plus" className="size-4" />
            {slide.secondary.label}
          </Link>
        )}
      </div>
      {children}
    </div>
  );
}

/** Faint scroll-and-flame mark that gives heroes atmosphere when no artwork exists yet. */
function HeroGlyph({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 200 200" className="absolute -right-16 top-16 size-[80vw] max-w-[640px] opacity-[0.14] md:right-10">
      <circle cx="100" cy="100" r="92" fill="none" stroke={color} strokeWidth="0.6" />
      <circle cx="100" cy="100" r="70" fill="none" stroke={color} strokeWidth="0.4" strokeDasharray="2 4" />
      <path d="M40 70c22-8 42-6 60 8 18-14 38-16 60-8v72c-22-8-42-6-60 8-18-14-38-16-60-8z" fill="none" stroke={color} strokeWidth="1.2" />
      <path d="M100 78v72" stroke={color} strokeWidth="1" />
      <path d="M100 22c6 10 10 16 0 30-10-14-6-20 0-30z" fill={color} />
    </svg>
  );
}
