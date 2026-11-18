/** Title cleanup and natural ordering for teaching files named in WhatsApp-export style. */

const ROMAN: Record<string, number> = { I: 1, V: 5, X: 10, L: 50 };

export function romanToInt(s: string): number | null {
  if (!/^[IVXL]+$/.test(s)) return null;
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const v = ROMAN[s[i]];
    const next = ROMAN[s[i + 1]] ?? 0;
    total += v < next ? -v : v;
  }
  return total > 0 && total < 90 ? total : null;
}

/** "Part 6- The Fall of The Sons of God 2.pdf" -> "The Fall of The Sons of God 2" */
export function cleanTitle(fileName: string): string {
  return fileName
    .replace(/\.(pdf|docx?|PDF|DOCX?)$/i, "")
    .replace(/^\s*part\s*\d+\s*[-–:.]\s*/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Replace standalone roman numerals and numbers with zero-padded integers so plain string compare sorts naturally. */
export function sortKey(fileName: string): string {
  const base = fileName.replace(/\.(pdf|docx?)$/i, "");
  return base
    .replace(/\b([IVXL]+)\b/g, (m) => {
      const n = romanToInt(m);
      return n === null ? m : String(n).padStart(5, "0");
    })
    .replace(/\d+/g, (m) => m.padStart(5, "0"))
    .toLowerCase();
}

export function compareTitles(a: string, b: string): number {
  const ka = sortKey(a);
  const kb = sortKey(b);
  return ka < kb ? -1 : ka > kb ? 1 : 0;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
