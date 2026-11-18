import { describe, expect, test } from "vitest";
import { BOOKS, findBook, formatReference, parseReference } from "./books";

describe("findBook", () => {
  test.each([
    ["Genesis", "Genesis"],
    ["gen", "Genesis"],
    ["Ps", "Psalms"],
    ["1 Cor", "1 Corinthians"],
    ["I Corinthians", "1 Corinthians"],
    ["2 tim", "2 Timothy"],
    ["1jn", "1 John"],
    ["jn", "John"],
    ["song of songs", "Song of Solomon"],
    ["Rev", "Revelation"],
    ["phil", "Philippians"],
    ["philemon", "Philemon"],
  ])("%s -> %s", (input, expected) => {
    expect(BOOKS[findBook(input)]).toBe(expected);
  });

  test("returns -1 for unknown books", () => {
    expect(findBook("Hezekiah")).toBe(-1);
    expect(findBook("")).toBe(-1);
  });
});

describe("parseReference", () => {
  test("parses a single verse", () => {
    expect(parseReference("John 3:16")).toEqual({ book: 42, chapter: 3, verseStart: 16, verseEnd: 16 });
  });

  test("parses a verse range and numbered book", () => {
    expect(parseReference("1 Cor 13:4-7")).toEqual({ book: 45, chapter: 13, verseStart: 4, verseEnd: 7 });
  });

  test("parses a whole chapter", () => {
    expect(parseReference("Genesis 1")).toEqual({ book: 0, chapter: 1, verseStart: undefined, verseEnd: undefined });
  });

  test("rejects reversed ranges and garbage", () => {
    expect(parseReference("John 3:16-10")).toBeNull();
    expect(parseReference("hello")).toBeNull();
  });
});

describe("formatReference", () => {
  test("formats chapter, verse and range", () => {
    expect(formatReference({ book: 0, chapter: 1 })).toBe("Genesis 1");
    expect(formatReference({ book: 42, chapter: 3, verseStart: 16, verseEnd: 16 })).toBe("John 3:16");
    expect(formatReference({ book: 42, chapter: 3, verseStart: 16, verseEnd: 18 })).toBe("John 3:16-18");
  });
});
