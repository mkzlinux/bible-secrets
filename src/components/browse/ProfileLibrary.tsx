"use client";
import Link from "next/link";
import { useCatalog } from "@/components/cinematic/CatalogProvider";
import { Icon, type IconName } from "@/components/ui/Icon";
import { continueReading, useLibrary } from "@/lib/library/store";

const LINKS: ReadonlyArray<{ href: string; label: string; icon: IconName }> = [
  { href: "/my-list", label: "My List", icon: "list" },
  { href: "/new", label: "New & Popular", icon: "sparkle" },
  { href: "/secrets-plus", label: "Secrets+", icon: "play" },
  { href: "/games", label: "Bible Games", icon: "games" },
  { href: "/study", label: "Bible Study", icon: "study" },
];

/** Reading activity and shortcuts for the Profile tab. */
export function ProfileLibrary() {
  const { bySlug } = useCatalog();
  const lib = useLibrary();
  const reading = continueReading(lib)
    .map((e) => ({ e, t: bySlug(e.seriesSlug) }))
    .filter((x) => x.t)
    .slice(0, 5);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className="rounded-3xl border border-white/10 bg-surface/70 p-5 backdrop-blur">
        <h2 className="font-display text-2xl tracking-wide">Continue reading</h2>
        {reading.length === 0 ? (
          <p className="mt-2 text-sm text-ink-muted">Start any series and your progress will appear here.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {reading.map(({ e, t }) => {
              const item = t?.items.find((i) => i.id === e.itemId);
              return (
                <li key={e.itemId}>
                  <Link href={`/read/${e.itemId}`} className="block rounded-xl p-2 transition hover:bg-white/5">
                    <span className="block text-xs uppercase tracking-wider text-ink-muted">{t?.title}</span>
                    <span className="block truncate font-semibold">{item?.title ?? "Continue"}</span>
                    <span className="mt-2 block h-1 overflow-hidden rounded-full bg-white/15">
                      <span className="block h-full bg-tint" style={{ width: `${e.pct}%` }} />
                    </span>
                    <span className="mt-1 block text-xs text-ink-muted">{e.pct}% complete</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <nav aria-label="Library" className="rounded-3xl border border-white/10 bg-surface/70 p-3 backdrop-blur">
        <ul>
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="flex min-h-14 items-center gap-3 rounded-xl px-3 transition hover:bg-white/5">
                <Icon name={l.icon} className="size-5 text-tint" />
                <span className="font-semibold">{l.label}</span>
                {l.href === "/my-list" && <span className="ml-auto text-sm text-ink-muted">{lib.myList.length}</span>}
                <Icon name="chevron-right" className={`size-4 text-ink-muted ${l.href === "/my-list" ? "" : "ml-auto"}`} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
