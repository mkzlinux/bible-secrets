import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { artFor } from "./art";

interface HeroProps {
  seed: string;
  eyebrow: string;
  title: string;
  meta: string[];
  description: string;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
  imageSrc?: string | null;
  children?: ReactNode;
  compact?: boolean;
}

/** Full-bleed cinematic banner with title, meta line and actions (Netflix-style). */
export function Hero({ seed, eyebrow, title, meta, description, primary, secondary, imageSrc, children, compact = false }: HeroProps) {
  const art = artFor(seed);
  return (
    <section
      className={`relative isolate flex items-end overflow-hidden ${compact ? "min-h-[62vh] md:min-h-[60vh]" : "min-h-[78vh] md:min-h-[86vh]"}`}
      style={{ background: art.background }}
    >
      {imageSrc && (
        // eslint-disable-next-line @next/next/no-img-element -- Drive thumbnail proxy
        <img
          src={imageSrc}
          alt=""
          fetchPriority="high"
          className="absolute inset-y-0 right-0 -z-10 h-full w-full object-cover opacity-60 md:w-2/3 md:opacity-80 [mask-image:linear-gradient(to_left,black_45%,transparent)]"
        />
      )}
      <HeroGlyph color={art.accent} />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-bg via-bg/40 to-transparent" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-bg/90 via-bg/30 to-transparent" />

      <div className="w-full px-4 pb-10 pt-28 md:max-w-3xl md:px-12 md:pb-20">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em]" style={{ color: art.accent }}>
          {eyebrow}
        </p>
        <h1 className="font-display text-[2.5rem] font-bold uppercase leading-[1.02] tracking-wide text-ink drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)] md:text-7xl">
          {title}
        </h1>
        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink/80">
          {meta.map((m, i) => (
            <span key={m} className={i === 0 ? "font-semibold text-gold-strong" : ""}>
              {m}
            </span>
          ))}
        </p>
        <p className="mt-3 line-clamp-3 max-w-xl text-[15px] leading-relaxed text-ink/80 md:text-base">{description}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href={primary.href}
            className="inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-bold uppercase tracking-wider text-black shadow-[0_8px_30px_-6px_rgba(217,180,90,0.7)] transition hover:bg-gold-strong active:scale-95"
          >
            <Icon name="play" filled className="size-4" />
            {primary.label}
          </Link>
          {secondary && (
            <Link
              href={secondary.href}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold backdrop-blur transition hover:bg-white/20"
            >
              <Icon name="plus" className="size-4" />
              {secondary.label}
            </Link>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}

/** Large faint scroll-and-flame mark that gives text-only heroes some atmosphere. */
function HeroGlyph({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      className="pointer-events-none absolute -right-16 top-16 -z-10 size-[80vw] max-w-[640px] opacity-[0.12] md:right-10"
    >
      <circle cx="100" cy="100" r="92" fill="none" stroke={color} strokeWidth="0.6" />
      <circle cx="100" cy="100" r="70" fill="none" stroke={color} strokeWidth="0.4" strokeDasharray="2 4" />
      <path d="M40 70c22-8 42-6 60 8 18-14 38-16 60-8v72c-22-8-42-6-60 8-18-14-38-16-60-8z" fill="none" stroke={color} strokeWidth="1.2" />
      <path d="M100 78v72" stroke={color} strokeWidth="1" />
      <path d="M100 22c6 10 10 16 0 30-10-14-6-20 0-30z" fill={color} />
    </svg>
  );
}
