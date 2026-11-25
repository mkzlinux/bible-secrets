"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useBackdrop } from "@/components/cinematic/BackdropProvider";
import { useCatalog, useSheet } from "@/components/cinematic/CatalogProvider";
import { ShelfRow } from "@/components/cinematic/ShelfRow";
import { VolumeCard } from "@/components/cinematic/VolumeCard";
import { artFor } from "@/components/media/art";
import { Icon } from "@/components/ui/Icon";
import { canRead, FREE_ITEMS_PER_SERIES } from "@/lib/content/access";
import { KIND_LABEL } from "@/lib/content/labels";
import { titleArt, type TitleItem, type TitleSummary } from "@/lib/content/title";
import { library, resumePoint, useLibrary } from "@/lib/library/store";

const ALL = "__all__";
const DEFAULT_SEASON = "Season 1";

/** Show page (GoT-style): title treatment, actions, season selector and an episode strip. */
export function SeriesDetail({ slug }: { slug: string }) {
  const { bySlug, titles, signedIn } = useCatalog();
  const { open } = useSheet();
  const { setActive } = useBackdrop();
  const title = bySlug(slug);
  const lib = useLibrary();
  const resume = title ? resumePoint(lib, title.slug, title.items) : null;
  const resumeItem = title?.items.find((i) => i.id === resume?.itemId);
  const seasons = useMemo(
    () => (title ? Array.from(new Set(title.items.map((i) => i.season ?? DEFAULT_SEASON))) : []),
    [title],
  );
  const [season, setSeason] = useState<string | null>(null);
  const activeSeason = season ?? resumeItem?.season ?? seasons[0] ?? ALL;

  useEffect(() => {
    if (title) setActive(titleArt(title), { immediate: true });
  }, [title, setActive]);

  if (!title) return null;
  const inList = lib.myList.includes(title.slug);
  const shown =
    activeSeason === ALL || seasons.length < 2
      ? title.items
      : title.items.filter((i) => (i.season ?? DEFAULT_SEASON) === activeSeason);
  const similar = titles.filter((t) => t.slug !== title.slug && t.category === title.category);

  return (
    <>
      <section className="flex min-h-[72svh] items-end px-4 pb-8 pt-28 lg:min-h-[78vh] lg:px-12">
        <div className="stagger max-w-3xl">
          <ul className="flex flex-wrap gap-2" aria-label="Tags">
            {title.tags.map((t) => (
              <li
                key={t}
                className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider backdrop-blur"
              >
                {t}
              </li>
            ))}
          </ul>
          <h1 className="mt-4 text-balance font-display text-[clamp(3rem,13vw,6.5rem)] leading-[0.88] tracking-wide [text-shadow:0_6px_40px_rgba(0,0,0,0.6)]">
            {title.title}
          </h1>
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/85">
            <span className="font-bold text-success">Free preview</span>
            <span>{title.items.length} parts</span>
            {seasons.length > 1 && <span>{seasons.length} seasons</span>}
            <span>{title.year}</span>
            <span className="rounded border border-white/40 px-1.5 text-[11px] leading-5">{title.categoryLabel}</span>
          </p>
          <p className="mt-3 max-w-xl leading-relaxed text-white/80">{title.description}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {resume && (
              <Link
                href={`/read/${resume.itemId}`}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-brand px-7 font-bold text-black shadow-[0_10px_40px_-10px_var(--tint)] transition hover:bg-brand-strong sm:flex-none"
              >
                <Icon name="play" filled className="size-5" />
                {resume.pct > 0 ? `Resume part ${(resumeItem?.index ?? 0) + 1}` : "Read part 1"}
              </Link>
            )}
            <button
              type="button"
              onClick={() => library.toggle(title.slug)}
              aria-pressed={inList}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-white/15 px-5 font-semibold backdrop-blur-md transition hover:bg-white/25 sm:flex-none"
            >
              <Icon name={inList ? "check" : "plus"} className="size-5" />
              My List
            </button>
            <button
              type="button"
              onClick={() => open(title.slug)}
              aria-label="More info"
              className="grid size-12 place-items-center rounded-full border-2 border-white/40 transition hover:border-white"
            >
              <Icon name="info" className="size-5" />
            </button>
          </div>
          {!signedIn && title.items.length > FREE_ITEMS_PER_SERIES && (
            <p className="mt-4 text-sm text-white/70">
              {FREE_ITEMS_PER_SERIES} parts free ·{" "}
              <Link href={`/login?next=/series/${title.slug}`} className="font-semibold text-brand hover:text-brand-strong">
                sign in
              </Link>{" "}
              to unlock all {title.items.length}
            </p>
          )}
        </div>
      </section>

      <section aria-labelledby="episodes" className="relative">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 lg:px-12">
          <h2 id="episodes" className="font-display text-[1.75rem] leading-none tracking-wide lg:text-[2.1rem]">
            {activeSeason === ALL || seasons.length < 2 ? "All Parts" : activeSeason}
          </h2>
          {seasons.length > 1 && (
            <div role="tablist" aria-label="Seasons" className="flex gap-2 overflow-x-auto">
              {seasons.map((s) => (
                <SeasonTab key={s} label={s} active={activeSeason === s} onClick={() => setSeason(s)} />
              ))}
              <SeasonTab label="All" active={activeSeason === ALL} onClick={() => setSeason(ALL)} underline />
            </div>
          )}
        </div>
        <ol className="row-scroll">
          {shown.map((item) => (
            <li key={item.id} data-card>
              <EpisodeThumb
                title={title}
                item={item}
                unlocked={canRead(item, signedIn)}
                current={item.id === resume?.itemId}
                pct={lib.progress[item.id]?.pct}
              />
            </li>
          ))}
        </ol>
      </section>

      {similar.length > 0 && (
        <ShelfRow title="More Like This" arts={similar.map(titleArt)}>
          {similar.map((t) => (
            <VolumeCard key={t.slug} title={t} />
          ))}
        </ShelfRow>
      )}
    </>
  );
}

