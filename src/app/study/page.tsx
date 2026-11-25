import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBackdrop } from "@/components/media/PageBackdrop";
import { StudyApp } from "@/components/study/StudyApp";

export const metadata: Metadata = {
  title: "Bible Study",
  description:
    "Cross references, Strong's Hebrew & Greek, Easton's dictionary, Bible codes (ELS) and anagrams — all in the KJV.",
};

export default function StudyPage() {
  return (
    <div>
      <PageBackdrop page="study" eyebrow="The study engine" title="Search the Scriptures">
        <em>“It is the glory of God to conceal a thing: but the honour of kings is to search out a matter.”</em> —
        Proverbs 25:2
      </PageBackdrop>
      <div className="mx-auto max-w-6xl px-4 pt-4 md:px-12">
      <Suspense>
        <StudyApp />
      </Suspense>
      <p className="mt-12 text-xs text-muted">
        Text: King James Version (public domain). Strong&apos;s data: Open Scriptures (CC BY-SA). Dictionary: Easton&apos;s
        Bible Dictionary (1897). Cross references: OpenBible.info (CC BY).
      </p>
      </div>
    </div>
  );
}
