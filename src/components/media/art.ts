/** Deterministic poster art so every series has a distinct look before real cover images exist. */

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

const PALETTES: ReadonlyArray<readonly [string, string, string]> = [
  ["#3b1d0f", "#b4682a", "#f3c77a"], // desert ember
  ["#0d1b2a", "#1f4e79", "#9cc3e6"], // deep water
  ["#1a0f2e", "#5b2a86", "#d6b4ff"], // royal
  ["#0f2418", "#2f6b45", "#b8e0b0"], // garden
  ["#2a0d12", "#8a1c2b", "#ffb3a7"], // crimson
  ["#141414", "#4a4033", "#e9d8a6"], // parchment night
  ["#071a1f", "#11606b", "#8ee3e0"], // teal
];

export interface Art {
  background: string;
  accent: string;
}

export function artFor(seed: string): Art {
  const [dark, mid, light] = PALETTES[hash(seed) % PALETTES.length];
  const angle = 120 + (hash(`${seed}a`) % 90);
  const x = 20 + (hash(`${seed}x`) % 60);
  return {
    background: `radial-gradient(120% 80% at ${x}% 0%, ${mid}cc 0%, transparent 60%), linear-gradient(${angle}deg, ${dark} 0%, #07070b 100%)`,
    accent: light,
  };
}
