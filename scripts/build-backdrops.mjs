#!/usr/bin/env node
/**
 * Builds cinematic poster (2:3) + backdrop (16:9) artwork for every series, Secrets+
 * production and page, so the UI always has real imagery. Output: public/backdrops/generated/
 * and src/content/backdrops.json ({ group: { key: { poster?, backdrop, color } } }).
 *
 *   node scripts/build-backdrops.mjs               procedural art (offline, deterministic)
 *   node scripts/build-backdrops.mjs --from-drive  grade each series' first PDF page from Drive
 *                                                  (needs GOOGLE_SERVICE_ACCOUNT_* + GOOGLE_DRIVE_ROOT_FOLDER_ID)
 *
 * Higher-priority art always wins at runtime: public/backdrops/<slug>.webp (your own drop-in),
 * then AI art from scripts/generate-art.mjs, then this generated art.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { JOBS } from "./art-prompts.mjs";

const ROOT = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const OUT = path.join(ROOT, "public", "backdrops", "generated");
const MANIFEST = path.join(ROOT, "src", "content", "backdrops.json");
const FROM_DRIVE = process.argv.includes("--from-drive");

/* ---------- deterministic randomness ---------- */
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rng(seed) {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- art direction ---------- */
const PALETTES = {
  ember: ["#2b1207", "#b4682a", "#f3c77a"],
  storm: ["#0a1622", "#2a5d86", "#a9cdea"],
  royal: ["#160c28", "#5b2a86", "#d6b4ff"],
  night: ["#070b18", "#24346b", "#c7d2ff"],
  crimson: ["#22070c", "#8a1c2b", "#ffb3a7"],
  gold: ["#1a1207", "#7a5a1e", "#f0cd74"],
  teal: ["#05181c", "#11606b", "#8ee3e0"],
  dawn: ["#1c0f14", "#9a4a3a", "#ffd2a1"],
};

/** Symbol paths in a 100×100 box (stroked and lit). */
const SYMBOLS = {
  crown: "M20 70 L20 38 L35 52 L50 28 L65 52 L80 38 L80 70 Z M20 78 H80 M50 28 V18 M44 22 H56",
  ark: "M12 60 Q50 80 88 60 L82 72 Q50 88 18 72 Z M30 60 V44 H70 V60 M30 44 L50 32 L70 44 M10 84 Q25 78 40 84 T70 84 T100 84",
  book: "M50 30 Q35 22 14 26 V76 Q35 72 50 80 Q65 72 86 76 V26 Q65 22 50 30 Z M50 30 V80 M50 14 V4 M30 18 L24 10 M70 18 L76 10",
  moon: "M60 20 A30 30 0 1 0 80 64 A24 24 0 1 1 60 20 Z M24 24 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z",
  mask: "M18 30 Q50 14 82 30 Q84 62 50 84 Q16 62 18 30 Z M32 44 Q38 38 44 44 Q38 48 32 44 Z M56 44 Q62 38 68 44 Q62 48 56 44 Z M50 14 L46 34 L54 50 L47 66 L52 84",
  sword: "M50 6 L56 18 V66 H44 V18 Z M30 66 H70 M50 66 V86 M44 92 H56",
  oneness: "M16 50 a34 34 0 1 0 68 0 a34 34 0 1 0 -68 0 M30 50 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0 M47 50 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 M50 4 V16 M50 84 V96 M4 50 H16 M84 50 H96",
  arch: "M16 86 V42 Q50 6 84 42 V86 M28 86 V48 M42 86 V40 M58 86 V40 M72 86 V48 M10 86 H90",
  tent: "M14 80 L50 34 L86 80 Z M50 34 V80 M40 80 L50 62 L60 80 M66 14 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 Z",
  books: "M18 78 H82 V68 H18 Z M24 68 V56 H78 V68 M20 56 H72 V44 H20 Z M30 44 L36 22 L46 24 L40 44",
  seal: "M20 50 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0 M50 22 v6 M74 36 l-5 3 M74 64 l-5 -3 M50 78 v-6 M26 64 l5 -3 M26 36 l5 3 M42 50 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0",
  star: "M50 8 L58 42 L92 50 L58 58 L50 92 L42 58 L8 50 L42 42 Z",
  film: "M14 26 H86 V74 H14 Z M14 36 H86 M14 64 H86 M24 26 V36 M38 26 V36 M52 26 V36 M66 26 V36 M24 64 V74 M38 64 V74 M52 64 V74 M66 64 V74 M44 44 L60 50 L44 56 Z",
  scroll: "M24 22 H72 Q80 22 80 30 V78 H32 Q24 78 24 70 Z M24 22 Q16 22 16 30 Q16 38 24 38 M34 36 H70 M34 46 H70 M34 56 H62",
  dice: "M22 34 L50 20 L78 34 V66 L50 80 L22 66 Z M22 34 L50 48 L78 34 M50 48 V80 M47 32 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0",
};

const DIRECTION = {
  "the-return-of-melchizedek": ["gold", "crown"],
  "the-days-of-noah": ["storm", "ark"],
  "comic-book-issues": ["crimson", "book"],
  "meditation-series": ["night", "moon"],
  "unmasking-the-devil-series": ["crimson", "mask"],
  "word-of-god-series": ["ember", "sword"],
  "heis-series": ["royal", "oneness"],
  others: ["teal", "arch"],
  "abrahamic-series": ["dawn", "tent"],
  "books-by-tinotenda-gwiriri": ["gold", "books"],
  specials: ["royal", "seal"],
  "return-of-melchizedek": ["gold", "crown"],
  "days-of-noah": ["storm", "ark"],
  "church-witchcraft": ["crimson", "book"],
  "unmasking-the-devil": ["crimson", "mask"],
  "little-seekers": ["dawn", "star"],
  "the-word": ["ember", "scroll"],
  home: ["gold", "star"],
  library: ["teal", "arch"],
  study: ["ember", "scroll"],
  games: ["royal", "dice"],
  "secrets-plus": ["royal", "film"],
  login: ["night", "tent"],
};

function mountains(r, w, h, base, rough, color, opacity) {
  const pts = [];
  let y = base;
  for (let x = 0; x <= w; x += w / 24) {
    y = Math.min(h, Math.max(base - rough, y + (r() - 0.5) * rough * 0.9));
    pts.push(`${x.toFixed(0)},${y.toFixed(0)}`);
  }
  return `<polygon points="0,${h} ${pts.join(" ")} ${w},${h}" fill="${color}" opacity="${opacity}"/>`;
}

function proceduralSvg(key, kind) {
  const [paletteName, symbolName] = DIRECTION[key] ?? ["gold", "star"];
  const [dark, mid, light] = PALETTES[paletteName];
  const r = rng(`${key}:${kind}`);
  const poster = kind === "poster";
  const w = poster ? 720 : 1920;
  const h = 1080;
  const unit = poster ? w : h;
  const sx = poster ? w * 0.5 : w * (0.66 + r() * 0.12);
  const sy = poster ? h * 0.26 : h * (0.24 + r() * 0.1);

  const blobs = Array.from({ length: 5 }, (_, i) => {
    const cx = poster ? w * (0.2 + r() * 0.6) : w * (0.35 + r() * 0.6);
    const cy = h * (0.1 + r() * 0.6);
    const rad = unit * (0.22 + r() * 0.3);
    return `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${rad.toFixed(0)}" fill="${i % 2 ? mid : light}" opacity="${(0.18 + r() * 0.3).toFixed(2)}"/>`;
  }).join("");

  const len = Math.hypot(w, h) * 1.2;
  const rays = Array.from({ length: 9 }, () => {
    const a = (poster ? 60 : 95) + r() * 90;
    const spread = 1.5 + r() * 3.5;
    const p = (deg) => {
      const rad = (deg * Math.PI) / 180;
      return `${(sx + Math.cos(rad) * len).toFixed(0)},${(sy + Math.sin(rad) * len).toFixed(0)}`;
    };
    return `<polygon points="${sx.toFixed(0)},${sy.toFixed(0)} ${p(a - spread)} ${p(a + spread)}" fill="${light}" opacity="${(0.05 + r() * 0.08).toFixed(2)}"/>`;
  }).join("");

  const stars = Array.from({ length: poster ? 90 : 160 }, () => {
    const x = r() * w;
    const y = r() * h * 0.7;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(0.5 + r() * 1.6).toFixed(1)}" fill="#fff" opacity="${(0.15 + r() * 0.6).toFixed(2)}"/>`;
  }).join("");

  const size = unit * 0.62;
  const symX = sx - size / 2;
  const symY = sy - size / 2 + h * (poster ? 0.08 : 0.06);
  const stroke = ((100 / size) * (poster ? 5 : 6.5)).toFixed(2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${dark}"/><stop offset="1" stop-color="#050508"/></linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="${light}" stop-opacity="0.95"/><stop offset="0.25" stop-color="${light}" stop-opacity="0.35"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient>
    <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${(unit * 0.09).toFixed(0)}"/></filter>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${(unit * 0.012).toFixed(0)}"/></filter>
    <filter id="lit" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <g filter="url(#blur)">${blobs}</g>
  <g filter="url(#soft)">${rays}</g>
  <circle cx="${sx.toFixed(0)}" cy="${sy.toFixed(0)}" r="${(unit * 0.5).toFixed(0)}" fill="url(#glow)" opacity="0.55"/>
  ${stars}
  <g transform="translate(${symX.toFixed(0)} ${symY.toFixed(0)}) scale(${(size / 100).toFixed(3)})" filter="url(#lit)" opacity="0.72">
    <path d="${SYMBOLS[symbolName]}" fill="none" stroke="${light}" stroke-width="${stroke}" stroke-linejoin="round" stroke-linecap="round"/>
  </g>
  ${mountains(r, w, h, h * 0.78, h * 0.12, "#0b0a10", 0.85)}
  ${mountains(r, w, h, h * 0.88, h * 0.08, "#050508", 1)}
</svg>`;
}

/* ---------- optional: grade each series' first PDF page from Drive ---------- */
async function driveFirstPages() {
  const { GoogleAuth } = await import("google-auth-library");
  const auth = new GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/drive.readonly"],
  });
  const token = await auth.getAccessToken();
  const get = async (url) => {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error(`Drive ${res.status}`);
    return res;
  };
  const list = async (id) => {
    const q = encodeURIComponent(`'${id}' in parents and trashed=false`);
    const res = await get(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,mimeType,thumbnailLink)&pageSize=1000`);
    return (await res.json()).files;
  };
  const out = {};
  for (const folder of await list(process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID)) {
    if (folder.mimeType !== "application/vnd.google-apps.folder") continue;
    const slug = folder.name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const files = (await list(folder.id))
      .filter((f) => f.thumbnailLink)
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    if (files[0]) {
      const img = await get(files[0].thumbnailLink.replace(/=s\d+$/, "=s1600"));
      out[slug] = Buffer.from(await img.arrayBuffer());
    }
  }
  return out;
}

