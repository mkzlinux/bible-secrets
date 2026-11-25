"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { isActive, NAV_LINKS } from "./nav";
import { SearchPill } from "./SearchPill";

export interface Account {
  email: string;
  name: string | null;
}

const SOLID_AFTER_PX = 40;

/** Sticky nav: transparent over the hero, blurred glass once the page scrolls. */
export function SiteHeader({ account }: { account: Account | null }) {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > SOLID_AFTER_PX);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  if (pathname.startsWith("/read/")) return null;
  const initial = (account?.name ?? account?.email ?? "?").trim().charAt(0).toUpperCase();

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] transition-[background-color,border-color] duration-300 ${
        solid ? "border-b border-white/10 bg-bg/70 backdrop-blur-xl" : "border-b border-transparent bg-gradient-to-b from-black/70 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-[var(--nav-h)] items-center gap-6 px-4 lg:px-12">
        <Link href="/" aria-label="Bible Secrets home" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-5 text-[13px]">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(pathname, l.href) ? "page" : undefined}
                  className={`transition-colors hover:text-white ${isActive(pathname, l.href) ? "font-semibold text-white" : "text-white/70"}`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <SearchPill />
          {account ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-label="Account menu"
                className="grid size-10 place-items-center rounded-lg bg-gradient-to-br from-brand to-accent font-bold text-black"
              >
                {initial}
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl border border-white/10 bg-surface/95 p-2 shadow-2xl backdrop-blur-xl">
                  <p className="truncate px-3 pb-2 pt-1 text-sm text-ink-muted">{account.email}</p>
                  <Link href="/my-list" className="block rounded-lg px-3 py-2.5 text-sm hover:bg-white/5">
                    My List
                  </Link>
                  <Link href="/me" className="block rounded-lg px-3 py-2.5 text-sm hover:bg-white/5">
                    Profile
                  </Link>
                  <form action="/auth/signout" method="post">
                    <button type="submit" className="w-full rounded-lg px-3 py-2.5 text-left text-sm hover:bg-white/5">
                      Sign out
                    </button>
                  </form>
                </div>
              )}
            </div>
          ) : (
            <Link
              href={`/login?next=${encodeURIComponent(pathname)}`}
              className="inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-bold text-black transition hover:bg-brand-strong"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
