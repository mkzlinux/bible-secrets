import type { Metadata } from "next";
import { GamesHub } from "@/components/games/GamesHub";
import { PageBackdrop } from "@/components/media/PageBackdrop";

export const metadata: Metadata = { title: "Games", description: "Bible quizzes and word games from Bible Secrets." };

export default function GamesPage() {
  return (
    <div>
      <PageBackdrop page="games" eyebrow="Play & learn" title="Bible Games">
        Test what you&apos;ve learned and hide the Word in your heart.
      </PageBackdrop>
      <div className="mx-auto max-w-5xl px-4 pt-4 md:px-12">
        <GamesHub />
      </div>
    </div>
  );
}
