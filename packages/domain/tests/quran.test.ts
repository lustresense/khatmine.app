import { describe, expect, test } from "bun:test";
import { CHAPTERS, getChapterMeta, getChapterVerses, getPageVerses, formatAyahMarker, toArabicNumerals, TOTAL_PAGES } from "../src/quran/loader.ts";

describe("Official Quran Dataset & 604 Pages Mushaf Engine", () => {
  test("Loads exactly 114 chapters and 604 pages", () => {
    expect(CHAPTERS.length).toBe(114);
    expect(TOTAL_PAGES).toBe(604);
  });

  test("Formats Arabic numerals and Ayah end markers correctly", () => {
    expect(toArabicNumerals(1)).toBe("١");
    expect(toArabicNumerals(25)).toBe("٢٥");
    expect(formatAyahMarker(1)).toContain("١");
    expect(formatAyahMarker(7)).toContain("٧");
  });

  test("Page 1 has 7 verses of Al-Fatihah with decorative ayah markers", () => {
    const p1 = getPageVerses(1);
    expect(p1.length).toBe(7);
    expect(p1[0].chapter).toBe(1);
    expect(p1[0].verse).toBe(1);
    expect(p1[0].textUthmaniNumbered).toMatch(/بِسْمِ (?:ٱللَّهِ|اللّٰهِ)/);
    expect(p1[0].textUthmaniNumbered).toContain("١");
    expect(p1[6].verse).toBe(7);
    expect(p1[6].textUthmaniNumbered).toContain("٧");
  });

  test("Page 2 begins Al-Baqarah (verses 1 to 5)", () => {
    const p2 = getPageVerses(2);
    expect(p2.length).toBe(5);
    expect(p2[0].chapter).toBe(2);
    expect(p2[0].verse).toBe(1);
    expect(p2[4].verse).toBe(5);
  });

  test("Retrieves Al-Fatihah verses with Uthmani text and Kemenag translation", () => {
    const verses = getChapterVerses(1);
    expect(verses.length).toBe(7);
    expect(verses[0].translationId).toContain("Dengan nama Allah");
  });
});
