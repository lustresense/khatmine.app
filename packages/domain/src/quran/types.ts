export interface ChapterMeta {
  id: number;
  name: string;
  transliteration: string;
  translation: string;
  type: "meccan" | "medinan";
  total_verses: number;
}

export interface AyahItem {
  chapter: number;
  verse: number;
  textUthmani: string;
  textUthmaniNumbered: string;
  textKemenag?: string;
  transliteration?: string;
  translationId?: string;
  page?: number;
}
