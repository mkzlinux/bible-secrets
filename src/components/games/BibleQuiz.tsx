"use client";
import { useState } from "react";
import { QUIZ, type QuizQuestion } from "@/content/quiz";
import { shuffle, useBestScore } from "./useBestScore";

const ROUND_SIZE = 10;

type Phase = { kind: "intro" } | { kind: "playing"; round: QuizQuestion[]; i: number; score: number; picked: number | null } | { kind: "done"; score: number };

export function BibleQuiz() {
  const [phase, setPhase] = useState<Phase>({ kind: "intro" });
  const [best, recordBest] = useBestScore("quiz");

  const start = () => setPhase({ kind: "playing", round: shuffle(QUIZ).slice(0, ROUND_SIZE), i: 0, score: 0, picked: null });

  if (phase.kind === "intro") {
    return (
      <GameCard>
        <h2 className="font-display text-2xl font-bold">Bible Secrets Quiz</h2>
        <p className="mt-2 text-muted">{ROUND_SIZE} questions on the mysteries of Scripture. Best: {best}/{ROUND_SIZE}</p>
        <PrimaryButton onClick={start}>Start quiz</PrimaryButton>
      </GameCard>
    );
  }

  if (phase.kind === "done") {
    return (
      <GameCard>
        <p className="text-xs uppercase tracking-[0.3em] text-gold">Round complete</p>
        <p className="mt-3 font-display text-6xl font-bold text-gold-strong">
          {phase.score}
          <span className="text-2xl text-muted">/{ROUND_SIZE}</span>
        </p>
        <p className="mt-2 text-muted">{phase.score === ROUND_SIZE ? "Perfect! A true Berean." : phase.score >= 7 ? "Well studied!" : "Keep searching the Scriptures."}</p>
        <p className="mt-1 text-sm text-muted">Best: {Math.max(best, phase.score)}/{ROUND_SIZE}</p>
        <PrimaryButton onClick={start}>Play again</PrimaryButton>
      </GameCard>
    );
  }

  const q = phase.round[phase.i];
  const answered = phase.picked !== null;

  function pick(idx: number) {
    if (phase.kind !== "playing" || answered) return;
    setPhase({ ...phase, picked: idx, score: phase.score + (idx === q.answer ? 1 : 0) });
  }

  function next() {
    if (phase.kind !== "playing") return;
    if (phase.i + 1 >= phase.round.length) {
      recordBest(phase.score);
      setPhase({ kind: "done", score: phase.score });
    } else {
      setPhase({ ...phase, i: phase.i + 1, picked: null });
    }
  }

  return (
    <GameCard align="left">
      <div className="flex items-center justify-between text-xs text-muted">
        <span>
          Question {phase.i + 1} of {phase.round.length}
        </span>
        <span>Score {phase.score}</span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded bg-line">
        <div className="h-full bg-gold transition-all" style={{ width: `${((phase.i + (answered ? 1 : 0)) / phase.round.length) * 100}%` }} />
      </div>
      <h2 className="mt-5 text-lg font-semibold leading-snug md:text-xl">{q.question}</h2>
      <ul className="mt-4 grid gap-2">
        {q.options.map((opt, idx) => {
          const state = !answered ? "idle" : idx === q.answer ? "right" : idx === phase.picked ? "wrong" : "dim";
          return (
            <li key={opt}>
              <button
                type="button"
                onClick={() => pick(idx)}
                disabled={answered}
                className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                  state === "idle"
                    ? "border-line bg-bg hover:border-gold/60"
                    : state === "right"
                      ? "border-emerald-400 bg-emerald-400/15"
                      : state === "wrong"
                        ? "border-danger bg-danger/15"
                        : "border-line bg-bg opacity-50"
                }`}
              >
                {opt}
              </button>
            </li>
          );
        })}
      </ul>
      {answered && (
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-sm text-muted">
            {phase.picked === q.answer ? "Correct — " : "Answer: "}
            <span className="text-gold">{q.reference}</span>
          </p>
          <button type="button" onClick={next} className="rounded-full bg-gold px-5 py-2 text-sm font-bold text-black hover:bg-gold-strong">
            {phase.i + 1 >= phase.round.length ? "Finish" : "Next"}
          </button>
        </div>
      )}
    </GameCard>
  );
}

export function GameCard({ children, align = "center" }: { children: React.ReactNode; align?: "center" | "left" }) {
  return (
    <div className={`mx-auto max-w-xl rounded-2xl border border-line bg-card p-6 md:p-8 ${align === "center" ? "text-center" : ""}`}>
      {children}
    </div>
  );
}

export function PrimaryButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-6 rounded-full bg-gold px-8 py-3 text-sm font-bold uppercase tracking-wider text-black transition hover:bg-gold-strong active:scale-95"
    >
      {children}
    </button>
  );
}
