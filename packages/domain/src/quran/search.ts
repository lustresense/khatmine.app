export function normalizeArabic(input: string): string {
  if (!input) return "";
  // Normalize hamza forms to plain alef
  let s = input
    .replace(/[أإآ]/g, "ا")
    .replace(/[ؤ]/g, "و")
    .replace(/[ئ]/g, "ي")
    .replace(/[ة]/g, "ه")
    .replace(/[ـ]/g, "") // tatweel
    .replace(/[\u064B-\u065F]/g, "") // diacritics (harakat, tanwin, shadda, sukun)
    .replace(/[\u0670]/g, "") // superscript alef
    .replace(/[\u06DF]/g, "") // small high rounded zero
    .replace(/[\u06E0-\u06E4]/g, "") // small high upright rect, ...
    .replace(/[\u06E5-\u06E6]/g, "") // small high hamza, small high zero
    .replace(/[\u06EA]/g, "") // small high noon
    .replace(/[\u06EB]/g, "") // small high sad
    .replace(/[\u06EC]/g, "") // small high ain
    .replace(/[\u06ED]/g, "") // small high qaf
    .replace(/[\u06EE]/g, "") // small high noon
    .replace(/[\u06EF]/g, "") // small high ya
    .replace(/[\u06D6-\u06DC]/g, "") // various Quranic annotation marks
    .replace(/[\u06DD-\u06DF]/g, "") // end of ayah, start of rub el hizb, etc.
    .replace(/[\u0671]/g, "ا") // alef wasla
    .replace(/[\u0672]/g, "ا") // alef with wavy hamza below
    .replace(/[\u0673]/g, "ا") // alef with wavy hamza above
    .replace(/[\u0674]/g, "ا") // alef with hamza above
    .replace(/[\u0675]/g, "و") // waw with hamza above
    .replace(/[\u0676]/g, "و") // waw with hamza below
    .replace(/[\u0677]/g, "ي") // yeh with hamza above
    .replace(/[\u0678]/g, "ي") // yeh with hamza below
    .replace(/[\u06D4]/g, "") // full stop
    .replace(/[\u061B]/g, "") // semicolon
    .replace(/[\u061F]/g, "") // question mark
    .replace(/[،]/g, "") // arabic comma
    .replace(/[؛]/g, "") // arabic semicolon
    .replace(/[؟]/g, "") // arabic question mark
    .replace(/[٪]/g, "") // arabic percent
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  return s.trim();
}

interface SearchHit {
  reference: string;
  chapter: number;
  verse: number;
  snippet: string;
}

interface SurahMatch {
  id: number;
  name: string;
  transliteration: string;
  translation: string;
}

interface QuranIndex {
  findSurahs(query: string): SurahMatch[];
  search(query: string): SearchHit[];
}

function normalizeSurahName(name: string): string {
  return normalizeArabic(name).toLowerCase();
}

export function createQuranIndex(
  chapters: Array<{ id: number; name: string; transliteration: string; translation: string }>,
  verses: Array<{ chapter: number; verse: number; textUthmani: string; translationId?: string }>
): QuranIndex {
  // Build searchable verse index
  const verseIndex = verses.map((v) => ({
    reference: `${v.chapter}:${v.verse}`,
    chapter: v.chapter,
    verse: v.verse,
    textUthmaniNorm: normalizeArabic(v.textUthmani),
    translationNorm: normalizeArabic(v.translationId || ""),
  }));

  return {
    findSurahs(query: string): SurahMatch[] {
      if (!query || !query.trim()) return [];
      const q = normalizeArabic(query).toLowerCase();
      return chapters
        .filter(
          (c) =>
            normalizeSurahName(c.name).includes(q) ||
            c.transliteration.toLowerCase().includes(q) ||
            c.translation.toLowerCase().includes(q)
        )
        .map((c) => ({
          id: c.id,
          name: c.name,
          transliteration: c.transliteration,
          translation: c.translation,
        }));
    },

    search(query: string): SearchHit[] {
      if (!query || !query.trim()) return [];
      const q = normalizeArabic(query).toLowerCase();
      return verseIndex
        .filter(
          (v) =>
            v.textUthmaniNorm.toLowerCase().includes(q) ||
            v.translationNorm.toLowerCase().includes(q)
        )
        .map((v) => ({
          reference: v.reference,
          chapter: v.chapter,
          verse: v.verse,
          snippet: v.textUthmaniNorm.slice(0, 80),
        }));
    },
  };
}

export function parseQuranReference(input: string):
  | { chapter: number; verse?: number }
  | null {
  if (!input || !input.trim()) return null;
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  let s = input.trim();
  // Convert Arabic-Indic digits to ASCII
  s = s.replace(/[٠-٩]/g, (d) => String(arabicDigits.indexOf(d)));
  // Match chapter:verse or just chapter
  const m = s.match(/^(\d+)(?:[:\s](\d+))?$/);
  if (!m) return null;
  const chapter = parseInt(m[1], 10);
  if (chapter < 1 || chapter > 114) return null;
  const verse = m[2] ? parseInt(m[2], 10) : undefined;
  if (verse !== undefined && (verse < 1 || verse > 7624)) return null; // max verses in Quran
  return { chapter, verse };
}
