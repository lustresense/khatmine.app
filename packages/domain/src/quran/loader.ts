import type { ChapterMeta, AyahItem } from "./types.ts";
import chaptersData from "../../../../khatmine-data/quran-json/data/tanzil/chapters.json";
import uthmaniData from "../../../../khatmine-data/quran-json/data/tanzil/uthmani.json";
import kemenagData from "../../../../khatmine-data/quran-json/data/kemenag/quran.json";
import pageMapData from "./page_map.json";

export const TOTAL_PAGES = 604;
export const CHAPTERS: ChapterMeta[] = (chaptersData as any).chapters || [];

const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

export function toArabicNumerals(num: number): string {
  return String(num)
    .split("")
    .map((d) => ARABIC_DIGITS[parseInt(d, 10)] || d)
    .join("");
}

export function formatAyahMarker(ayahNumber: number): string {
  // Unicode \u06DD is Arabic End of Ayah sign (۝)
  return ` \u06DD${toArabicNumerals(ayahNumber)}`;
}

export function getChapterMeta(chapterId: number): ChapterMeta | undefined {
  return CHAPTERS.find((c) => c.id === chapterId);
}

const uthmaniDict = uthmaniData as Record<string, Array<{ chapter: number; verse: number; text: string }>>;
const kemenagDict = kemenagData as Record<string, Array<{ chapter: number; verse: number; text: string; transliteration?: string; translation?: string }>>;
const pageMap = pageMapData as Record<string, Array<{ surah: number; ayah: number }>>;

export function getChapterVerses(chapterId: number): AyahItem[] {
  const key = String(chapterId);
  const uthmaniList = uthmaniDict[key] || [];
  const kemenagList = kemenagDict[key] || [];

  return uthmaniList.map((u, idx) => {
    const k = kemenagList[idx];
    return {
      chapter: u.chapter,
      verse: u.verse,
      textUthmani: u.text,
      textUthmaniNumbered: `${u.text}${formatAyahMarker(u.verse)}`,
      textKemenag: k?.text,
      transliteration: k?.transliteration,
      translationId: k?.translation,
    };
  });
}

export function getPageVerses(pageNumber: number): AyahItem[] {
  const clampedPage = Math.max(1, Math.min(TOTAL_PAGES, pageNumber));
  const mapping = pageMap[String(clampedPage)] || [];

  return mapping.map(({ surah, ayah }) => {
    const uList = uthmaniDict[String(surah)] || [];
    const kList = kemenagDict[String(surah)] || [];
    const uItem = uList.find((v) => v.verse === ayah);
    const kItem = kList.find((v) => v.verse === ayah);

    const rawText = uItem ? uItem.text : "";
    return {
      chapter: surah,
      verse: ayah,
      page: clampedPage,
      textUthmani: rawText,
      textUthmaniNumbered: `${rawText}${formatAyahMarker(ayah)}`,
      textKemenag: kItem?.text,
      transliteration: kItem?.transliteration,
      translationId: kItem?.translation,
    };
  });
}

const JUZ_START_PAGES = [
  1, 22, 42, 62, 82, 102, 122, 142, 162, 182,
  202, 222, 242, 262, 282, 302, 322, 342, 362, 382,
  402, 422, 442, 462, 482, 502, 522, 542, 562, 582
];

export function getJuzNumber(pageNumber: number): number {
  const p = Math.max(1, Math.min(TOTAL_PAGES, pageNumber));
  for (let i = JUZ_START_PAGES.length - 1; i >= 0; i--) {
    if (p >= JUZ_START_PAGES[i]) return i + 1;
  }
  return 1;
}
