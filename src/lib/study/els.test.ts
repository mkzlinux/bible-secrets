import { describe, expect, test } from "vitest";
import { buildLetterStream, ElsTooBroadError, matrixAround, normalizeLetters, searchEls } from "./els";

describe("normalizeLetters", () => {
  test("strips spaces, punctuation and case", () => {
    expect(normalizeLetters("In the beginning, God!")).toBe("INTHEBEGINNINGGOD");
  });
});

describe("buildLetterStream", () => {
  test("maps every letter back to its verse", () => {
    const s = buildLetterStream(["ab c", "de"]);
    expect(s.letters).toBe("ABCDE");
    expect([...s.verseOfLetter]).toEqual([0, 0, 0, 1, 1]);
  });
});

describe("searchEls", () => {
  // T.O.R.A.H. spaced every 3 letters forward
  const stream = buildLetterStream(["TxxOxxRxxAxxH", "zzz"]);

  test("finds a term at a fixed forward skip", () => {
    const hits = searchEls(stream, "torah", { minSkip: 1, maxSkip: 5 });
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ start: 0, skip: 3, positions: [0, 3, 6, 9, 12], verses: [0] });
  });

  test("finds a term read backwards with a negative skip", () => {
    const hits = searchEls(stream, "harot", { minSkip: 3, maxSkip: 3 });
    expect(hits).toHaveLength(1);
    expect(hits[0].skip).toBe(-3);
    expect(hits[0].start).toBe(12);
  });

  test("records every verse a match spans", () => {
    const s = buildLetterStream(["GxO", "xD"]);
    const [hit] = searchEls(s, "god", { minSkip: 2, maxSkip: 2 });
    expect(hit.verses).toEqual([0, 1]);
  });

  test("respects maxResults", () => {
    const s = buildLetterStream(["ABABABABAB"]);
    expect(searchEls(s, "ab", { minSkip: 1, maxSkip: 9, maxResults: 2 })).toHaveLength(2);
  });

  test("rejects terms shorter than two letters", () => {
    expect(() => searchEls(stream, "a", { minSkip: 1, maxSkip: 2 })).toThrow();
  });

  test("throws ElsTooBroadError when estimated work exceeds the cap", () => {
    expect(() => searchEls(stream, "torah", { minSkip: 1, maxSkip: 50, maxWork: 10 })).toThrow(ElsTooBroadError);
  });
});

describe("matrixAround", () => {
  test("wraps rows at the skip so the term reads down one column", () => {
    const s = buildLetterStream(["TxxOxxRxxAxxH"]);
    const [hit] = searchEls(s, "torah", { minSkip: 3, maxSkip: 3 });
    const rows = matrixAround(s, hit, 0);
    expect(rows.map((r) => r.text[0]).join("")).toBe("TORAH");
    expect(rows[0].start).toBe(0);
  });

  test("crops wide rows but keeps the term column aligned", () => {
    const filler = "x".repeat(49);
    const s = buildLetterStream([`G${filler}O${filler}D`]);
    const [hit] = searchEls(s, "god", { minSkip: 50, maxSkip: 50 });
    const rows = matrixAround(s, hit, 0, 11);
    const col = hit.positions[0] - rows[0].start;
    expect(rows.map((r) => r.text[col]).join("")).toBe("GOD");
    expect(rows[0].text.length).toBeLessThanOrEqual(11);
  });
});
