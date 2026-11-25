"use client";
import { useMemo } from "react";
import { useCatalog } from "@/components/cinematic/CatalogProvider";
import { HeroCarousel } from "@/components/cinematic/HeroCarousel";
import { ShelfRow } from "@/components/cinematic/ShelfRow";
import { Top10Card } from "@/components/cinematic/Top10Card";
import { VolumeCard } from "@/components/cinematic/VolumeCard";
import { WideCard } from "@/components/cinematic/WideCard";
import { FREE_ITEMS_PER_SERIES } from "@/lib/content/access";
import { featuredTitles, newest, titleArt, top10, type BackdropArt, type TitleSummary } from "@/lib/content/title";
import { continueReading, useLibrary } from "@/lib/library/store";

export interface ProductionCard {
  slug: string;
  title: string;
  format: string;
  image: string | null;
  color: string | null;
  playable: boolean;
}

const HERO_SLIDES = 6;
const NEW_BADGE_COUNT = 2;

function productionArt(p: ProductionCard): BackdropArt {
  return { key: `plus-${p.slug}`, backdrop: p.image, portrait: p.image, color: p.color };
}

export function HomeBrowse({ productions }: { productions: ProductionCard[] }) {
  const { titles, bySlug } = useCatalog();
  const lib = useLibrary();

  const rows = useMemo(() => {
    const teaching = titles.filter((t) => t.category === "teaching");
    return {
      hero: featuredTitles(titles, HERO_SLIDES),
      trending: titles.filter((t) => t.trending),
      top: top10(titles),
      fresh: newest(titles),
      teaching,
      library: titles.filter((t) => t.category !== "teaching"),
    };
  }, [titles]);

  const resume = continueReading(lib)
    .map((e) => {
      const title = bySlug(e.seriesSlug);
      const item = title?.items.find((i) => i.id === e.itemId);
      return title && item ? { entry: e, title, item } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return (
    <>
      <HeroCarousel slides={rows.hero} />
      <div className="relative space-y-1 lg:-mt-8">
        {resume.length > 0 && (
          <ShelfRow title="Continue Reading" arts={resume.map((r) => titleArt(r.title))}>
            {resume.map(({ entry, title, item }) => (
              <WideCard
                key={entry.itemId}
                href={`/read/${item.id}`}
                title={item.title}
                eyebrow={`${title.title} · Part ${item.index + 1}`}
                image={title.backdrop ?? title.poster}
                art={titleArt(title)}
                seed={title.slug}
                progress={entry.pct}
              />
            ))}
          </ShelfRow>
        )}

        <PosterShelf title="Trending Now" items={rows.trending} />

        <ShelfRow title="Top 10 Series" subtitle="The essentials of Bible Secrets" arts={rows.top.map(titleArt)}>
          {rows.top.map((t, i) => (
            <Top10Card key={t.slug} title={t} rank={i + 1} />
          ))}
        </ShelfRow>

        <PosterShelf title="New Releases" items={rows.fresh} badgeFirst={NEW_BADGE_COUNT} />

        <ShelfRow
          title="Start Here — Free"
          subtitle={`The first ${FREE_ITEMS_PER_SERIES} parts of every series are free to read.`}
          arts={rows.teaching.map(titleArt)}
        >
          {rows.teaching.map((t) => (
            <WideCard
              key={t.slug}
              href={`/read/${t.items[0].id}`}
              title={t.items[0].title}
              eyebrow={`${t.title} · Part 1`}
              image={t.backdrop}
              art={titleArt(t)}
              seed={`${t.slug}-start`}
              badge="Free"
            />
          ))}
        </ShelfRow>

        <PosterShelf title="Teaching Series" items={rows.teaching} seeAllHref="/series" />

        {productions.length > 0 && (
          <ShelfRow
            title="Coming to Secrets+"
            subtitle="AI-animated Bible films, series and cartoons."
            seeAllHref="/secrets-plus"
            arts={productions.map(productionArt)}
          >
            {productions.map((p) => (
              <WideCard
                key={p.slug}
                href={`/secrets-plus#${p.slug}`}
                title={p.title}
                eyebrow={p.format}
                image={p.image}
                art={productionArt(p)}
                seed={`plus-${p.slug}`}
                badge={p.playable ? "Watch" : "Soon"}
              />
            ))}
          </ShelfRow>
        )}

        {rows.library.length > 0 && <PosterShelf title="Books, Comics & Specials" items={rows.library} />}
      </div>
    </>
  );
}

function PosterShelf({
  title,
  items,
  seeAllHref,
  badgeFirst = 0,
}: {
  title: string;
  items: TitleSummary[];
  seeAllHref?: string;
  badgeFirst?: number;
}) {
  if (!items.length) return null;
  return (
    <ShelfRow title={title} seeAllHref={seeAllHref} arts={items.map(titleArt)}>
      {items.map((t, i) => (
        <VolumeCard key={t.slug} title={t} priority={i < 3} badge={i < badgeFirst ? "New" : undefined} />
      ))}
    </ShelfRow>
  );
}
