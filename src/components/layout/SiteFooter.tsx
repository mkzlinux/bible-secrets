import Link from "next/link";
import { SITE } from "@/content/site";

const COLUMNS = [
  {
    title: "Watch & read",
    links: [
      { href: "/", label: "Browse" },
      { href: "/series", label: "Collections" },
      { href: "/new", label: "New & Popular" },
      { href: "/my-list", label: "My List" },
      { href: "/secrets-plus", label: "Secrets+" },
    ],
  },
  {
    title: "Study",
    links: [
      { href: "/study?tool=passage", label: "Cross references" },
      { href: "/study?tool=strongs", label: "Strong's concordance" },
      { href: "/study?tool=dictionary", label: "Bible dictionary" },
      { href: "/study?tool=els", label: "Bible codes (ELS)" },
      { href: "/study?tool=anagram", label: "Anagrams" },
    ],
  },
  {
    title: "More",
    links: [
      { href: "/games", label: "Bible games" },
      { href: "/me", label: "Profile" },
      { href: "/login", label: "Sign in" },
    ],
  },
] as const;

/** Dark, simple footer: socials (only those configured in content/site.ts), link columns, disclaimer. */
export function SiteFooter() {
  const socials = SITE.socials.filter((s) => s.url);
  return (
    <footer className="relative z-10 mt-16 border-t border-white/10 bg-bg/95 px-4 pb-10 pt-12 lg:px-12">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.3fr_repeat(3,1fr)]">
        <div>
          <p className="font-display text-3xl tracking-[0.12em]">
            Bible <span className="text-brand">Secrets</span>
          </p>
          <p className="mt-2 max-w-xs text-sm text-ink-muted">{SITE.tagline}</p>
          {socials.length > 0 && (
            <ul className="mt-5 flex gap-2">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="grid size-11 place-items-center rounded-full border border-white/15 text-xs font-bold hover:border-white/60"
                  >
                    {s.short}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">{col.title}</h2>
            <ul className="mt-3 space-y-1">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-block py-1.5 text-sm text-ink-muted transition hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="mx-auto mt-10 max-w-6xl border-t border-white/10 pt-6 text-xs leading-relaxed text-white/45">
        © {new Date().getFullYear()} {SITE.name}. Scripture quotations from the King James Version (public domain). Study data:
        OpenBible.info cross references (CC BY), Open Scriptures Strong&apos;s (CC BY-SA), Easton&apos;s Bible Dictionary.
        Artwork is illustrative.
      </p>
    </footer>
  );
}
