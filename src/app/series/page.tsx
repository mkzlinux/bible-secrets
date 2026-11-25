import type { Metadata } from "next";
import { PageBackdrop } from "@/components/media/PageBackdrop";
import { CollectionsGrid } from "@/components/series/CollectionsGrid";

export const metadata: Metadata = { title: "Collections" };

export default function CollectionsPage() {
  return (
    <div>
      <PageBackdrop page="library" eyebrow="Bible Secrets" title="Collections">
        Every Bible Secrets teaching, compiled from our WhatsApp study sessions. New sessions appear here as soon as they
        are added.
      </PageBackdrop>
      <div className="pt-4">
        <CollectionsGrid />
      </div>
    </div>
  );
}
