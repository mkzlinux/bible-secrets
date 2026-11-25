"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { artFor } from "@/components/media/art";
import { Icon } from "@/components/ui/Icon";
import { canRead, FREE_ITEMS_PER_SERIES } from "@/lib/content/access";
import type { TitleSummary } from "@/lib/content/title";
import { library, resumePoint, useLibrary } from "@/lib/library/store";
import { useCatalog, useSheet } from "./CatalogProvider";

const DISMISS_PX = 120;
const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/** "More Info": bottom sheet on phones (drag to dismiss), centred panel on desktop. */
export function DetailSheet() {
  const { openSlug, close, open } = useSheet();
  const { bySlug, titles, signedIn } = useCatalog();
  const title = openSlug ? bySlug(openSlug) : undefined;
  const panel = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);
  const [dragY, setDragY] = useState(0);
  const dragStart = useRef<number | null>(null);

  useEffect(() => {
    if (!title) return;
    restoreFocus.current = document.activeElement as HTMLElement | null;
    const scrollY = window.scrollY;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      window.scrollTo({ top: scrollY });
      restoreFocus.current?.focus?.();
    };
  }, [title]);

  useEffect(() => {
    panel.current?.scrollTo({ top: 0 });
    setDragY(0);
  }, [openSlug]);

  if (!title) return null;

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") return close();
    if (e.key !== "Tab" || !panel.current) return;
    const nodes = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function onDragStart(e: PointerEvent) {
    if (e.pointerType === "mouse") return;
    dragStart.current = e.clientY;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function onDragMove(e: PointerEvent) {
    if (dragStart.current === null) return;
    setDragY(Math.max(0, e.clientY - dragStart.current));
  }
  function onDragEnd() {
    if (dragStart.current === null) return;
    dragStart.current = null;
    if (dragY > DISMISS_PX) close();
    else setDragY(0);
  }

  const similar = titles.filter((t) => t.slug !== title.slug && t.category === title.category).slice(0, 6);
  const more = similar.length >= 3 ? similar : titles.filter((t) => t.slug !== title.slug).slice(0, 6);

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center md:items-center md:p-6" onKeyDown={onKeyDown}>
      <button type="button" aria-label="Close" tabIndex={-1} onClick={close} className="absolute inset-0 animate-fade bg-black/70 backdrop-blur-sm" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        className="relative max-h-[92svh] w-full animate-sheet overflow-y-auto overscroll-contain rounded-t-3xl border border-white/10 bg-surface pb-[env(safe-area-inset-bottom)] shadow-2xl md:max-h-[88vh] md:max-w-3xl md:rounded-3xl"
        style={{ transform: dragY ? `translateY(${dragY}px)` : undefined, transition: dragStart.current === null ? "transform 250ms var(--ease-out)" : "none" }}
      >
        <SheetBody title={title} signedIn={signedIn} onDragStart={onDragStart} onDragMove={onDragMove} onDragEnd={onDragEnd} />
        {more.length > 0 && (
          <section aria-labelledby="sheet-more" className="px-5 pb-8 md:px-8">
            <h3 id="sheet-more" className="font-display text-2xl tracking-wide">More like this</h3>
            <ul className="mt-3 grid grid-cols-3 gap-2.5 md:gap-3">
              {more.map((t) => (
                <li key={t.slug}>
                  <button
                    type="button"
                    onClick={() => open(t.slug)}
                    className="relative block aspect-[2/3] w-full overflow-hidden rounded-xl ring-1 ring-white/10 transition hover:ring-white/60"
                    style={{ background: artFor(t.slug).background }}
                  >
                    {t.poster && (
                      // eslint-disable-next-line @next/next/no-img-element -- static artwork
                      <img src={t.poster} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                    )}
                    <span className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent" />
                    <span className="absolute inset-x-0 bottom-0 p-2 text-left font-display text-base leading-none tracking-wide md:text-lg">
                      {t.title}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

interface BodyProps {
  title: TitleSummary;
  signedIn: boolean;
  onDragStart: (e: PointerEvent) => void;
  onDragMove: (e: PointerEvent) => void;
  onDragEnd: () => void;
}

function SheetBody({ title, signedIn, onDragStart, onDragMove, onDragEnd }: BodyProps) {
  const { close } = useSheet();
  const lib = useLibrary();
  const [copied, setCopied] = useState(false);
  const resume = resumePoint(lib, title.slug, title.items);
  const resumeItem = title.items.find((i) => i.id === resume?.itemId);
  const inList = lib.myList.includes(title.slug);
  const canDownload = resumeItem?.kind === "pdf" && canRead(resumeItem, signedIn);
  const hero = title.backdrop ?? title.poster;

  async function share() {
    const url = `${window.location.origin}/series/${title.slug}`;
    try {
      if (navigator.share) await navigator.share({ title: title.title, text: title.description, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // user cancelled the share sheet
    }
  }

  return (
    <>
      <header
        className="relative aspect-[16/10] w-full touch-none overflow-hidden md:aspect-[16/8]"
        style={{ background: artFor(title.slug).background }}
        onPointerDown={onDragStart}
        onPointerMove={onDragMove}
        onPointerUp={onDragEnd}
        onPointerCancel={onDragEnd}
      >
        {hero && (
          // eslint-disable-next-line @next/next/no-img-element -- static artwork
          <img src={hero} alt="" className="absolute inset-0 size-full object-cover" />
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-surface via-surface/40 to-transparent" />
        <span className="absolute left-1/2 top-2.5 h-1.5 w-12 -translate-x-1/2 rounded-full bg-white/40 md:hidden" aria-hidden="true" />
        <button
          type="button"
          data-autofocus
          onClick={close}
          aria-label="Close details"
          className="absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-black/60 backdrop-blur hover:bg-black/80"
        >
          <Icon name="close" className="size-5" />
        </button>
        <div className="absolute inset-x-0 bottom-0 px-5 pb-4 md:px-8">
          <h2 id="sheet-title" className="font-display text-[clamp(2.4rem,9vw,4rem)] leading-[0.9] tracking-wide">
            {title.title}
          </h2>
        </div>
      </header>

      <div className="space-y-5 px-5 pb-6 pt-2 md:px-8">
        <ul className="flex flex-wrap gap-2" aria-label="Tags">
          {title.tags.map((t) => (
            <li key={t} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white/85">
              {t}
            </li>
          ))}
        </ul>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/80">
          <span className="font-bold text-success">Free preview · {Math.min(FREE_ITEMS_PER_SERIES, title.items.length)} parts</span>
          <span>{title.items.length} parts</span>
          {title.seasons.length > 1 && <span>{title.seasons.length} seasons</span>}
          <span>{title.year}</span>
          <span className="rounded border border-white/40 px-1.5 text-[11px] leading-5">{title.categoryLabel}</span>
        </p>
        <p className="leading-relaxed text-white/85">{title.description}</p>

        <div className="flex flex-wrap gap-2.5">
          {resume && (
            <Link
              href={`/read/${resume.itemId}`}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-white px-6 font-bold text-black transition hover:bg-brand-strong sm:flex-none"
            >
              <Icon name="play" filled className="size-5" />
              {resume.pct > 0 ? `Resume part ${(resumeItem?.index ?? 0) + 1}` : "Read Now"}
            </Link>
          )}
          {canDownload && (
            <a
              href={`/api/content/${resumeItem.id}?download=1`}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white/15 px-5 font-semibold backdrop-blur transition hover:bg-white/25"
            >
              <Icon name="download" className="size-5" />
              Download
            </a>
          )}
          <IconAction label={inList ? "Remove from My List" : "Add to My List"} pressed={inList} onClick={() => library.toggle(title.slug)}>
            <Icon name={inList ? "check" : "plus"} className="size-5" />
          </IconAction>
          <IconAction label={copied ? "Link copied" : "Share"} onClick={share}>
            <Icon name={copied ? "check" : "share"} className="size-5" />
          </IconAction>
        </div>

        <section aria-labelledby="sheet-parts">
          <div className="flex items-baseline justify-between">
            <h3 id="sheet-parts" className="font-display text-2xl tracking-wide">Parts</h3>
            <Link href={`/series/${title.slug}`} className="text-sm font-semibold text-brand hover:text-brand-strong" onClick={close}>
              All episodes →
            </Link>
          </div>
          <ul className="mt-3 flex flex-wrap gap-2">
            {title.items.map((item) => {
              const unlocked = canRead(item, signedIn);
              const href = unlocked ? `/read/${item.id}` : `/login?next=${encodeURIComponent(`/read/${item.id}`)}`;
              const pct = lib.progress[item.id]?.pct;
              return (
                <li key={item.id}>
                  <Link
                    href={href}
                    onClick={close}
                    title={item.title}
                    className={`inline-flex max-w-[16rem] items-center gap-2 rounded-full border px-3 py-2 text-sm transition hover:border-white/60 ${
                      item.id === resume?.itemId ? "border-tint bg-tint/15" : "border-white/15 bg-white/5"
                    }`}
                  >
                    <span className="font-mono text-xs text-white/60">{String(item.index + 1).padStart(2, "0")}</span>
                    <span className="truncate">{item.title}</span>
                    {!unlocked && <Icon name="lock" className="size-3.5 shrink-0 text-white/60" />}
                    {pct !== undefined && <span className="text-[11px] text-tint">{pct}%</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
          {!signedIn && title.items.length > FREE_ITEMS_PER_SERIES && (
            <p className="mt-3 text-sm text-ink-muted">
              <Link href="/login" onClick={close} className="font-semibold text-brand hover:text-brand-strong">
                Sign in
              </Link>{" "}
              to unlock all {title.items.length} parts.
            </p>
          )}
        </section>
      </div>
    </>
  );
}

function IconAction({ label, pressed, onClick, children }: { label: string; pressed?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      className="grid size-12 place-items-center rounded-full border-2 border-white/40 transition hover:border-white"
    >
      {children}
    </button>
  );
}
