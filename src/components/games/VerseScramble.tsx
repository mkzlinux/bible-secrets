"use client";
import { useState } from "react";
import { SCRAMBLE_REFERENCES } from "@/content/quiz";
import { GameCard, PrimaryButton } from "./BibleQuiz";
import { shuffle, useBestScore } from "./useBestScore";

interface Tile {
  id: number;
  word: string;
}

type Phase =
  | { kind: "intro" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "playing"; reference: string; answer: string[]; pool: Tile[]; placed: Tile[]; mistakes: number }
  | { kind: "solved"; reference: string; text: string; mistakes: number };

const MAX_WORDS = 18;

/** Tap the words of a famous verse back into order. */
export function VerseScramble() {
  const [phase, setPhase] = useState<Phase>({ kind: "intro" });
  const [streak, setStreak] = useState(0);
  const [best, recordBest] = useBestScore("scramble-streak");

  async function deal() {
    setPhase({ kind: "loading" });
    const reference = shuffle(SCRAMBLE_REFERENCES)[0];
    try {
      const res = await fetch(`/api/study/passage?ref=${encodeURIComponent(reference)}`);
      const body = (await res.json()) as { success: boolean; data: { verses: Array<{ text: string }> } | null };
      const text = body.data?.verses.map((v) => v.text).join(" ") ?? "";
      const answer = text.split(/\s+/).filter(Boolean).slice(0, MAX_WORDS);
      if (!body.success || answer.length < 3) throw new Error("bad verse");
      const tiles = answer.map((word, id) => ({ id, word }));
      setPhase({ kind: "playing", reference, answer, pool: shuffle(tiles), placed: [], mistakes: 0 });
    } catch {
      setPhase({ kind: "error", message: "Couldn't load a verse. Check your connection and try again." });
    }
  }

  function place(tile: Tile) {
    if (phase.kind !== "playing") return;
    const expected = phase.answer[phase.placed.length];
    if (tile.word !== expected) {
      setPhase({ ...phase, mistakes: phase.mistakes + 1 });
      return;
    }
    const placed = [...phase.placed, tile];
    const pool = phase.pool.filter((t) => t.id !== tile.id);
    if (placed.length === phase.answer.length) {
      const nextStreak = phase.mistakes === 0 ? streak + 1 : 0;
      setStreak(nextStreak);
      recordBest(nextStreak);
      setPhase({ kind: "solved", reference: phase.reference, text: phase.answer.join(" "), mistakes: phase.mistakes });
    } else {
      setPhase({ ...phase, placed, pool });
    }
  }

  if (phase.kind === "intro" || phase.kind === "error") {
    return (
      <GameCard>
        <h2 className="font-display text-2xl font-bold">Verse Scramble</h2>
        <p className="mt-2 text-muted">Tap the words in the right order to rebuild a well-known verse. Flawless solves build a streak.</p>
        <p className="mt-1 text-sm text-muted">Best streak: {best}</p>
        {phase.kind === "error" && <p role="alert" className="mt-3 text-sm text-danger">{phase.message}</p>}
        <PrimaryButton onClick={deal}>Deal a verse</PrimaryButton>
      </GameCard>
    );
  }

  if (phase.kind === "loading") {
    return (
      <GameCard>
        <p className="text-muted" aria-live="polite">Opening the scroll…</p>
      </GameCard>
    );
  }

  if (phase.kind === "solved") {
    return (
      <GameCard>
        <p className="text-xs uppercase tracking-[0.3em] text-gold">{phase.reference}</p>
        <p className="mt-4 font-display text-lg leading-relaxed">“{phase.text}”</p>
        <p className="mt-4 text-sm text-muted">
          {phase.mistakes === 0 ? `Flawless! Streak: ${streak}` : `${phase.mistakes} mis-tap${phase.mistakes === 1 ? "" : "s"} — streak reset.`} · Best {best}
        </p>
        <PrimaryButton onClick={deal}>Next verse</PrimaryButton>
      </GameCard>
    );
  }

  return (
    <GameCard align="left">
      <div className="flex items-center justify-between text-xs text-muted">
        <span className="font-semibold uppercase tracking-wider text-gold">{phase.reference}</span>
        <span>
          Mis-taps {phase.mistakes} · Streak {streak}
        </span>
      </div>
      <p className="mt-4 min-h-24 rounded-xl border border-dashed border-line bg-bg p-4 leading-relaxed" aria-live="polite">
        {phase.placed.length === 0 ? <span className="text-muted">Tap the first word…</span> : phase.placed.map((t) => t.word).join(" ")}
      </p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {phase.pool.map((t) => (
          <li key={t.id}>
            <button
              type="button"
              onClick={() => place(t)}
              className="rounded-lg border border-line bg-elev px-3 py-2 text-[15px] transition hover:border-gold active:scale-95"
            >
              {t.word}
            </button>
          </li>
        ))}
      </ul>
    </GameCard>
  );
}
