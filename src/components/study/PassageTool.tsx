"use client";
import { useEffect, useState } from "react";
import { EmptyNote, ErrorNote, SearchBar, VerseCard } from "./ui";
import { useStudyApi } from "./useStudyApi";

interface Verse {
  book: number;
  chapter: number;
  verse: number;
  text: string;
}
interface PassageData {
  reference: string;
  verses: Verse[];
}
interface XrefData {
  reference: string;
  refs: Array<{ reference: string; text: string }>;
}

const BOOK_FROM_REFERENCE = /^(.*)\s\d+(?::\d+(?:-\d+)?)?$/;

/** Read a passage; tap any verse to open its cross references. */
export function PassageTool({ initial }: { initial?: string }) {
  const passage = useStudyApi<PassageData>("passage");
  const xrefs = useStudyApi<XrefData>("xrefs");
  const [selected, setSelected] = useState<number | null>(null);
  const { run } = passage;

  useEffect(() => {
    run({ ref: initial || "John 1:1-14" });
  }, [initial, run]);

  const bookName = passage.data?.reference.match(BOOK_FROM_REFERENCE)?.[1] ?? "";

  function openXrefs(v: Verse) {
    setSelected(v.verse);
    xrefs.run({ ref: `${bookName} ${v.chapter}:${v.verse}` });
  }

  return (
    <div className="space-y-5">
      <SearchBar
        label="Passage"
        placeholder="e.g. Genesis 14:18-20"
        defaultValue={initial}
        loading={passage.loading}
        onSubmit={(ref) => {
          setSelected(null);
          passage.run({ ref });
        }}
        examples={["Genesis 14:18-20", "Psalm 110", "Hebrews 7:1-3", "Genesis 6:1-4"]}
      />
      <ErrorNote message={passage.error} />
      {passage.data && (
        <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
          <section aria-label={passage.data.reference} className="rounded-2xl border border-line bg-card p-5">
            <h2 className="font-display text-xl font-bold text-gold-strong">{passage.data.reference}</h2>
            <p className="mb-3 text-xs text-muted">King James Version · tap a verse for cross references</p>
            <div className="space-y-1 text-[1.0625rem] leading-relaxed">
              {passage.data.verses.map((v) => (
                <button
                  key={v.verse}
                  type="button"
                  onClick={() => openXrefs(v)}
                  className={`block w-full rounded-lg px-2 py-1 text-left transition hover:bg-white/5 ${
                    selected === v.verse ? "bg-gold/10 ring-1 ring-gold/40" : ""
                  }`}
                >
                  <sup className="mr-1 font-bold text-gold">{v.verse}</sup>
                  {v.text}
                </button>
              ))}
            </div>
          </section>
          <aside aria-label="Cross references" className="space-y-3 lg:sticky lg:top-24 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
            <h3 className="text-sm font-bold uppercase tracking-wider">Cross references</h3>
            {selected === null && <EmptyNote>Tap a verse to see the scriptures connected to it.</EmptyNote>}
            <ErrorNote message={xrefs.error} />
            {selected !== null && xrefs.loading && <EmptyNote>Finding connections…</EmptyNote>}
            {selected !== null && !xrefs.loading && xrefs.data && (
              <>
                <p className="text-xs text-muted">
                  {xrefs.data.refs.length} connections for <span className="text-gold">{xrefs.data.reference}</span>
                </p>
                {xrefs.data.refs.length === 0 && <EmptyNote>No cross references recorded for this verse.</EmptyNote>}
                {xrefs.data.refs.map((r) => (
                  <VerseCard key={r.reference} reference={r.reference} text={r.text}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(null);
                        passage.run({ ref: r.reference });
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="mt-2 text-xs font-semibold text-gold hover:text-gold-strong"
                    >
                      Open passage →
                    </button>
                  </VerseCard>
                ))}
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
