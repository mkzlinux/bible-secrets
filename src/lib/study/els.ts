/**
 * Equidistant Letter Sequence (ELS) search — the "Bible codes" technique.
 * Letters of the text are joined with spaces/punctuation removed; a term is
 * "found" when its letters appear every `skip` letters (forward or backward).
 */

export interface LetterStream {
  letters: string;
  /** verseOfLetter[i] = index of the verse that letter i came from. */
  verseOfLetter: Uint32Array;
}

export interface ElsMatch {
  start: number;
  skip: number; // negative = read backwards
  positions: number[];
  verses: number[]; // distinct verse indices touched, in order
}

export interface ElsOptions {
  minSkip: number;
  maxSkip: number;
  maxResults?: number;
  /** Upper bound on inner-loop work so one request can't stall the server. */
  maxWork?: number;
}

export const DEFAULT_MAX_WORK = 60_000_000;
export const DEFAULT_MAX_RESULTS = 200;

export function normalizeLetters(text: string): string {
  return text.toUpperCase().replace(/[^A-Z]/g, "");
}

export function buildLetterStream(verses: readonly string[]): LetterStream {
  const parts = verses.map(normalizeLetters);
  const total = parts.reduce((n, p) => n + p.length, 0);
  const verseOfLetter = new Uint32Array(total);
  let pos = 0;
  parts.forEach((p, i) => {
    verseOfLetter.fill(i, pos, pos + p.length);
    pos += p.length;
  });
  return { letters: parts.join(""), verseOfLetter };
}

export class ElsTooBroadError extends Error {
  constructor(public readonly estimatedWork: number) {
    super("That search is too broad. Narrow the skip range or pick a smaller section of Scripture.");
  }
}

function firstLetterPositions(letters: string, ch: string): Int32Array {
  const out: number[] = [];
  for (let i = letters.indexOf(ch); i !== -1; i = letters.indexOf(ch, i + 1)) out.push(i);
  return Int32Array.from(out);
}

/** Estimated work = occurrences of the first letter × number of skips × 2 directions. */
export function estimateWork(stream: LetterStream, term: string, minSkip: number, maxSkip: number): number {
  const t = normalizeLetters(term);
  if (!t) return 0;
  return firstLetterPositions(stream.letters, t[0]).length * (maxSkip - minSkip + 1) * 2;
}

function isPalindrome(s: string): boolean {
  return s === [...s].reverse().join("");
}

export function searchEls(stream: LetterStream, term: string, opts: ElsOptions): ElsMatch[] {
  const t = normalizeLetters(term);
  if (t.length < 2) throw new Error("Search term needs at least 2 letters.");
  const minSkip = Math.max(1, Math.floor(opts.minSkip));
  const maxSkip = Math.max(minSkip, Math.floor(opts.maxSkip));
  const maxResults = opts.maxResults ?? DEFAULT_MAX_RESULTS;
  const work = estimateWork(stream, t, minSkip, maxSkip);
  if (work > (opts.maxWork ?? DEFAULT_MAX_WORK)) throw new ElsTooBroadError(work);

  const { letters } = stream;
  const n = letters.length;
  const span = t.length - 1;
  const directions = isPalindrome(t) ? [1] : [1, -1];
  const results: ElsMatch[] = [];
  // Index the first letter once; each skip then only probes those anchors instead of rescanning the text.
  const anchors = firstLetterPositions(letters, t[0]);

  for (let skip = minSkip; skip <= maxSkip; skip++) {
    for (const dir of directions) {
      const step = skip * dir;
      for (const i of anchors) {
        const end = i + step * span;
        if (end < 0 || end >= n) continue;
        let ok = true;
        for (let k = 1; k <= span && ok; k++) ok = letters[i + step * k] === t[k];
        if (!ok) continue;
        const positions = Array.from({ length: t.length }, (_, k) => i + step * k);
        const verses: number[] = [];
        for (const p of positions) {
          const v = stream.verseOfLetter[p];
          if (verses[verses.length - 1] !== v) verses.push(v);
        }
        results.push({ start: i, skip: step, positions, verses });
        if (results.length >= maxResults) return results;
      }
    }
  }
  return results;
}

export interface MatrixRow {
  /** Absolute letter index of the first cell in this row. */
  start: number;
  text: string;
}

/**
 * The classic code-matrix view: text wrapped at |skip| letters per row so the
 * term reads straight down one column. Wide rows are cropped to `maxCols`
 * columns centred on the term.
 */
export function matrixAround(stream: LetterStream, match: ElsMatch, padRows = 3, maxCols = 21): MatrixRow[] {
  const width = Math.abs(match.skip);
  const first = Math.min(...match.positions);
  const last = Math.max(...match.positions);
  const cols = Math.min(width, maxCols);
  const col = first % width;
  const c0 = Math.min(Math.max(0, col - Math.floor(cols / 2)), width - cols);
  const rowFrom = Math.max(0, Math.floor(first / width) - padRows);
  const rowTo = Math.floor(last / width) + padRows;
  const rows: MatrixRow[] = [];
  for (let r = rowFrom; r <= rowTo; r++) {
    const start = r * width + c0;
    if (start >= stream.letters.length) break;
    rows.push({ start, text: stream.letters.slice(start, start + cols) });
  }
  return rows;
}
