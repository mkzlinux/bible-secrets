import type { Metadata } from "next";
import { PageBackdrop } from "@/components/media/PageBackdrop";
import { Poster } from "@/components/media/Poster";
import { getCatalog } from "@/lib/content/catalog";
import { CATEGORY_LABEL, partsLabel, posterSrc } from "@/lib/content/labels";
import type { SeriesCategory } from "@/lib/content/types";
import { driveConfigured } from "@/lib/drive/client";

export const metadata: Metadata = { title: "All Series" };
export const revalidate = 600;

const ORDER: SeriesCategory[] = ["teaching", "special", "book", "comic"];
const HEADINGS: Record<SeriesCategory, string> = {
  teaching: "Teaching Series",
  special: "Special Releases",
  book: "Books",
  comic: "Comics",
};

export default async function SeriesIndexPage() {
  const { series } = await getCatalog();
  const driveOn = driveConfigured();
  const groups = ORDER.map((c) => ({ category: c, items: series.filter((s) => s.category === c) })).filter(
    (g) => g.items.length,
  );

  return (
    <div>
      <PageBackdrop page="library" eyebrow="Bible Secrets" title="The Library">
        Every Bible Secrets teaching, compiled from our WhatsApp study sessions. New sessions appear here as soon as they
        are added.
      </PageBackdrop>
      <div className="px-4 md:px-12">
      {groups.map((g) => (
        <section key={g.category} className="mt-10" aria-labelledby={`cat-${g.category}`}>
          <h2 id={`cat-${g.category}`} className="mb-4 text-lg font-bold uppercase tracking-wide">
            {HEADINGS[g.category]}
          </h2>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-3 md:grid-cols-[repeat(auto-fill,minmax(180px,1fr))] md:gap-5">
            {g.items.map((s) => (
              <li key={s.id} className="[&>a]:!w-full [&>a]:!min-w-0 [&>a]:!max-w-none">
                <Poster
                  href={`/series/${s.slug}`}
                  title={s.title}
                  seed={s.slug}
                  eyebrow={`${CATEGORY_LABEL[s.category]} · ${partsLabel(s.items.length)}`}
                  imageSrc={posterSrc(s, driveOn)}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
      </div>
    </div>
  );
}
