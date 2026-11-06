import type { ChapterMeta, AyahItem } from "./types.ts";
import chaptersData from "../../../../khatmine-data/quran-json/data/tanzil/chapters.json";
import uthmaniData from "../../../../khatmine-data/quran-json/data/tanzil/uthmani.json";
import kemenagData from "../../../../khatmine-data/quran-json/data/kemenag/quran.json";

export const CHAPTERS: ChapterMeta[] = (chaptersData as any).chapters || [];

export function getChapterMeta(chapterId: number): ChapterMeta | undefined {
  return CHAPTERS.find(c => c.id === chapterId);
}

export function getChapterVerses(chapterId: number): AyahItem[] {
  const key = String(chapterId);
  const uthmaniList = (uthmaniData as Record<string, Array<{ chapter: number; verse: number; text: string }>>)[key] || [];
  const kemenagList = (kemenagData as Record<string, Array<{ chapter: number; verse: number; text: string; transliteration?: string; translation?: string }>>)[key] || [];

  return uthmaniList.map((u, idx) => {
    const k = kemenagList[idx];
    return {
      chapter: u.chapter,
      verse: u.verse,
      textUthmani: u.text,
      textKemenag: k?.text,
      transliteration: k?.transliteration,
      translationId: k?.translation,
    };
  });
}
