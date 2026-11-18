"use client";
import { useState, type FormEvent } from "react";
import { EmptyNote, ErrorNote, SearchBar, Spinner } from "./ui";
import { useStudyApi } from "./useStudyApi";

/* ---------- ELS / Bible codes ---------- */

interface ElsMatch {
  skip: number;
  positions: number[];
  verses: Array<{ reference: string; text: string }>;
  matrix: Array<{ start: number; text: string }>;
}
interface ElsData {
  term: string;
  letterCount: number;
  matches: ElsMatch[];
}

const SCOPES = [
  { value: "torah", label: "Torah (Genesis–Deuteronomy)" },
  { value: "book:0", label: "Genesis" },
  { value: "ot", label: "Old Testament" },
  { value: "nt", label: "New Testament" },
  { value: "all", label: "Whole Bible" },
];

export function ElsTool() {
  const { data, error, loading, run } = useStudyApi<ElsData>("els");
  const [open, setOpen] = useState<number | null>(0);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setOpen(0);
    run({
      term: String(f.get("term") ?? ""),
      scope: String(f.get("scope") ?? "torah"),
      min: String(f.get("min") ?? "2"),
      max: String(f.get("max") ?? "100"),
    });
  }

  return (
    <div className="space-y-5">
      <Explainer>
        An <strong>Equidistant Letter Sequence</strong> reads every <em>n</em>th letter of the text with spaces removed.
        Enter a word, choose where to look and how far apart the letters may be. Results show the code matrix — the
        word reads straight down the highlighted column. A devotional exploration tool, not doctrine.
      </Explainer>
      <form onSubmit={submit} className="grid gap-3 rounded-2xl border border-line bg-card p-4 md:grid-cols-[2fr_2fr_1fr_1fr_auto] md:items-end">
        <Field label="Hidden word">
          <input name="term" required defaultValue="TORAH" maxLength={20} className={INPUT} autoCapitalize="characters" />
        </Field>
        <Field label="Search in">
          <select name="scope" defaultValue="torah" className={INPUT}>
            {SCOPES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Min skip">
          <input name="min" type="number" inputMode="numeric" min={1} defaultValue={2} className={INPUT} />
        </Field>
        <Field label="Max skip">
          <input name="max" type="number" inputMode="numeric" min={1} max={5000} defaultValue={60} className={INPUT} />
        </Field>
        <button type="submit" disabled={loading} className="flex h-[50px] items-center justify-center rounded-xl bg-gold px-6 font-bold text-black hover:bg-gold-strong disabled:opacity-60">
          {loading ? <Spinner /> : "Search"}
        </button>
      </form>
      <ErrorNote message={error} />
      {data && (
        <>
          <p className="text-sm text-muted">
            <span className="font-semibold text-gold-strong">{data.matches.length}</span> occurrence
            {data.matches.length === 1 ? "" : "s"} of <strong>{data.term}</strong> in {data.letterCount.toLocaleString()} letters
            {data.matches.length === 100 ? " (first 100 shown)" : ""}
          </p>
          {data.matches.length === 0 && <EmptyNote>No sequences found. Try widening the skip range or the scope.</EmptyNote>}
          <ul className="space-y-3">
            {data.matches.map((m, i) => (
              <li key={`${m.skip}-${m.positions[0]}`} className="rounded-xl border border-line bg-card">
                <button
                  type="button"
                  onClick={() => setOpen(open === i ? null : i)}
                  aria-expanded={open === i}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left"
                >
                  <span>
                    <span className="font-semibold text-gold-strong">Skip {m.skip > 0 ? `+${m.skip}` : m.skip}</span>
                    <span className="ml-2 text-sm text-muted">{m.verses.map((v) => v.reference).join(" → ")}</span>
                  </span>
                  <span className="text-xs text-muted">{open === i ? "Hide" : "Matrix"}</span>
                </button>
                {open === i && <ElsDetail match={m} />}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function ElsDetail({ match }: { match: ElsMatch }) {
  const hits = new Set(match.positions);
  return (
    <div className="space-y-4 border-t border-line p-4">
      <div className="overflow-x-auto">
        <table className="mx-auto border-collapse font-mono text-[13px] md:text-sm" aria-label="Code matrix">
          <tbody>
            {match.matrix.map((row) => (
              <tr key={row.start}>
                {[...row.text].map((ch, c) => {
                  const hit = hits.has(row.start + c);
                  return (
                    <td
                      key={c}
                      className={`size-6 text-center md:size-7 ${hit ? "rounded bg-gold font-bold text-black" : "text-ink/50"}`}
                    >
                      {ch}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {match.verses.map((v) => (
        <p key={v.reference} className="text-sm leading-relaxed">
          <span className="font-bold text-gold">{v.reference}</span> <span className="text-ink/80">{v.text}</span>
        </p>
      ))}
    </div>
  );
}

/* ---------- Anagrams ---------- */

interface AnagramData {
  exact: string[];
  within: string[];
}

export function AnagramTool() {
  const { data, error, loading, run } = useStudyApi<AnagramData>("anagram");
  const [input, setInput] = useState("");
  return (
    <div className="space-y-5">
      <Explainer>
        Rearrange the letters of a name or word to find other words from the King James vocabulary — perfect anagrams
        first, then shorter words hidden inside the letters.
      </Explainer>
      <SearchBar
        label="Name, word or short phrase"
        placeholder="e.g. Melchizedek"
        loading={loading}
        onSubmit={(q) => {
          setInput(q);
          run({ q });
        }}
        examples={["Lucifer", "Elohim", "Salem", "Noah", "Bethel"]}
      />
      <ErrorNote message={error} />
      {data && (
        <div className="grid gap-4 md:grid-cols-[1fr_2fr]">
          <section className="rounded-2xl border border-gold/40 bg-card p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted">Perfect anagrams of “{input}”</h3>
            {data.exact.length === 0 ? (
              <p className="mt-2 text-sm text-muted">None in the KJV vocabulary.</p>
            ) : (
              <ul className="mt-3 flex flex-wrap gap-2">
                {data.exact.map((w) => (
                  <li key={w} className="rounded-lg bg-gold px-3 py-1.5 font-display font-bold text-black">
                    {w}
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="rounded-2xl border border-line bg-card p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
              Words hidden in the letters ({data.within.length})
            </h3>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {data.within.map((w) => (
                <li key={w} className="rounded-md border border-line px-2 py-1 text-sm">
                  {w}
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}

const INPUT =
  "w-full rounded-xl border border-line bg-bg px-3 py-3 text-base uppercase outline-none focus:border-gold [&>option]:normal-case";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted">{label}</span>
      {children}
    </label>
  );
}

function Explainer({ children }: { children: React.ReactNode }) {
  return <p className="max-w-3xl text-sm leading-relaxed text-muted">{children}</p>;
}
