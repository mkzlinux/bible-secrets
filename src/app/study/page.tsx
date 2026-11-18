import type { Metadata } from "next";
import { Suspense } from "react";
import { StudyApp } from "@/components/study/StudyApp";

export const metadata: Metadata = {
  title: "Bible Study",
  description:
    "Cross references, Strong's Hebrew & Greek, Easton's dictionary, Bible codes (ELS) and anagrams — all in the KJV.",
};

export default function StudyPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-24 md:px-12 md:pt-28">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">The study engine</p>
      <h1 className="mt-2 font-display text-3xl font-bold md:text-5xl">Search the Scriptures</h1>
      <p className="mb-8 mt-2 max-w-2xl text-muted">
        “It is the glory of God to conceal a thing: but the honour of kings is to search out a matter.” — Proverbs 25:2
      </p>
      <Suspense>
        <StudyApp />
      </Suspense>
      <p className="mt-12 text-xs text-muted">
        Text: King James Version (public domain). Strong&apos;s data: Open Scriptures (CC BY-SA). Dictionary: Easton&apos;s
        Bible Dictionary (1897). Cross references: OpenBible.info (CC BY).
      </p>
    </div>
  );
}
