#!/usr/bin/env node
/**
 * Generates AI key art (posters + cinematic backdrops) with Google's Gemini / Imagen
 * image models and writes optimized WebP files to public/art/ plus a manifest at
 * src/content/art-manifest.json that the UI reads.
 *
 * Auth: set GEMINI_API_KEY, or run where a proxy injects the x-goog-api-key header.
 * Usage: node scripts/generate-art.mjs [--force] [--only=slug1,slug2] [--model=name]
 *        node scripts/generate-art.mjs --provider=pollinations [--model=black-forest-labs/flux.2-pro]
 *          (Pollinations: set POLLINATIONS_KEY, or run where a proxy injects Authorization: Bearer)
 * Images contain no text: titles are typeset by the site over the art.
 */
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { JOBS } from "./art-prompts.mjs";

const ROOT = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const OUT_DIR = path.join(ROOT, "public", "art");
const MANIFEST = path.join(ROOT, "src", "content", "art-manifest.json");
const API = "https://generativelanguage.googleapis.com/v1beta";
const CONCURRENCY = 2;
const MAX_ATTEMPTS = 4;

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? true];
  }),
);
const only = typeof args.only === "string" ? new Set(args.only.split(",")) : null;

const SIZES = {
  poster: { aspectRatio: "2:3", width: 720, height: 1080 },
  backdrop: { aspectRatio: "16:9", width: 1920, height: 1080 },
};

function headers() {
  const h = { "Content-Type": "application/json" };
  if (process.env.GEMINI_API_KEY) h["x-goog-api-key"] = process.env.GEMINI_API_KEY;
  return h;
}

