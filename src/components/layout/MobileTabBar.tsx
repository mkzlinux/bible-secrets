"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { isActive, TAB_LINKS } from "./nav";

/** Thumb-reachable bottom tab bar on phones and tablets (the top nav takes over from lg). */
export function MobileTabBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/read/")) return null;
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-bg/80 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
    >
      <ul className="mx-auto grid h-[var(--tabbar-h)] max-w-xl grid-cols-5">
        {TAB_LINKS.map((l) => {
          const active = isActive(pathname, l.href);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-full min-h-11 flex-col items-center justify-center gap-1 text-[11px] font-medium transition ${
                  active ? "text-white" : "text-white/55"
                }`}
              >
                <Icon name={l.icon} className="size-[22px]" filled={active && l.icon === "home"} />
                {l.label}
                <span className={`h-0.5 w-5 rounded-full ${active ? "bg-tint" : "bg-transparent"}`} aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
