import type { ReactNode } from "react";
import { pageArt, type PageArtKey } from "@/lib/content/art";

interface PageBackdropProps {
  page: PageArtKey;
  eyebrow: string;
  title: string;
  children?: ReactNode;
}

/** Cinematic page header: generated backdrop art fading into the page, with title on top. */
export function PageBackdrop({ page, eyebrow, title, children }: PageBackdropProps) {
  const src = pageArt(page);
  return (
    <header className="relative isolate -mb-6 overflow-hidden px-4 pb-10 pt-28 md:-mb-10 md:px-12 md:pb-16 md:pt-36">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element -- static generated art
          <img src={src} alt="" fetchPriority="high" className="size-full object-cover opacity-70 animate-kenburns" />
        ) : (
          <div className="size-full bg-[radial-gradient(90%_70%_at_70%_0%,rgba(124,58,237,0.35),transparent_60%),radial-gradient(70%_60%_at_10%_10%,rgba(217,180,90,0.18),transparent_60%)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-bg/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-bg/80 to-transparent" />
        <div className="grain absolute inset-0" />
      </div>
      <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.32em] text-gold">
        <span className="h-px w-8 bg-current" aria-hidden="true" />
        {eyebrow}
      </p>
      <h1 className="mt-3 text-balance font-display text-4xl font-bold leading-[1.02] [text-shadow:0_4px_30px_rgba(0,0,0,0.7)] md:text-6xl">
        {title}
      </h1>
      {children && <div className="mt-3 max-w-2xl text-ink/80">{children}</div>}
    </header>
  );
}
