"use client";
import Link from "next/link";
import { useState } from "react";
import { artFor } from "@/components/media/art";
import { Icon } from "@/components/ui/Icon";
import { canRead, isFreeItem } from "@/lib/content/access";
import { KIND_LABEL } from "@/lib/content/labels";
import type { ContentItem, Season } from "@/lib/content/types";

interface EpisodeListProps {
  seasons: Season[];
  signedIn: boolean;
  seriesSlug: string;
}

/** Season tabs + episode cards (stacked list on phones, grid on desktop). */
export function EpisodeList({ seasons, signedIn, seriesSlug }: EpisodeListProps) {
  const [active, setActive] = useState(0);
  const season = seasons[active] ?? seasons[0];

  return (
    <section aria-label="Episodes" className="px-4 pb-8 md:px-12">
      {seasons.length > 1 && (
        <div role="tablist" aria-label="Seasons" className="mb-5 flex gap-2 overflow-x-auto pb-1">
          {seasons.map((s, i) => (
            <button
              key={s.title}
              role="tab"
              type="button"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                i === active ? "border-gold bg-gold text-black" : "border-line bg-card text-ink/80 hover:border-gold/50"
              }`}
            >
              {s.title}
            </button>
          ))}
        </div>
      )}
      <h2 className="mb-4 text-lg font-bold uppercase tracking-wide">{seasons.length > 1 ? season.title : "Episodes"}</h2>
      <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {season.items.map((item) => (
          <li key={item.id}>
            <EpisodeCard item={item} unlocked={canRead(item, signedIn)} seed={`${seriesSlug}-${item.index}`} />
          </li>
        ))}
      </ol>
    </section>
  );
}

function EpisodeCard({ item, unlocked, seed }: { item: ContentItem; unlocked: boolean; seed: string }) {
  const art = artFor(seed);
  const readHref = `/read/${item.id}`;
  return (
    <Link
      href={unlocked ? readHref : `/login?next=${encodeURIComponent(readHref)}`}
      className="group flex items-center gap-4 rounded-xl border border-line bg-card p-3 transition hover:border-gold/50 hover:bg-elev"
    >
      <div
        className="relative grid aspect-video w-28 shrink-0 place-items-center overflow-hidden rounded-lg md:w-36"
        style={{ background: art.background }}
      >
        <span className="font-display text-3xl font-bold text-white/85">{item.index + 1}</span>
        <span className="absolute inset-0 grid place-items-center bg-black/50 opacity-0 transition group-hover:opacity-100">
          <Icon name={unlocked ? "play" : "lock"} filled={unlocked} className="size-7 text-gold-strong" />
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] uppercase tracking-wider text-muted">
          Part {item.index + 1} · {KIND_LABEL[item.kind]}
        </p>
        <h3 className="mt-0.5 line-clamp-2 font-semibold leading-snug">{item.title}</h3>
        <p className="mt-1 text-xs">
          {isFreeItem(item) ? (
            <span className="text-emerald-400">Free to read</span>
          ) : unlocked ? (
            <span className="text-gold">Unlocked</span>
          ) : (
            <span className="inline-flex items-center gap-1 text-muted">
              <Icon name="lock" className="size-3.5" /> Sign in to read
            </span>
          )}
        </p>
      </div>
    </Link>
  );
}
