import { describe, expect, test } from "bun:test";
import { normalizeArabic, createQuranIndex, parseQuranReference } from "./search.ts";
import type { ChapterMeta, AyahItem } from "./types.ts";
const chapters: ChapterMeta[] = [{ id: 1, name: "الفَاتِحَة", transliteration: "Al-Fatihah", translation: "The Opening", type: "meccan", total_verses: 2 }, { id: 2, name: "البقرة", transliteration: "Al-Baqarah", translation: "The Cow", type: "medinan", total_verses: 1 }];
const verses: AyahItem[] = [{ chapter: 1, verse: 1, textUthmani: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", translationId: "In the name of Allah" }, { chapter: 1, verse: 2, textUthmani: "الْحَمْدُ لِلَّهِ", translationId: "All praise belongs to Allah" }, { chapter: 2, verse: 1, textUthmani: "الم", translationId: "Alif Lam Meem" }];
describe("independent Quran search index", () => {
 test("normalizes diacritics, hamza forms, tatweel and Arabic digits", () => expect(normalizeArabic("إِنَّ ٱللَّٰهَ ١٢ـ")).toBe("ان الله 12"));
 test("looks up surahs by Arabic name and transliteration", () => { const index = createQuranIndex(chapters, verses); expect(index.findSurahs("fatihah").map(x => x.id)).toEqual([1]); expect(index.findSurahs("البقره").map(x => x.id)).toEqual([2]); });
 test("parses numeric references including Arabic numerals", () => { expect(parseQuranReference("2:255")).toEqual({ chapter: 2, verse: 255 }); expect(parseQuranReference("٢:٢٥٥")).toEqual({ chapter: 2, verse: 255 }); expect(parseQuranReference("114")).toEqual({ chapter: 114 }); expect(parseQuranReference("0:4")).toBeNull(); });
 test("searches provided verse text and translations, returning stable references", () => { const index = createQuranIndex(chapters, verses); expect(index.search("praise").map(x => x.reference)).toEqual(["1:2"]); expect(index.search("بِسْمِ").map(x => x.reference)).toEqual(["1:1"]); });
 test("does not invent Quran source data when no entries are supplied", () => expect(createQuranIndex(chapters, []).search("praise")).toEqual([]));
});
