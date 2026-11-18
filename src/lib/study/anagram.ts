/** Anagram tools over the KJV vocabulary. */

export function letterKey(word: string): string {
  return word.toLowerCase().replace(/[^a-z]/g, "").split("").sort().join("");
}

export function isAnagram(a: string, b: string): boolean {
  const ka = letterKey(a);
  return ka.length > 0 && ka === letterKey(b);
}

function letterCounts(word: string): Int32Array {
  const counts = new Int32Array(26);
  for (const ch of word.toLowerCase()) {
    const c = ch.charCodeAt(0) - 97;
    if (c >= 0 && c < 26) counts[c]++;
  }
  return counts;
}

/** True when every letter of `word` is available in `pool` (multiset containment). */
export function canSpell(word: string, pool: Int32Array): boolean {
  const need = letterCounts(word);
  for (let i = 0; i < 26; i++) if (need[i] > pool[i]) return false;
  return true;
}

export interface AnagramResult {
  exact: string[];
  within: string[];
}

/**
 * exact  = vocabulary words using exactly the same letters as the input
 * within = vocabulary words (min length 3) that can be spelled from the input's letters
 */
export function findAnagrams(
  input: string,
  vocabulary: readonly string[],
  { minLength = 3, maxWithin = 150 }: { minLength?: number; maxWithin?: number } = {},
): AnagramResult {
  const key = letterKey(input);
  const self = input.toLowerCase().replace(/[^a-z]/g, "");
  if (!key) return { exact: [], within: [] };
  const pool = letterCounts(key);
  const exact: string[] = [];
  const within: string[] = [];
  for (const w of vocabulary) {
    if (w === self) continue;
    if (w.length === key.length && letterKey(w) === key) exact.push(w);
    else if (w.length >= minLength && w.length < key.length && canSpell(w, pool)) within.push(w);
  }
  within.sort((a, b) => b.length - a.length || a.localeCompare(b));
  return { exact, within: within.slice(0, maxWithin) };
}

/** Unique lowercase words from a body of text. */
export function buildVocabulary(texts: Iterable<string>): string[] {
  const set = new Set<string>();
  for (const t of texts) {
    for (const w of t.toLowerCase().match(/[a-z]+/g) ?? []) set.add(w);
  }
  return [...set].sort();
}
