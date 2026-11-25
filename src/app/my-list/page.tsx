import type { Metadata } from "next";
import { MyListGrid } from "@/components/browse/MyListGrid";
import { PageBackdrop } from "@/components/media/PageBackdrop";

export const metadata: Metadata = { title: "My List" };

export default function MyListPage() {
  return (
    <div>
      <PageBackdrop page="library" eyebrow="Saved on this device" title="My List" />
      <div className="pt-4">
        <MyListGrid />
      </div>
    </div>
  );
}
