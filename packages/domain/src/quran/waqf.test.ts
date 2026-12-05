import { expect, test } from "bun:test";
import kemenag from "../../../../khatmine-data/quran-json/data/kemenag/quran.json";
import { CHAPTERS, TOTAL_PAGES, getChapterVerses, getPageVerses, formatAyahMarker } from "./loader";

test("chapter and page readers preserve every Kemenag waqf sign and ayah marker", () => {
  const expected = Object.values(kemenag).flat();
  const chapters = CHAPTERS.flatMap(c => getChapterVerses(c.id));
  const pages = Array.from({length: TOTAL_PAGES}, (_, i) => getPageVerses(i + 1)).flat();
  for (const verses of [chapters, pages]) {
    expect(verses.length).toBe(expected.length);
    expect(new Set(verses.map(v => `${v.chapter}:${v.verse}`)).size).toBe(expected.length);
    for (let i = 0; i < expected.length; i++) {
      const source = expected[i];
      const verse = verses[i];
      expect([verse.chapter, verse.verse]).toEqual([source.chapter, source.verse]);
      expect(verse.textUthmani).toBe(source.text);
      expect(verse.textUthmani.match(/[\u06D6-\u06DC]/g) || []).toEqual(source.text.match(/[\u06D6-\u06DC]/g) || []);
      expect(verse.textUthmaniNumbered).toBe(verse.textUthmani + formatAyahMarker(source.verse));
      expect(verse.translationId).toBe(source.translation);
      expect(verse.transliteration).toBe(source.transliteration);
    }
    for (const mark of "ۗۖۚۙۘۜ") expect(verses.some(v => v.textUthmani.includes(mark))).toBe(true);
  }
});
