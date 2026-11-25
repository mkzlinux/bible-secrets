import type { IconName } from "@/components/ui/Icon";

export interface NavLink {
  href: string;
  label: string;
  icon: IconName;
}

/** Desktop top navigation (lg and up). */
export const NAV_LINKS: readonly NavLink[] = [
  { href: "/", label: "Browse", icon: "home" },
  { href: "/series", label: "Collections", icon: "series" },
  { href: "/new", label: "New & Popular", icon: "sparkle" },
  { href: "/my-list", label: "My List", icon: "list" },
  { href: "/study", label: "Bible Study", icon: "study" },
  { href: "/secrets-plus", label: "Secrets+", icon: "play" },
  { href: "/games", label: "Games", icon: "games" },
];

/** Phone bottom tab bar (below lg). Secrets+, Games and New & Popular live under Browse and Profile. */
export const TAB_LINKS: readonly NavLink[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/series", label: "Browse", icon: "series" },
  { href: "/study", label: "Study", icon: "study" },
  { href: "/my-list", label: "My List", icon: "list" },
  { href: "/me", label: "Profile", icon: "user" },
];

export function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
