import { describe, expect, test } from "vitest";
import { canRead, FREE_ITEMS_PER_SERIES, isFreeItem } from "./access";
import { buildCatalogSeries, buildSeries, categorize, FOLDER_MIME, type DriveNode } from "./build";
import { cleanTitle, compareTitles, romanToInt, slugify } from "./titles";

const PDF = "application/pdf";
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

function file(name: string, mimeType = PDF, modifiedTime = "2024-01-01T00:00:00Z"): DriveNode {
  return { id: name, name, mimeType, modifiedTime };
}

function folder(name: string, children: DriveNode[], description?: string): DriveNode {
  return { id: `f-${name}`, name, mimeType: FOLDER_MIME, modifiedTime: "2024-01-01T00:00:00Z", children, description };
}

describe("titles", () => {
  test("romanToInt", () => {
    expect(romanToInt("XIV")).toBe(14);
    expect(romanToInt("IV")).toBe(4);
    expect(romanToInt("ABC")).toBeNull();
  });

  test("cleanTitle strips part prefixes and extensions", () => {
    expect(cleanTitle("Part 6- The Fall of The Sons of God 2.pdf")).toBe("The Fall of The Sons of God 2");
    expect(cleanTitle("Heis Series Part 1")).toBe("Heis Series Part 1");
  });

  test("compareTitles sorts numbers and roman numerals naturally", () => {
    const names = ["The Return of Melchizedek XV.pdf", "Part 10 - x", "The Return of Melchizedek IX.pdf", "Part 2 - y"];
    expect([...names].sort(compareTitles)).toEqual([
      "Part 2 - y",
      "Part 10 - x",
      "The Return of Melchizedek IX.pdf",
      "The Return of Melchizedek XV.pdf",
    ]);
  });

  test("slugify", () => {
    expect(slugify(" Unmasking The Devil Series ")).toBe("unmasking-the-devil-series");
  });
});

describe("access", () => {
  test(`first ${FREE_ITEMS_PER_SERIES} items are free; the rest need sign-in`, () => {
    expect(isFreeItem({ index: 0 })).toBe(true);
    expect(isFreeItem({ index: FREE_ITEMS_PER_SERIES - 1 })).toBe(true);
    expect(isFreeItem({ index: FREE_ITEMS_PER_SERIES })).toBe(false);
    expect(canRead({ index: 9 }, false)).toBe(false);
    expect(canRead({ index: 9 }, true)).toBe(true);
  });
});

describe("buildSeries", () => {
  test("orders items, numbers them across seasons, and skips unsupported files", () => {
    const s = buildSeries(
      folder("Abrahamic Series ", [
        folder("Season 02", [file("Part 1 - C"), file("Part 2 - D")]),
        folder("Season 01", [file("Part 2 - B", DOCX), file("Part 1 - A"), file("notes.mp3", "audio/mpeg")]),
      ]),
    )!;
    expect(s.slug).toBe("abrahamic-series");
    expect(s.title).toBe("Abrahamic Series");
    expect(s.seasons.map((x) => x.title)).toEqual(["Season 01", "Season 02"]);
    expect(s.items.map((i) => [i.title, i.index, i.kind])).toEqual([
      ["A", 0, "pdf"],
      ["B", 1, "docx"],
      ["C", 2, "pdf"],
      ["D", 3, "pdf"],
    ]);
  });

  test("uses the Drive folder description and a cover image when present", () => {
    const s = buildSeries(
      folder("The Days of Noah", [file("Part 1 - x"), { ...file("cover.jpg", "image/jpeg"), id: "img1" }], "Before the flood."),
    )!;
    expect(s.description).toBe("Before the flood.");
    expect(s.coverId).toBe("img1");
  });

  test("excludes terms-and-conditions files and returns null for empty folders", () => {
    expect(buildSeries(folder("Comic Book Issues", [file("Characters Terms and Conditions.pdf")]))).toBeNull();
  });

  test("categorize", () => {
    expect(categorize("Books By Tinotenda Gwiriri")).toBe("book");
    expect(categorize("Comic Book Issues")).toBe("comic");
    expect(categorize("Heis Series")).toBe("teaching");
  });
});

describe("buildCatalogSeries", () => {
  test("puts root-level files into a Specials series and sorts series newest first", () => {
    const root = folder("root", [
      folder("Old", [file("a", PDF, "2021-01-01T00:00:00Z")]),
      folder("New", [file("b", PDF, "2025-01-01T00:00:00Z")]),
      file("Loose.pdf", PDF, "2023-01-01T00:00:00Z"),
    ]);
    const series = buildCatalogSeries(root);
    expect(series.map((s) => s.title)).toEqual(["New", "Specials", "Old"]);
    expect(series[1].category).toBe("special");
  });
});
