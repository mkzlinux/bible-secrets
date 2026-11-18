import { describe, expect, test } from "vitest";
import { buildVocabulary, findAnagrams, isAnagram, letterKey } from "./anagram";

describe("letterKey / isAnagram", () => {
  test("sorts letters ignoring case and punctuation", () => {
    expect(letterKey("Evil!")).toBe("eilv");
  });

  test("detects anagrams", () => {
    expect(isAnagram("evil", "Live")).toBe(true);
    expect(isAnagram("evil", "love")).toBe(false);
    expect(isAnagram("", "")).toBe(false);
  });
});

describe("findAnagrams", () => {
  const vocab = ["evil", "live", "vile", "veil", "lie", "eve", "love", "i"];

  test("returns exact anagrams excluding the input word itself", () => {
    expect(findAnagrams("Evil", vocab).exact).toEqual(["live", "vile", "veil"]);
  });

  test("returns shorter words spellable from the letters, longest first", () => {
    expect(findAnagrams("evil", vocab).within).toEqual(["lie"]);
  });

  test("returns nothing for empty input", () => {
    expect(findAnagrams("  ", vocab)).toEqual({ exact: [], within: [] });
  });
});

describe("buildVocabulary", () => {
  test("collects unique lowercase words in sorted order", () => {
    expect(buildVocabulary(["God is love.", "Love is of God"])).toEqual(["god", "is", "love", "of"]);
  });
});
