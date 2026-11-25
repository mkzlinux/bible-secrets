"use client";
import Link from "next/link";
import { useState } from "react";
import { artFor } from "@/components/media/art";
import { Icon } from "@/components/ui/Icon";
import { titleArt, type TitleSummary } from "@/lib/content/title";
import { library, resumePoint, useLibrary } from "@/lib/library/store";
import { useBackdrop } from "./BackdropProvider";
import { useSheet } from "./CatalogProvider";

interface VolumeCardProps {
  title: TitleSummary;
  priority?: boolean;
  /** Grid cards fill their cell instead of using the shelf width. */
  fluid?: boolean;
  badge?: string;
}

export const POSTER_WIDTH = "w-[40vw] max-w-[200px] sm:w-[180px] lg:w-[196px]";

/** 2:3 title card. Tap/click opens the detail sheet; hover/focus previews and drives the backdrop. */
export function VolumeCard({ title, priority = false, fluid = false, badge }: VolumeCardProps) {
  const { open } = useSheet();
  const { setActive, preload } = useBackdrop();
  const lib = useLibrary();
  const [imgOk, setImgOk] = useState(Boolean(title.poster));
  const inList = lib.myList.includes(title.slug);
  const resume = resumePoint(lib, title.slug, title.items);
  const fallback = artFor(title.slug);

  return (
    <div
      data-card
      className={`group relative ${fluid ? "w-full" : POSTER_WIDTH}`}
      onMouseEnter={() => {
        preload(title.backdrop);
        setActive(titleArt(title));
      }}
    >
      <button
        type="button"
        onClick={() => open(title.slug)}
        onFocus={() => setActive(titleArt(title))}
        aria-label={`${title.title} — ${title.items.length} parts. More info`}
        className="relative block aspect-[2/3] w-full overflow-hidden rounded-2xl bg-surface-2 ring-1 ring-white/10 transition duration-300 ease-out group-data-[active=true]:ring-2 group-data-[active=true]:ring-white/90 group-data-[active=true]:shadow-[0_0_40px_-6px_var(--tint)] [@media(hover:hover)]:group-hover:z-10 [@media(hover:hover)]:group-hover:scale-[1.06] [@media(hover:hover)]:group-hover:ring-white/60"
        style={{ background: fallback.background }}
      >
        {title.poster && imgOk && (
          // eslint-disable-next-line @next/next/no-img-element -- static artwork / Drive proxy
          <img
            src={title.poster}
            alt={title.title}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            onError={() => setImgOk(false)}
            className="absolute inset-0 size-full object-cover"
          />
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
        {badge && (
          <span className="absolute right-2 top-2 rounded-md bg-tint px-1.5 py-0.5 text-[10px] font-extrabold uppercase leading-none tracking-wider text-black">
            {badge}
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 p-3 text-left">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70">
            {title.tags[0] ?? title.categoryLabel}
          </span>
          <span className="mt-0.5 block font-display text-[1.45rem] leading-[0.95] tracking-wide text-ink sm:text-[1.6rem]">
            {title.title}
          </span>
        </span>
        {/* Hover preview (desktop only) */}
        <span className="pointer-events-none absolute inset-x-0 bottom-0 hidden translate-y-full flex-col gap-2 bg-gradient-to-t from-black via-black/95 to-black/70 p-3 text-left opacity-0 transition duration-300 [@media(hover:hover)]:flex [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100">
          <span className="font-display text-xl leading-none tracking-wide">{title.title}</span>
          <span className="flex flex-wrap items-center gap-x-2 text-[11px] text-white/75">
            <span className="font-semibold text-success">Free preview</span>
            <span>{title.items.length} parts</span>
            <span>{title.year}</span>
          </span>
          <span className="line-clamp-1 text-[11px] text-white/60">{title.tags.join(" · ")}</span>
        </span>
      </button>
      {/* Quick actions sit outside the button so they stay separately focusable. */}
      <div className="pointer-events-none absolute right-2 top-2 z-20 hidden gap-1.5 opacity-0 transition [@media(hover:hover)]:flex [@media(hover:hover)]:group-hover:pointer-events-auto [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:pointer-events-auto [@media(hover:hover)]:group-focus-within:opacity-100">
        {resume && (
          <Link
            href={`/read/${resume.itemId}`}
            aria-label={`Read ${title.title}`}
            className="grid size-9 place-items-center rounded-full bg-white text-black shadow-lg hover:bg-brand-strong"
          >
            <Icon name="play" filled className="size-4" />
          </Link>
        )}
        <button
          type="button"
          onClick={() => library.toggle(title.slug)}
          aria-pressed={inList}
          aria-label={inList ? `Remove ${title.title} from My List` : `Add ${title.title} to My List`}
          className="grid size-9 place-items-center rounded-full border border-white/50 bg-black/60 text-white backdrop-blur hover:border-white"
        >
          <Icon name={inList ? "check" : "plus"} className="size-4" />
        </button>
      </div>
    </div>
  );
}
