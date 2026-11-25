import type { Metadata } from "next";
import Link from "next/link";
import { artFor } from "@/components/media/art";
import { Hero } from "@/components/media/Hero";
import { PRODUCTIONS } from "@/content/secrets-plus";
import { pageArt, productionArt } from "@/lib/content/art";

export const metadata: Metadata = {
  title: "Secrets+",
  description: "AI-animated Bible movies, series and cartoons from Bible Secrets.",
};

const YOUTUBE_ID = /^[\w-]{11}$/;

export default function SecretsPlusPage() {
  const [lead] = PRODUCTIONS;
  return (
    <>
      <Hero
        seed="secrets-plus"
        eyebrow="Secrets+ · Coming soon"
        title="Scripture, animated"
        meta={["Secrets+", "AI-animated films", "Series", "Kids cartoons"]}
        description="The teachings you love, brought to the screen. Animated series, feature films, motion comics and cartoons for children — produced by Bible Secrets."
        primary={{ href: `#${lead.slug}`, label: "See the line-up" }}
        backdrop={pageArt("secrets-plus") ?? productionArt(lead.slug).backdrop}
        compact
      />
      <section aria-label="Productions" className="grid gap-5 px-4 pb-10 md:grid-cols-2 md:px-12 xl:grid-cols-3">
        {PRODUCTIONS.map((p) => {
          const art = artFor(`plus-${p.slug}`);
          const playable = Boolean(p.youtubeId && YOUTUBE_ID.test(p.youtubeId));
          const still = productionArt(p.slug).backdrop;
          return (
            <article
              id={p.slug}
              key={p.slug}
              className="group scroll-mt-24 overflow-hidden rounded-2xl border border-line bg-card transition hover:border-gold/50"
            >
              <div className="relative aspect-video overflow-hidden" style={{ background: art.background }}>
                {still && !playable && (
                  // eslint-disable-next-line @next/next/no-img-element -- static generated art
                  <img
                    src={still}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105"
                  />
                )}
                {playable ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${p.youtubeId}`}
                    title={p.title}
                    allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    loading="lazy"
                    className="absolute inset-0 size-full"
                  />
                ) : (
                  <div className="absolute inset-0 grid place-items-center">
                    <span className="rounded-full border border-white/20 bg-black/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] backdrop-blur">
                      In production
                    </span>
                  </div>
                )}
              </div>
              <div className="p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: art.accent }}>
                  {p.format} · {p.audience}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold">{p.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.logline}</p>
                {p.basedOn && (
                  <Link
                    href={`/series/${p.basedOn}`}
                    className="mt-3 inline-block text-sm font-semibold text-gold hover:text-gold-strong"
                  >
                    Read the teaching series →
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </>
  );
}
