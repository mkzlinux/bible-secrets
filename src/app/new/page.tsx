import type { Metadata } from "next";
import { NewAndPopular } from "@/components/browse/NewAndPopular";
import { PageBackdrop } from "@/components/media/PageBackdrop";

export const metadata: Metadata = { title: "New & Popular" };

export default function NewPage() {
  return (
    <div>
      <PageBackdrop page="home" eyebrow="Fresh from our WhatsApp studies" title="New & Popular" />
      <NewAndPopular />
    </div>
  );
}