function gradeOverlay(w, h) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><linearGradient id="l" x1="0" x2="1"><stop offset="0" stop-color="#07070b" stop-opacity=".9"/><stop offset=".6" stop-color="#07070b" stop-opacity=".25"/><stop offset="1" stop-color="#07070b" stop-opacity=".1"/></linearGradient>
    <linearGradient id="b" x1="0" x2="0" y1="0" y2="1"><stop offset=".45" stop-color="#07070b" stop-opacity="0"/><stop offset="1" stop-color="#07070b" stop-opacity=".95"/></linearGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#l)"/><rect width="${w}" height="${h}" fill="url(#b)"/></svg>`);
}

async function graded(buffer, w, h) {
  return sharp(buffer)
    .resize(w, h, { fit: "cover", position: "attention" })
    .blur(6)
    .modulate({ brightness: 0.6, saturation: 0.85 })
    .composite([{ input: gradeOverlay(w, h) }])
    .webp({ quality: 74 })
    .toBuffer();
}

/** Dominant colour, lifted so it reads as a glow on near-black. */
async function dominant(buffer) {
  const { dominant: d } = await sharp(buffer).resize(64, 64, { fit: "cover" }).stats();
  const lift = (v) => Math.min(255, Math.round(v * 0.6 + 255 * 0.25));
  return `#${[d.r, d.g, d.b].map((v) => lift(v).toString(16).padStart(2, "0")).join("")}`;
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const drivePages = FROM_DRIVE ? await driveFirstPages() : {};
  const manifest = { series: {}, productions: {}, pages: {} };
  for (const job of JOBS) {
    const { w, h } = job.kind === "poster" ? { w: 720, h: 1080 } : { w: 1920, h: 1080 };
    const fromDrive = job.group === "series" ? drivePages[job.key] : undefined;
    const webp = fromDrive
      ? await graded(fromDrive, w, h)
      : await sharp(Buffer.from(proceduralSvg(job.key, job.kind)))
          .webp({ quality: job.kind === "poster" ? 80 : 74 })
          .toBuffer();
    const file = `${job.id}-${job.kind}.webp`;
    await writeFile(path.join(OUT, file), webp);
    const entry = (manifest[job.group][job.key] ??= {});
    entry[job.kind] = `/backdrops/generated/${file}`;
    entry.color ??= fromDrive ? await dominant(webp) : PALETTES[(DIRECTION[job.key] ?? ["gold"])[0]][2];
    console.log(`  ✓ ${file} ${Math.round(webp.length / 1024)} KB${fromDrive ? " (Drive)" : ""}`);
  }
  await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Wrote ${JOBS.length} images and src/content/backdrops.json`);
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
