import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Hero } from "@/components/media/Hero";
import { EpisodeList } from "@/components/series/EpisodeList";
import { FREE_ITEMS_PER_SERIES } from "@/lib/content/access";
import { getSeries } from "@/lib/content/catalog";
import { backdropSrc, posterSrc, seriesMeta } from "@/lib/content/labels";
import { driveConfigured } from "@/lib/drive/client";
import { getCurrentUser } from "@/lib/supabase/server";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const series = await getSeries((await params).slug);
  return series ? { title: series.title, description: series.description } : {};
}

export default async function SeriesPage({ params }: Props) {
  const { slug } = await params;
  const [series, user] = await Promise.all([getSeries(slug), getCurrentUser()]);
  if (!series) notFound();

  const signedIn = Boolean(user);
  const driveOn = driveConfigured();
  const lockedCount = Math.max(0, series.items.length - FREE_ITEMS_PER_SERIES);

  return (
    <>
      <Hero
        compact
        seed={series.slug}
        eyebrow={series.category === "teaching" ? "Bible Secrets Original" : "Bible Secrets Library"}
        title={series.title}
        meta={seriesMeta(series)}
        description={series.description}
        primary={{ href: `/read/${series.items[0].id}`, label: "Read part 1" }}
        backdrop={backdropSrc(series, driveOn)}
        portrait={posterSrc(series, driveOn)}
      >
        {!signedIn && lockedCount > 0 && (
          <p className="mt-4 text-sm text-muted">
            {FREE_ITEMS_PER_SERIES} parts free · sign in to unlock all {series.items.length}
          </p>
        )}
      </Hero>
      <EpisodeList seasons={series.seasons} signedIn={signedIn} seriesSlug={series.slug} />
    </>
  );
}
