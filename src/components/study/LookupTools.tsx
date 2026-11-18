"use client";
import { useEffect } from "react";
import { EmptyNote, ErrorNote, SearchBar, VerseCard } from "./ui";
import { useStudyApi } from "./useStudyApi";

/* ---------- Word search ---------- */

interface SearchData {
  total: number;
  verses: Array<{ reference: string; text: string }>;
}

function highlight(text: string, term: string) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(\\b${escaped}\\b)`, "gi"));
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="rounded bg-gold/25 px-0.5 text-gold-strong">
        {p}
      </mark>
    ) : (
      p
    ),
  );
}

export function SearchTool({ initial }: { initial?: string }) {
  const { data, error, loading, run } = useStudyApi<SearchData>("search");
  useEffect(() => {
    if (initial) run({ q: initial });
  }, [initial, run]);
  const term = initial ?? "";
  return (
    <ToolLayout>
      <SearchBar
        label="Search the KJV"
        placeholder="word or phrase, e.g. Melchizedek"
        defaultValue={initial}
        loading={loading}
        onSubmit={(q) => run({ q })}
        examples={["Melchizedek", "sons of God", "mystery", "Enoch"]}
      />
      <ErrorNote message={error} />
      {data && (
        <>
          <p className="text-sm text-muted">
            {data.total} verse{data.total === 1 ? "" : "s"}
            {data.total > data.verses.length ? ` · showing first ${data.verses.length}` : ""}
          </p>
          {data.verses.length === 0 && <EmptyNote>No verses found.</EmptyNote>}
          <div className="grid gap-3 md:grid-cols-2">
            {data.verses.map((v) => (
              <VerseCard key={v.reference} reference={v.reference} text="">
                <p className="-mt-5 leading-relaxed text-ink/90">{highlight(v.text, term)}</p>
              </VerseCard>
            ))}
          </div>
        </>
      )}
    </ToolLayout>
  );
}

/* ---------- Strong's ---------- */

interface StrongsEntry {
  id: string;
  lemma: string;
  xlit: string;
  pron: string;
  deriv: string;
  def: string;
  kjv: string;
}

export function StrongsTool({ initial }: { initial?: string }) {
  const { data, error, loading, run } = useStudyApi<StrongsEntry[]>("strongs");
  useEffect(() => {
    run({ q: initial || "H4442" });
  }, [initial, run]);
  return (
    <ToolLayout>
      <SearchBar
        label="Strong's number or English word"
        placeholder="H430, G26, or a word like “light”"
        defaultValue={initial}
        loading={loading}
        onSubmit={(q) => run({ q })}
        examples={["H4442", "G3198", "H430", "G26", "mystery"]}
      />
      <ErrorNote message={error} />
      {data && data.length === 0 && <EmptyNote>No entries found.</EmptyNote>}
      <div className="grid gap-3 md:grid-cols-2">
        {data?.map((e) => (
          <article key={e.id} className="rounded-xl border border-line bg-card p-5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="rounded bg-royal/30 px-2 py-0.5 text-xs font-bold text-royal-soft">{e.id}</span>
              <span className="text-xs text-muted">{e.id.startsWith("H") ? "Hebrew" : "Greek"}</span>
            </div>
            <p className="mt-3 text-3xl leading-none" lang={e.id.startsWith("H") ? "he" : "el"} dir="auto">
              {e.lemma}
            </p>
            <p className="mt-2 text-sm">
              <span className="font-semibold text-gold-strong">{e.xlit}</span>
              {e.pron && <span className="text-muted"> · {e.pron}</span>}
            </p>
            <dl className="mt-3 space-y-2 text-sm leading-relaxed">
              {e.def && <Def term="Definition">{e.def}</Def>}
              {e.kjv && <Def term="KJV renders">{e.kjv}</Def>}
              {e.deriv && <Def term="Derivation">{e.deriv}</Def>}
            </dl>
          </article>
        ))}
      </div>
    </ToolLayout>
  );
}

function Def({ term, children }: { term: string; children: string }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">{term}</dt>
      <dd className="text-ink/90">{children}</dd>
    </div>
  );
}

/* ---------- Dictionary ---------- */

interface DictionaryEntry {
  name: string;
  text: string;
}

export function DictionaryTool({ initial }: { initial?: string }) {
  const { data, error, loading, run } = useStudyApi<DictionaryEntry[]>("dictionary");
  useEffect(() => {
    run({ q: initial || "Melchizedek" });
  }, [initial, run]);
  return (
    <ToolLayout>
      <SearchBar
        label="Easton's Bible Dictionary"
        placeholder="person, place or idea"
        defaultValue={initial}
        loading={loading}
        onSubmit={(q) => run({ q })}
        examples={["Melchizedek", "Nephilim", "Enoch", "Urim", "Ark"]}
      />
      <ErrorNote message={error} />
      {data && data.length === 0 && <EmptyNote>No entries found.</EmptyNote>}
      <div className="space-y-3">
        {data?.map((e, i) => (
          <details key={e.name} open={i === 0} className="group rounded-xl border border-line bg-card p-5 open:border-gold/40">
            <summary className="cursor-pointer list-none font-display text-lg font-bold text-gold-strong marker:hidden">
              {e.name}
            </summary>
            <div className="mt-3 space-y-3 whitespace-pre-line text-[15px] leading-relaxed text-ink/90">{e.text}</div>
          </details>
        ))}
      </div>
    </ToolLayout>
  );
}

function ToolLayout({ children }: { children: React.ReactNode }) {
  return <div className="space-y-5">{children}</div>;
}
