"use client";
import Link from "next/link";
import { useState } from "react";
import { artFor } from "@/components/media/art";
import { Icon } from "@/components/ui/Icon";
import type { BackdropArt } from "@/lib/content/title";
import { useBackdrop } from "./BackdropProvider";

interface WideCardProps {
  href: string;
  title: string;
  eyebrow?: string;
  image?: string | null;
  art?: BackdropArt;
  seed: string;
  badge?: string;
  /** 0–100: renders a progress bar and "x% complete". */
  progress?: number;
}

/** 16:9 card for parts, Continue Reading and Secrets+ productions. */
export function WideCard({ href, title, eyebrow, image, art, seed, badge, progress }: WideCardProps) {
  const { setActive } = useBackdrop();
  const [imgOk, setImgOk] = useState(Boolean(image));
  const fallback = artFor(seed);
  return (
    <div data-card className="group relative w-[74vw] max-w-[340px] sm:w-[300px] lg:w-[320px]" onMouseEnter={() => art && setActive(art)}>
      <Link
        href={href}
        onFocus={() => art && setActive(art)}
        className="relative block aspect-video overflow-hidden rounded-2xl ring-1 ring-white/10 transition duration-300 group-data-[active=true]:ring-2 group-data-[active=true]:ring-white/90 group-data-[active=true]:shadow-[0_0_40px_-6px_var(--tint)] [@media(hover:hover)]:group-hover:scale-[1.04] [@media(hover:hover)]:group-hover:ring-white/60"
        style={{ background: fallback.background }}
      >
        {image && imgOk && (
          // eslint-disable-next-line @next/next/no-img-element -- static artwork
          <img src={image} alt="" loading="lazy" decoding="async" onError={() => setImgOk(false)} className="absolute inset-0 size-full object-cover" />
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
        {badge && (
          <span className="absolute left-2.5 top-2.5 rounded-md bg-tint px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-black">
            {badge}
          </span>
        )}
        <span className="absolute right-3 top-3 grid size-10 place-items-center rounded-full border border-white/40 bg-black/40 opacity-0 backdrop-blur transition group-hover:opacity-100 group-focus-within:opacity-100">
          <Icon name="play" filled className="size-4" />
        </span>
        <span className="absolute inset-x-0 bottom-0 p-3.5">
          {eyebrow && <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70">{eyebrow}</span>}
          <span className="mt-0.5 line-clamp-2 block text-[15px] font-semibold leading-snug">{title}</span>
        </span>
        {progress !== undefined && (
          <span className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
            <span className="block h-full bg-tint" style={{ width: `${Math.max(3, progress)}%` }} />
          </span>
        )}
      </Link>
      {progress !== undefined && <p className="mt-1.5 text-xs text-ink-muted">{progress}% complete</p>}
    </div>
  );
}
