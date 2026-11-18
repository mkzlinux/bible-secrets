"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { isActive, NAV_LINKS } from "./nav";

/** Thumb-reachable bottom navigation on phones (hidden from md up, where the header nav shows). */
export function MobileTabBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/read/")) return null;
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="grid h-[var(--tabbar-h)] grid-cols-5">
        {NAV_LINKS.map((l) => {
          const active = isActive(pathname, l.href);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-1 text-[11px] ${
                  active ? "text-gold-strong" : "text-muted"
                }`}
              >
                <Icon name={l.icon} className="size-[22px]" filled={active && l.icon === "play"} />
                {l.label === "Bible Study" ? "Study" : l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
