import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PdfReader } from "@/components/reader/PdfReader";
import { ReadingProgress } from "@/components/reader/ReadingProgress";
import { Icon } from "@/components/ui/Icon";
import { canRead, FREE_ITEMS_PER_SERIES } from "@/lib/content/access";
import { findItem } from "@/lib/content/catalog";
import { renderDocumentHtml } from "@/lib/content/document";
import type { ContentItem, Series } from "@/lib/content/types";
import { driveConfigured } from "@/lib/drive/client";
import { getCurrentUser } from "@/lib/supabase/server";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await findItem((await params).id);
  return found ? { title: `${found.item.title} — ${found.series.title}` } : {};
}

export default async function ReadPage({ params }: Props) {
  const { id } = await params;
  const [found, user] = await Promise.all([findItem(id), getCurrentUser()]);
  if (!found) notFound();
  const { series, item } = found;
  const signedIn = Boolean(user);
  const unlocked = canRead(item, signedIn);
  const canDownload = unlocked && item.kind === "pdf" && driveConfigured();

  return (
    <>
      <div className="sticky top-0 z-40 border-b border-white/10 bg-bg/80 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-4xl items-center gap-3 px-3">
          <Link
            href={`/series/${series.slug}`}
            aria-label={`Back to ${series.title}`}
            className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/10"
          >
            <Icon name="chevron-left" className="size-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] uppercase tracking-[0.2em] text-ink-muted">
              {series.title} · Part {item.index + 1}/{series.items.length}
            </p>
            <p className="truncate text-sm font-semibold">{item.title}</p>
          </div>
          {canDownload && (
            <a
              href={`/api/content/${item.id}?download=1`}
              aria-label="Download PDF"
              className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/10"
            >
              <Icon name="download" className="size-5" />
            </a>
          )}
        </div>
        {unlocked && <ReadingProgress itemId={item.id} seriesSlug={series.slug} targetId="reader-body" />}
      </div>

      <article className="mx-auto max-w-3xl px-4 pb-12 pt-6">
        <header className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-tint">
            Part {item.index + 1} of {series.items.length}
            {item.seasonTitle ? ` · ${item.seasonTitle}` : ""}
          </p>
          <h1 className="mt-2 text-balance font-display text-4xl leading-[0.95] tracking-wide md:text-6xl">{item.title}</h1>
        </header>
        <div id="reader-body">
          <ReaderBody series={series} item={item} signedIn={signedIn} />
        </div>
        <SeriesNav series={series} item={item} />
      </article>
    </>
  );
}

async function ReaderBody({ series, item, signedIn }: { series: Series; item: ContentItem; signedIn: boolean }) {
  if (!canRead(item, signedIn)) return <LockedPanel series={series} item={item} />;
  if (!driveConfigured()) {
    return (
      <Notice>
        This teaching lives in Google Drive. Reading switches on as soon as the Drive connection is configured for the
        site.
      </Notice>
    );
  }
  if (item.kind === "pdf") return <PdfReader src={`/api/content/${item.id}`} title={item.title} />;
  const html = await renderDocumentHtml(item).catch(() => null);
  if (html === null) return <Notice>We couldn&apos;t open this teaching right now. Please try again shortly.</Notice>;
  // Sanitized server-side from the owner's Drive document (see lib/content/document.ts).
  return <div className="prose-reader" dangerouslySetInnerHTML={{ __html: html }} />;
}

function LockedPanel({ series, item }: { series: Series; item: ContentItem }) {
  return (
    <div className="rounded-2xl border border-gold/30 bg-gradient-to-br from-royal/20 via-card to-card p-6 text-center md:p-10">
      <Icon name="lock" className="mx-auto size-10 text-gold" />
      <h2 className="mt-4 font-display text-xl font-bold">Sign in to keep reading</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">
        The first {FREE_ITEMS_PER_SERIES} parts of every series are free. Create a free account to unlock all{" "}
        {series.items.length} parts of {series.title} and the full Bible Secrets library.
      </p>
      <Link
        href={`/login?next=${encodeURIComponent(`/read/${item.id}`)}`}
        className="mt-6 inline-block rounded-full bg-gold px-7 py-3 text-sm font-bold uppercase tracking-wider text-black hover:bg-gold-strong"
      >
        Sign in or create account
      </Link>
    </div>
  );
}

function SeriesNav({ series, item }: { series: Series; item: ContentItem }) {
  const prev = series.items[item.index - 1];
  const next = series.items[item.index + 1];
  return (
    <nav aria-label="Series navigation" className="mt-10 grid grid-cols-2 gap-3 border-t border-line pt-6">
      {prev ? (
        <Link href={`/read/${prev.id}`} className="rounded-xl border border-line bg-card p-3 text-sm hover:border-gold/50">
          <span className="block text-xs text-muted">Previous</span>
          <span className="line-clamp-2 font-semibold">{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link href={`/read/${next.id}`} className="rounded-xl border border-line bg-card p-3 text-right text-sm hover:border-gold/50">
          <span className="block text-xs text-muted">Next</span>
          <span className="line-clamp-2 font-semibold">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}

function Notice({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-line bg-card p-5 text-sm text-muted">{children}</p>;
}
