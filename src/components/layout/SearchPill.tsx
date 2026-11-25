"use client";
import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useCatalog, useSheet } from "@/components/cinematic/CatalogProvider";
import { artFor } from "@/components/media/art";
import { Icon } from "@/components/ui/Icon";
import { searchTitles } from "@/lib/library/search";

/** Expanding search pill with instant results; opens the detail sheet for a hit. */
export function SearchPill() {
  const { titles } = useCatalog();
  const { open: openSheet } = useSheet();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();
  const hits = useMemo(() => searchTitles(titles, q), [titles, q]);

  const collapse = useCallback(() => {
    setOpen(false);
    setQ("");
    setCursor(0);
  }, []);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) collapse();
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open, collapse]);

  function choose(slug: string) {
    collapse();
    openSheet(slug);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") collapse();
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, Math.max(0, hits.length - 1)));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, 0));
    }
    if (e.key === "Enter" && hits[cursor]) choose(hits[cursor].title.slug);
  }

  return (
    <div ref={root} className="relative">
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Search"
          className="grid size-11 place-items-center rounded-full transition hover:bg-white/10"
        >
          <Icon name="search" className="size-[22px]" />
        </button>
      )}
      {open && (
        <div className="fixed inset-x-3 top-[calc(env(safe-area-inset-top)+0.75rem)] z-50 lg:static lg:w-[22rem]">
          <div className="flex h-11 items-center gap-2 rounded-full border border-white/20 bg-black/70 px-4 shadow-2xl backdrop-blur-xl">
            <Icon name="search" className="size-5 shrink-0 text-white/70" />
            <input
              ref={input}
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setCursor(0);
              }}
              onKeyDown={onKeyDown}
              placeholder="Titles, tags, teachings…"
              role="combobox"
              aria-expanded={hits.length > 0}
              aria-controls={listId}
              aria-activedescendant={hits[cursor] ? `${listId}-${cursor}` : undefined}
              aria-label="Search the library"
              enterKeyHint="search"
              className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-white/45"
            />
            <button type="button" onClick={collapse} aria-label="Close search" className="grid size-8 place-items-center rounded-full hover:bg-white/10">
              <Icon name="close" className="size-4" />
            </button>
          </div>
          {q.trim().length >= 2 && (
            <div className="mt-2 overflow-hidden rounded-2xl border border-white/10 bg-surface/95 shadow-2xl backdrop-blur-xl lg:absolute lg:right-0 lg:w-[26rem]">
              <ul id={listId} role="listbox" aria-label="Results">
                {hits.map((h, i) => (
                  <li key={h.title.slug} id={`${listId}-${i}`} role="option" aria-selected={i === cursor}>
                    <button
                      type="button"
                      onClick={() => choose(h.title.slug)}
                      onMouseEnter={() => setCursor(i)}
                      className={`flex w-full items-center gap-3 px-3 py-2.5 text-left ${i === cursor ? "bg-white/10" : ""}`}
                    >
                      <span className="relative h-14 w-10 shrink-0 overflow-hidden rounded-md" style={{ background: artFor(h.title.slug).background }}>
                        {h.title.poster && (
                          // eslint-disable-next-line @next/next/no-img-element -- static artwork
                          <img src={h.title.poster} alt="" className="absolute inset-0 size-full object-cover" />
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">{h.title.title}</span>
                        <span className="block truncate text-xs text-ink-muted">
                          {h.itemTitle ? `Part: ${h.itemTitle}` : h.title.tags.join(" · ")}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {hits.length === 0 && <p className="px-4 py-3 text-sm text-ink-muted">No titles match “{q}”.</p>}
              <Link
                href={`/study?tool=search&q=${encodeURIComponent(q.trim())}`}
                onClick={collapse}
                className="flex items-center gap-2 border-t border-white/10 px-4 py-3 text-sm text-brand hover:bg-white/5"
              >
                <Icon name="study" className="size-4" /> Search the Bible for “{q.trim()}”
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
