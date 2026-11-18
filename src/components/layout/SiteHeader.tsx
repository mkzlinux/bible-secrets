"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "./Logo";
import { isActive, NAV_LINKS } from "./nav";

export interface Account {
  email: string;
  name: string | null;
}

const SCROLL_SOLID_AT = 24;

export function SiteHeader({ account }: { account: Account | null }) {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > SCROLL_SOLID_AT);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  const initial = (account?.name ?? account?.email ?? "?").trim().charAt(0).toUpperCase();

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 pt-[env(safe-area-inset-top)] ${
        solid ? "bg-bg/95 backdrop-blur border-b border-line" : "bg-gradient-to-b from-black/80 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-14 items-center gap-6 px-4 md:h-16 md:px-12">
        <Link href="/" aria-label="Bible Secrets home" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-6 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={`uppercase tracking-wider transition-colors hover:text-gold-strong ${
                    isActive(pathname, l.href) ? "text-ink font-semibold" : "text-ink/70"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <Link href="/study?tool=search" aria-label="Search the Bible" className="grid size-10 place-items-center rounded-full hover:bg-white/10">
            <Icon name="search" />
          </Link>
          {account ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-label="Account menu"
                className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-gold to-royal font-semibold text-black"
              >
                {initial}
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl border border-line bg-elev p-3 shadow-2xl">
                  <p className="truncate px-2 pb-2 text-sm text-muted">{account.email}</p>
                  <form action="/auth/signout" method="post">
                    <button type="submit" className="w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-white/5">
                      Sign out
                    </button>
                  </form>
                </div>
              )}
            </div>
          ) : (
            <Link
              href={`/login?next=${encodeURIComponent(pathname)}`}
              className="rounded-full bg-gold px-4 py-1.5 text-sm font-semibold text-black hover:bg-gold-strong"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
