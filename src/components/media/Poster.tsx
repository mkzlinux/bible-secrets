"use client";
import Link from "next/link";
import { useState } from "react";
import { artFor } from "./art";

interface PosterProps {
  href: string;
  title: string;
  seed: string;
  /** Small caption above the title, e.g. "Teaching · 12 parts". */
  eyebrow?: string;
  imageSrc?: string | null;
  badge?: string;
  shape?: "portrait" | "landscape";
  priority?: boolean;
}

const SIZE = {
  portrait: "w-[34vw] max-w-[180px] min-w-[118px] aspect-[2/3] md:w-[180px]",
  landscape: "w-[70vw] max-w-[320px] aspect-video md:w-[300px]",
} as const;

export function Poster({ href, title, seed, eyebrow, imageSrc, badge, shape = "portrait", priority = false }: PosterProps) {
  const [imgOk, setImgOk] = useState(Boolean(imageSrc));
  const art = artFor(seed);
  return (
    <Link
      href={href}
      className={`group relative block overflow-hidden rounded-lg ring-1 ring-white/10 transition duration-300 hover:-translate-y-1 hover:ring-gold/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${SIZE[shape]}`}
      style={{ background: art.background }}
    >
      {imageSrc && imgOk && (
        // eslint-disable-next-line @next/next/no-img-element -- served by our Drive thumbnail proxy
        <img
          src={imageSrc}
          alt=""
          loading={priority ? "eager" : "lazy"}
          onError={() => setImgOk(false)}
          className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
      <div className="absolute inset-2 rounded-md border border-white/10" aria-hidden="true" />
      {badge && (
        <span className="absolute left-2 top-2 rounded bg-gold px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black">
          {badge}
        </span>
      )}
      <div className="absolute inset-x-0 bottom-0 p-3">
        {eyebrow && (
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: art.accent }}>
            {eyebrow}
          </p>
        )}
        <h3 className={`font-display font-bold leading-tight text-ink ${shape === "portrait" ? "text-[15px] md:text-base" : "text-base"}`}>
          {title}
        </h3>
      </div>
    </Link>
  );
}
