"use client";
import { useMemo } from "react";
import { useCatalog } from "@/components/cinematic/CatalogProvider";
import { ShelfRow } from "@/components/cinematic/ShelfRow";
import { Top10Card } from "@/components/cinematic/Top10Card";
import { VolumeCard } from "@/components/cinematic/VolumeCard";
import { WideCard } from "@/components/cinematic/WideCard";
import { newest, titleArt, top10 } from "@/lib/content/title";

const RECENT_PARTS = 12;

export function NewAndPopular() {
  const { titles } = useCatalog();
  const { fresh, ranked, recentParts } = useMemo(() => {
    const parts = titles
      .flatMap((t) => t.items.map((item) => ({ t, item })))
      .sort((a, b) => (a.item.modifiedTime < b.item.modifiedTime ? 1 : -1))
      .slice(0, RECENT_PARTS);
    return { fresh: newest(titles), ranked: top10(titles), recentParts: parts };
  }, [titles]);

  return (
    <div className="space-y-1">
      <ShelfRow title="Recently Added Parts" arts={recentParts.map(({ t }) => titleArt(t))}>
        {recentParts.map(({ t, item }) => (
          <WideCard
            key={item.id}
            href={`/read/${item.id}`}
            title={item.title}
            eyebrow={`${t.title} · Part ${item.index + 1} · ${item.modifiedTime.slice(0, 10)}`}
            image={t.backdrop}
            art={titleArt(t)}
            seed={`${t.slug}-${item.index}`}
          />
        ))}
      </ShelfRow>
      <ShelfRow title="New Releases" arts={fresh.map(titleArt)}>
        {fresh.map((t, i) => (
          <VolumeCard key={t.slug} title={t} priority={i < 3} badge={i < 2 ? "New" : undefined} />
        ))}
      </ShelfRow>
      <ShelfRow title="Top 10 Series" arts={ranked.map(titleArt)}>
        {ranked.map((t, i) => (
          <Top10Card key={t.slug} title={t} rank={i + 1} />
        ))}
      </ShelfRow>
    </div>
  );
}