async function api(pathAndQuery, body) {
  const res = await fetch(`${API}${pathAndQuery}`, {
    method: body ? "POST" : "GET",
    headers: headers(),
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) {
    const err = new Error(`Gemini API ${res.status}: ${text.slice(0, 300)}`);
    err.status = res.status;
    throw err;
  }
  return JSON.parse(text);
}

/** Pick the best available image model (newest Gemini image model, else Imagen). */
async function pickModel() {
  if (args.provider === "pollinations") return "pollinations";
  if (typeof args.model === "string") return args.model;
  if (process.env.GEMINI_IMAGE_MODEL) return process.env.GEMINI_IMAGE_MODEL;
  const { models = [] } = await api("/models?pageSize=1000");
  const names = models.map((m) => ({ name: m.name.replace(/^models\//, ""), methods: m.supportedGenerationMethods ?? [] }));
  const prefer = [/^gemini-3.*pro.*image/, /^gemini-3.*image/, /^gemini-2\.5-flash-image(?!-preview)/, /^gemini-.*image/, /^imagen-4/, /^imagen/];
  for (const re of prefer) {
    const hit = names.find((m) => re.test(m.name) && (m.methods.includes("generateContent") || m.methods.includes("predict")));
    if (hit) return hit.name;
  }
  throw new Error(`No image model available to this key. Models seen: ${names.map((m) => m.name).join(", ")}`);
}

/* ---------- Pollinations (gen.pollinations.ai, Bearer sk_ key) ---------- */
const POLLINATIONS = "https://gen.pollinations.ai";
const POLLINATIONS_MODELS = [
  "black-forest-labs/flux.2-pro",
  "google/gemini-3-pro-image",
  "black-forest-labs/flux.1.1-pro",
  "black-forest-labs/flux.1-schnell",
];
const POLLINATIONS_SIZE = { "2:3": [832, 1248], "16:9": [1536, 864] };
let pollinationsModel = null;

async function generatePollinations(prompt, aspectRatio) {
  const [width, height] = POLLINATIONS_SIZE[aspectRatio];
  const explicit = typeof args.model === "string" ? [args.model] : POLLINATIONS_MODELS;
  const candidates = pollinationsModel ? [pollinationsModel] : explicit;
  let lastErr;
  for (const model of candidates) {
    const query = `model=${encodeURIComponent(model)}&width=${width}&height=${height}&nologo=true&enhance=false&seed=${Math.floor(Math.random() * 1e6)}`;
    const headers = process.env.POLLINATIONS_KEY ? { Authorization: `Bearer ${process.env.POLLINATIONS_KEY}` } : {};
    const res = await fetch(`${POLLINATIONS}/image/${encodeURIComponent(prompt)}?${query}`, { headers });
    if (res.ok && (res.headers.get("content-type") ?? "").startsWith("image/")) {
      pollinationsModel = model;
      return Buffer.from(await res.arrayBuffer());
    }
    lastErr = new Error(`Pollinations ${model} ${res.status}: ${(await res.text()).slice(0, 200)}`);
    lastErr.status = res.status;
    if (res.status === 429 || res.status >= 500) throw lastErr; // retryable: withRetry handles it
  }
  throw lastErr;
}

async function generate(model, prompt, aspectRatio) {
  if (model === "pollinations") return generatePollinations(prompt, aspectRatio);
  if (model.startsWith("imagen")) {
    const out = await api(`/models/${model}:predict`, {
      instances: [{ prompt }],
      parameters: { sampleCount: 1, aspectRatio },
    });
    const b64 = out.predictions?.[0]?.bytesBase64Encoded;
    if (!b64) throw new Error("Imagen returned no image");
    return Buffer.from(b64, "base64");
  }
  const out = await api(`/models/${model}:generateContent`, {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio } },
  });
  const part = out.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
  if (!part) throw new Error(`No image in response (finishReason: ${out.candidates?.[0]?.finishReason ?? "unknown"})`);
  return Buffer.from(part.inlineData.data, "base64");
}

async function withRetry(fn, label) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const retryable = err.status === 429 || (err.status >= 500 && err.status < 600);
      if (!retryable || attempt >= MAX_ATTEMPTS) throw err;
      const wait = 2000 * 2 ** attempt;
      console.warn(`  ${label}: ${err.status}, retrying in ${wait / 1000}s`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

async function runJob(model, job) {
  const size = SIZES[job.kind];
  const file = path.join(OUT_DIR, `${job.id}-${job.kind}.webp`);
  if (existsSync(file) && !args.force) return { job, status: "exists" };
  const raw = await withRetry(() => generate(model, job.prompt, size.aspectRatio), job.id);
  const webp = await sharp(raw)
    .resize(size.width, size.height, { fit: "cover", position: "attention" })
    .webp({ quality: job.kind === "poster" ? 82 : 78 })
    .toBuffer();
  await writeFile(file, webp);
  return { job, status: "generated", kb: Math.round(webp.length / 1024) };
}

async function writeManifest() {
  const files = existsSync(OUT_DIR) ? await readdir(OUT_DIR) : [];
  const manifest = { series: {}, productions: {}, pages: {} };
  for (const job of JOBS) {
    const name = `${job.id}-${job.kind}.webp`;
    if (!files.includes(name)) continue;
    const bucket = manifest[job.group];
    bucket[job.key] ??= {};
    bucket[job.key][job.kind] = `/art/${name}`;
  }
  await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  return manifest;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  if (args["manifest-only"]) {
    await writeManifest();
    return console.log("Manifest rewritten.");
  }
  const model = await pickModel();
  const jobs = JOBS.filter((j) => !only || only.has(j.key) || only.has(j.id));
  console.log(`Model: ${model} · ${jobs.length} images`);
  const queue = [...jobs];
  const failures = [];
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        try {
          const r = await runJob(model, job);
          console.log(`  ${r.status === "exists" ? "·" : "✓"} ${job.id}-${job.kind}${r.kb ? ` (${r.kb} KB)` : ""}`);
        } catch (err) {
          failures.push(job);
          console.error(`  ✗ ${job.id}-${job.kind}: ${err.message}`);
        }
      }
    }),
  );
  await writeManifest();
  console.log(failures.length ? `Done with ${failures.length} failures.` : "Done.");
  if (failures.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
