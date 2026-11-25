import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";
import aiManifest from "@/content/art-manifest.json";
import generatedManifest from "@/content/backdrops.json";

/**
 * Artwork for series, Secrets+ productions and pages. Priority per slot:
 *   1. Your own files (no code change needed):
 *        public/backdrops/<id>.(webp|jpg|png)   wide backdrop
 *        public/posters/<id>.(webp|jpg|png)     2:3 poster
 *      where <id> is the series slug, `productions-<slug>` or `pages-<name>`.
 *   2. AI art from scripts/generate-art.mjs (src/content/art-manifest.json)
 *   3. Generated art from scripts/build-backdrops.mjs (src/content/backdrops.json)
 */

export interface ArtSet {
  poster?: string;
  backdrop?: string;
  /** Accent tint for glows and progress bars (hex). */
  color?: string;
}

type Group = "series" | "productions" | "pages";
type Manifest = Record<Group, Record<string, ArtSet>>;

const AI = aiManifest as Manifest;
const GENERATED = generatedManifest as Manifest;
const PUBLIC = path.join(process.cwd(), "public");
const EXTENSIONS = ["webp", "jpg", "jpeg", "png"];

export type PageArtKey = "home" | "library" | "study" | "games" | "secrets-plus" | "login";

const customCache = new Map<string, string | undefined>();

function customFile(folder: "backdrops" | "posters", id: string): string | undefined {
  const cacheKey = `${folder}/${id}`;
  if (!customCache.has(cacheKey)) {
    const ext = EXTENSIONS.find((e) => existsSync(path.join(PUBLIC, folder, `${id}.${e}`)));
    customCache.set(cacheKey, ext ? `/${folder}/${id}.${ext}` : undefined);
  }
  return customCache.get(cacheKey);
}

function resolve(group: Group, key: string): ArtSet {
  const id = group === "series" ? key : `${group}-${key}`;
  const ai = AI[group]?.[key] ?? {};
  const gen = GENERATED[group]?.[key] ?? {};
  return {
    poster: customFile("posters", id) ?? ai.poster ?? gen.poster,
    backdrop: customFile("backdrops", id) ?? ai.backdrop ?? gen.backdrop,
    color: gen.color,
  };
}

export function seriesArt(slug: string): ArtSet {
  return resolve("series", slug);
}

export function productionArt(slug: string): ArtSet {
  return resolve("productions", slug);
}

export function pageArt(page: PageArtKey): string | undefined {
  return resolve("pages", page).backdrop;
}
