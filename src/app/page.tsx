import Link from "next/link";
import { Hero } from "@/components/media/Hero";
import { Poster } from "@/components/media/Poster";
import { Row } from "@/components/media/Row";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PRODUCTIONS } from "@/content/secrets-plus";
import { FREE_ITEMS_PER_SERIES } from "@/lib/content/access";
import { getCatalog } from "@/lib/content/catalog";
import { CATEGORY_LABEL, partsLabel, posterSrc, seriesMeta } from "@/lib/content/labels";
import { driveConfigured } from "@/lib/drive/client";

export const revalidate = 600;

const STUDY_TOOLS: ReadonlyArray<{ tool: string; title: string; blurb: string; icon: IconName }> = [
  { tool: "passage", title: "Cross References", blurb: "Read any verse with its web of connected scriptures.", icon: "book" },
  { tool: "strongs", title: "Strong's Concordance", blurb: "Hebrew & Greek behind every English word.", icon: "search" },
  { tool: "dictionary", title: "Bible Dictionary", blurb: "Easton's dictionary — people, places & ideas.", icon: "study" },
  { tool: "els", title: "Bible Codes (ELS)", blurb: "Search equidistant letter skips in the text.", icon: "sparkle" },
  { tool: "anagram", title: "Anagrams in the Word", blurb: "Find words hidden in names and phrases.", icon: "sparkle" },
];

export default async function HomePage() {
  const { series } = await getCatalog();
  const driveOn = driveConfigured();
  const featured = series.find((s) => s.category === "teaching") ?? series[0];
  const teachings = series.filter((s) => s.category === "teaching");
  const library = series.filter((s) => s.category !== "teaching");

  return (
    <>
      {featured && (
        <Hero
          seed={featured.slug}
          eyebrow="Featured series"
          title={featured.title}
          meta={seriesMeta(featured)}
          description={featured.description}
          primary={{ href: `/read/${featured.items[0].id}`, label: "Start reading" }}
          secondary={{ href: `/series/${featured.slug}`, label: "Episodes" }}
          imageSrc={posterSrc(featured, driveOn)}
        />
      )}

      <div className="relative z-10 -mt-4 md:-mt-10">
        <Row title="New & Recent" seeAllHref="/series">
          {series.map((s, i) => (
            <Poster
              key={s.id}
              href={`/series/${s.slug}`}
              title={s.title}
              seed={s.slug}
              eyebrow={`${CATEGORY_LABEL[s.category]} · ${partsLabel(s.items.length)}`}
              imageSrc={posterSrc(s, driveOn)}
              badge={i === 0 ? "New" : undefined}
              priority={i < 3}
            />
          ))}
        </Row>

        <Row
          title="Start here — free to read"
          subtitle={`The first ${FREE_ITEMS_PER_SERIES} parts of every series are open to everyone.`}
        >
          {teachings.map((s) => (
            <Poster
              key={s.id}
              shape="landscape"
              href={`/read/${s.items[0].id}`}
              title={s.items[0].title}
              seed={`${s.slug}-start`}
              eyebrow={`${s.title} · Part 1`}
              badge="Free"
            />
          ))}
        </Row>

        <Row title="Teaching Series">
          {teachings.map((s) => (
            <Poster
              key={s.id}
              href={`/series/${s.slug}`}
              title={s.title}
              seed={s.slug}
              eyebrow={partsLabel(s.items.length)}
              imageSrc={posterSrc(s, driveOn)}
            />
          ))}
        </Row>

        <Row title="Coming to Secrets+" subtitle="AI-animated Bible films, series and cartoons." seeAllHref="/secrets-plus">
          {PRODUCTIONS.map((p) => (
            <Poster
              key={p.slug}
              shape="landscape"
              href={`/secrets-plus#${p.slug}`}
              title={p.title}
              seed={`plus-${p.slug}`}
              eyebrow={p.format}
              badge={p.youtubeId ? "Watch" : "Soon"}
            />
          ))}
        </Row>

        {library.length > 0 && (
          <Row title="Books, Comics & Specials">
            {library.map((s) => (
              <Poster
                key={s.id}
                href={`/series/${s.slug}`}
                title={s.title}
                seed={s.slug}
                eyebrow={CATEGORY_LABEL[s.category]}
                imageSrc={posterSrc(s, driveOn)}
              />
            ))}
          </Row>
        )}

        <section aria-labelledby="study-tools" className="px-4 py-8 md:px-12">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h2 id="study-tools" className="text-lg font-bold uppercase tracking-wide md:text-xl">
                Go deeper in the Word
              </h2>
              <p className="text-sm text-muted">The Bible Secrets study engine — KJV, Strong&apos;s, Easton&apos;s & more.</p>
            </div>
            <Link href="/study" className="shrink-0 text-sm text-gold hover:text-gold-strong">
              Open study
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-5">
            {STUDY_TOOLS.map((t, i) => (
              <li key={t.tool} className={i === 0 ? "col-span-2 md:col-span-1" : ""}>
                <Link
                  href={`/study?tool=${t.tool}`}
                  className="group flex h-full flex-col gap-2 rounded-xl border border-line bg-card p-4 transition hover:border-gold/60 hover:bg-elev"
                >
                  <Icon name={t.icon} className="size-6 text-gold" />
                  <span className="font-display text-sm font-bold">{t.title}</span>
                  <span className="text-xs leading-relaxed text-muted">{t.blurb}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
