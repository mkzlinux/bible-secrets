import Link from "next/link";
import type { ReactNode } from "react";

interface RowProps {
  title: string;
  subtitle?: string;
  seeAllHref?: string;
  children: ReactNode;
}

/** A titled, horizontally swipeable shelf — the core browsing unit of the site. */
export function Row({ title, subtitle, seeAllHref, children }: RowProps) {
  const id = `row-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section aria-labelledby={id} className="py-4 md:py-6">
      <div className="mb-3 flex items-end justify-between gap-4 px-4 md:px-12">
        <div>
          <h2 id={id} className="text-lg font-bold uppercase tracking-wide md:text-xl">
            {title}
          </h2>
          {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
        </div>
        {seeAllHref && (
          <Link href={seeAllHref} className="shrink-0 text-sm text-gold hover:text-gold-strong">
            See all
          </Link>
        )}
      </div>
      <div className="row-scroll pb-2">{children}</div>
    </section>
  );
}
