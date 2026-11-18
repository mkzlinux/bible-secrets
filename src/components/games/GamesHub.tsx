"use client";
import { useState } from "react";
import { BibleQuiz } from "./BibleQuiz";
import { VerseScramble } from "./VerseScramble";

const GAMES = [
  { id: "quiz", title: "Bible Quiz", blurb: "10 questions · mysteries of Scripture" },
  { id: "scramble", title: "Verse Scramble", blurb: "Rebuild famous verses word by word" },
] as const;

type GameId = (typeof GAMES)[number]["id"];

export function GamesHub() {
  const [game, setGame] = useState<GameId>("quiz");
  return (
    <div>
      <div role="tablist" aria-label="Games" className="mb-6 grid grid-cols-2 gap-3 md:max-w-xl">
        {GAMES.map((g) => (
          <button
            key={g.id}
            role="tab"
            type="button"
            aria-selected={game === g.id}
            onClick={() => setGame(g.id)}
            className={`rounded-xl border p-4 text-left transition ${
              game === g.id ? "border-gold bg-gold/10" : "border-line bg-card hover:border-gold/50"
            }`}
          >
            <span className="block font-display font-bold">{g.title}</span>
            <span className="mt-1 block text-xs text-muted">{g.blurb}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel">{game === "quiz" ? <BibleQuiz /> : <VerseScramble />}</div>
    </div>
  );
}