interface SeasonTabProps {
  label: string;
  active: boolean;
  onClick: () => void;
  underline?: boolean;
}

function SeasonTab({ label, active, onClick, underline = false }: SeasonTabProps) {
  const pill = `h-11 shrink-0 rounded-full border px-4 text-sm font-semibold transition ${
    active ? "border-white bg-white text-black" : "border-white/20 bg-black/30 text-white/80 backdrop-blur hover:border-white/60"
  }`;
  const link = `h-11 shrink-0 px-2 text-sm font-semibold underline-offset-4 ${active ? "text-white underline" : "text-white/60 hover:text-white"}`;
  return (
    <button type="button" role="tab" aria-selected={active} onClick={onClick} className={underline ? link : pill}>
      {label}
    </button>
  );
}

interface EpisodeThumbProps {
  title: TitleSummary;
  item: TitleItem;
  unlocked: boolean;
  current: boolean;
  pct?: number;
}

function EpisodeThumb({ title, item, unlocked, current, pct }: EpisodeThumbProps) {
  const href = unlocked ? `/read/${item.id}` : `/login?next=${encodeURIComponent(`/read/${item.id}`)}`;
  const bar = pct ?? (current ? 0 : undefined);
  return (
    <Link href={href} className="group block w-[64vw] max-w-[300px] sm:w-[260px] lg:w-[280px]">
      <span
        className={`relative block aspect-video overflow-hidden rounded-xl ring-1 transition ${
          current ? "ring-2 ring-white" : "ring-white/10 group-hover:ring-white/50"
        }`}
        style={{ background: artFor(`${title.slug}-${item.index}`).background }}
      >
        {title.backdrop && (
          // eslint-disable-next-line @next/next/no-img-element -- static artwork
          <img
            src={title.backdrop}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover opacity-60 transition duration-500 group-hover:scale-105"
            style={{ objectPosition: `${(item.index * 17) % 100}% 40%` }}
          />
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
        <span className="absolute left-3 top-2 font-display text-4xl leading-none text-white/90">
          {String(item.index + 1).padStart(2, "0")}
        </span>
        {!unlocked && (
          <span className="absolute right-2.5 top-2.5 grid size-8 place-items-center rounded-full bg-black/60">
            <Icon name="lock" className="size-4" />
          </span>
        )}
        <span className="absolute inset-x-3 bottom-3 line-clamp-2 text-sm font-semibold leading-snug">{item.title}</span>
        {bar !== undefined && (
          <span className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
            <span className="block h-full bg-tint" style={{ width: `${Math.max(current ? 4 : 0, bar)}%` }} />
          </span>
        )}
      </span>
      <span className="mt-1.5 block text-xs text-ink-muted">
        {KIND_LABEL[item.kind]}
        {item.season ? ` · ${item.season}` : ""}
        {pct !== undefined ? ` · ${pct}%` : ""}
      </span>
    </Link>
  );
}
