import manifest from "@/content/art-manifest.json";

/** Generated key art (scripts/generate-art.mjs). Every lookup may be empty — callers fall back to gradient art. */

export interface ArtSet {
  poster?: string;
  backdrop?: string;
}

interface ArtManifest {
  series: Record<string, ArtSet>;
  productions: Record<string, ArtSet>;
  pages: Record<string, ArtSet>;
}

const ART = manifest as ArtManifest;

export type PageArtKey = "home" | "library" | "study" | "games" | "secrets-plus" | "login";

export function seriesArt(slug: string): ArtSet {
  return ART.series[slug] ?? {};
}

export function productionArt(slug: string): ArtSet {
  return ART.productions[slug] ?? {};
}

export function pageArt(page: PageArtKey): string | undefined {
  return ART.pages[page]?.backdrop;
}
