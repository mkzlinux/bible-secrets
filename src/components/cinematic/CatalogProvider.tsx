"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { TitleSummary } from "@/lib/content/title";

interface CatalogValue {
  titles: TitleSummary[];
  signedIn: boolean;
  bySlug: (slug: string) => TitleSummary | undefined;
}

interface SheetValue {
  openSlug: string | null;
  open: (slug: string) => void;
  close: () => void;
}

const CatalogContext = createContext<CatalogValue | null>(null);
const SheetContext = createContext<SheetValue | null>(null);

export function CatalogProvider({
  titles,
  signedIn,
  children,
}: {
  titles: TitleSummary[];
  signedIn: boolean;
  children: ReactNode;
}) {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const catalog = useMemo<CatalogValue>(() => {
    const map = new Map(titles.map((t) => [t.slug, t]));
    return { titles, signedIn, bySlug: (slug) => map.get(slug) };
  }, [titles, signedIn]);
  const open = useCallback((slug: string) => setOpenSlug(slug), []);
  const close = useCallback(() => setOpenSlug(null), []);
  const sheet = useMemo(() => ({ openSlug, open, close }), [openSlug, open, close]);
  return (
    <CatalogContext.Provider value={catalog}>
      <SheetContext.Provider value={sheet}>{children}</SheetContext.Provider>
    </CatalogContext.Provider>
  );
}

export function useCatalog(): CatalogValue {
  const v = useContext(CatalogContext);
  if (!v) throw new Error("useCatalog must be used inside CatalogProvider");
  return v;
}

export function useSheet(): SheetValue {
  const v = useContext(SheetContext);
  if (!v) throw new Error("useSheet must be used inside CatalogProvider");
  return v;
}
