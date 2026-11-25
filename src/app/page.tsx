import Link from "next/link";
import { HomeBrowse, type ProductionCard } from "@/components/home/HomeBrowse";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PRODUCTIONS } from "@/content/secrets-plus";
import { productionArt } from "@/lib/content/art";

export const revalidate = 600;

const YOUTUBE_ID = /^[\w-]{11}$/;

const STUDY_TOOLS: ReadonlyArray<{ tool: string; title: string; blurb: string; icon: IconName }> = [
  { tool: "passage", title: "Cross References", blurb: "Any verse, with its web of connected scriptures.", icon: "book" },
  { tool: "strongs", title: "Strong's", blurb: "The Hebrew & Greek behind every word.", icon: "search" },
  { tool: "dictionary", title: "Dictionary", blurb: "Easton's — people, places & ideas.", icon: "study" },
  { tool: "els", title: "Bible Codes", blurb: "Equidistant letter skips in the text.", icon: "sparkle" },
  { tool: "anagram", title: "Anagrams", blurb: "Words hidden in names and phrases.", icon: "sparkle" },
];

export default function HomePage() {
  const productions: ProductionCard[] = PRODUCTIONS.map((p) => {
    const art = productionArt(p.slug);
    return {
      slug: p.slug,
      title: p.title,
      format: p.format,
      image: art.backdrop ?? null,
      color: art.color ?? null,
      playable: Boolean(p.youtubeId && YOUTUBE_ID.test(p.youtubeId)),
    };
  });

  return (
    <>
      <HomeBrowse productions={productions} />

      <section aria-labelledby="study-tools" className="relative px-4 py-8 lg:px-12">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 id="study-tools" className="font-display text-[1.75rem] leading-none tracking-wide lg:text-[2.1rem]">
              Go Deeper in the Word
            </h2>
            <p className="mt-1 font-serif text-lg italic text-ink-muted">
              “It is the glory of God to conceal a thing: but the honour of kings is to search out a matter.” — Proverbs 25:2
            </p>
          </div>
          <Link href="/study" className="shrink-0 text-sm font-semibold text-brand hover:text-brand-strong">
            Open study
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {STUDY_TOOLS.map((t, i) => (
            <li key={t.tool} className={i === 0 ? "col-span-2 md:col-span-1" : ""}>
              <Link
                href={`/study?tool=${t.tool}`}
                className="flex h-full min-h-28 flex-col gap-2 rounded-2xl border border-white/10 bg-surface/70 p-4 backdrop-blur transition hover:border-tint/60 hover:bg-surface"
              >
                <Icon name={t.icon} className="size-6 text-tint" />
                <span className="font-display text-xl leading-none tracking-wide">{t.title}</span>
                <span className="text-xs leading-relaxed text-ink-muted">{t.blurb}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
