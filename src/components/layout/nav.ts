export interface NavLink {
  href: string;
  label: string;
  icon: "home" | "series" | "study" | "play" | "games";
}

export const NAV_LINKS: readonly NavLink[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/series", label: "Series", icon: "series" },
  { href: "/study", label: "Bible Study", icon: "study" },
  { href: "/secrets-plus", label: "Secrets+", icon: "play" },
  { href: "/games", label: "Games", icon: "games" },
];

export function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
