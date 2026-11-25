"use client";
import type { TitleSummary } from "@/lib/content/title";
import { VolumeCard } from "./VolumeCard";

/** Ranked card: a huge outlined numeral sits partly behind the poster. */
export function Top10Card({ title, rank }: { title: TitleSummary; rank: number }) {
  return (
    <div data-card className="group relative flex items-end pl-[52px] sm:pl-[78px]">
      <span
        aria-hidden="true"
        className="numeral-outline pointer-events-none absolute bottom-[-0.12em] left-0 select-none font-display text-[150px] leading-none sm:text-[220px]"
      >
        {rank}
      </span>
      <div className="relative w-[34vw] max-w-[170px] sm:w-[160px]">
        <span className="sr-only">Number {rank}: </span>
        <VolumeCard title={title} fluid badge={rank <= 3 ? `Top ${rank}` : undefined} />
      </div>
    </div>
  );
}
