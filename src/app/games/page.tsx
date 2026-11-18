import type { Metadata } from "next";
import { GamesHub } from "@/components/games/GamesHub";

export const metadata: Metadata = { title: "Games", description: "Bible quizzes and word games from Bible Secrets." };

export default function GamesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-24 md:px-12 md:pt-28">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">Play &amp; learn</p>
      <h1 className="mt-2 mb-8 font-display text-3xl font-bold md:text-5xl">Bible Games</h1>
      <GamesHub />
    </div>
  );
}
