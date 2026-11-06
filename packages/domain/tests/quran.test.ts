import { describe, expect, test } from "bun:test";
import { CHAPTERS, getChapterMeta, getChapterVerses } from "../src/quran/loader.ts";

describe("Official Quran Dataset Integration", () => {
  test("Loads exactly 114 chapters from Tanzil dataset", () => {
    expect(CHAPTERS.length).toBe(114);
    const fatihah = CHAPTERS[0];
    expect(fatihah.id).toBe(1);
    expect(fatihah.transliteration).toBe("Al-Faatiha");
    expect(fatihah.total_verses).toBe(7);

    const nas = CHAPTERS[113];
    expect(nas.id).toBe(114);
    expect(nas.total_verses).toBe(6);
  });

  test("Retrieves Al-Fatihah verses with Uthmani text and Kemenag translation", () => {
    const verses = getChapterVerses(1);
    expect(verses.length).toBe(7);
    expect(verses[0].verse).toBe(1);
    expect(verses[0].textUthmani).toContain("بِسْمِ ٱللَّهِ");
    expect(verses[0].translationId).toContain("Dengan nama Allah");
  });

  test("getChapterMeta returns accurate metadata", () => {
    const meta = getChapterMeta(2);
    expect(meta?.transliteration).toBe("Al-Baqara");
    expect(meta?.total_verses).toBe(286);
  });
});
