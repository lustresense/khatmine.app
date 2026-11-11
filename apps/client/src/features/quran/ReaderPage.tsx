import "./reader.css";
import { createPortal } from "preact/compat";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "../../shared/components/ui/Icon";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { useScrollDirection } from "./useScrollDirection";
import { AyahActionSheet } from "./AyahActionSheet";
import {
  getPageVerses,
  getChapterMeta,
  getJuzNumber,
  toArabicNumerals,
  TOTAL_PAGES,
  CHAPTERS,
  type AyahItem,
} from "@khatmine/domain";

const renderPortal = (children: React.ReactNode) => {
  if (typeof document !== "undefined" && document.body) {
    return createPortal(children, document.body);
  }
  return children;
};

const PAPER_PRESETS = {
  madinah: { bg: "#FBF8EE", text: "#243026", border: "#DFD7BB", name: "Madinah" },
  sepia: { bg: "#F4ECD8", text: "#2A2218", border: "#D8C7A5", name: "Sepia" },
  teduh: { bg: "#EBF2EA", text: "#1B2B20", border: "#C6D6C4", name: "Teduh" },
  dark: { bg: "#0E1511", text: "#E2E9DC", border: "#263529", name: "Dark" },
};

type PaperPresetKey = keyof typeof PAPER_PRESETS;

export const ReaderPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, updateState, lang, showToast } = useKhatmine();
  const isEnglish = lang === "en";

  const currentPage = Math.max(1, Math.min(TOTAL_PAGES, (state as any).readerPage || 1));
  const verses = getPageVerses(currentPage);
  const currentJuz = getJuzNumber(currentPage);

  const firstVerse = verses[0] || { chapter: 1, verse: 1 };
  const currentChapter = getChapterMeta(firstVerse.chapter) || {
    id: 1,
    name: "الفاتحة",
    transliteration: "Al-Fatihah",
    translation: "Pembukaan",
  };

  const [selectedAyah, setSelectedAyah] = useState<AyahItem | null>(null);
  const [actionAyah, setActionAyah] = useState<AyahItem | null>(null);
  const [showPrefs, setShowPrefs] = useState(false);
  const [showNav, setShowNav] = useState(false);
  const [navTab, setNavTab] = useState<"page" | "surah" | "juz">("page");
  const [surahSearch, setSurahSearch] = useState("");
  const [jumpInput, setJumpInput] = useState(String(currentPage));

  // Preferences
  const [prefs] = useState(() => {
    try { return JSON.parse(localStorage.getItem("khatmine-reader-display") || "{}"); }
    catch { return {}; }
  });
  const [showTranslation, setShowTranslation] = useState(prefs.showTranslation !== false);
  const [showLatin, setShowLatin] = useState(prefs.showLatin === true);
  const [fontScale, setFontScale] = useState<number>([95, 105, 120].includes(prefs.fontScale) ? prefs.fontScale : 100);
  const [paperPreset, setPaperPreset] = useState<PaperPresetKey>(() => {
    try {
      const p = localStorage.getItem("khatmine-reader-paper");
      return (p && p in PAPER_PRESETS) ? (p as PaperPresetKey) : "madinah";
    } catch { return "madinah"; }
  });

  const touchStart = useRef<{x:number;y:number} | null>(null);
  const scrollDir = useScrollDirection();
  const isScrolledDown = scrollDir === "down";

  // Target khatam boundary detection (Item 11)
  const schedule = state.result?.schedule || [];
  const todayTarget = schedule.find(d => currentPage >= d.ps && currentPage <= d.pe) || schedule[0];
  const isTargetBoundary = Boolean(todayTarget && currentPage === todayTarget.pe);

  useEffect(() => {
    try {
      localStorage.setItem("khatmine-reader-display", JSON.stringify({showTranslation, showLatin, fontScale}));
      localStorage.setItem("khatmine-reader-paper", paperPreset);
    } catch {}
  }, [showTranslation, showLatin, fontScale, paperPreset]);

  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (showPrefs || showNav || actionAyah || e.altKey || e.ctrlKey || e.metaKey ||
          (e.target instanceof Element && e.target.closest("input,select,textarea,button,[contenteditable=true],[role=dialog]"))) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        changePage(currentPage + (e.key === "ArrowRight" ? 1 : -1));
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [currentPage, showPrefs, showNav, actionAyah]);

  useEffect(() => {
    setJumpInput(String(currentPage));
    updateState({ lastReadPage: currentPage } as any);
    if (verses.length > 0) {
      setSelectedAyah(verses[0]);
    }
  }, [currentPage]);

  const changePage = (newPage: number) => {
    const clamped = Math.max(1, Math.min(TOTAL_PAGES, newPage));
    updateState({ readerPage: clamped } as any);
  };

  const handleFinishPage = () => {
    const nextBookmarks = Array.isArray((state as any).bookmarkedPages)
      ? [...(state as any).bookmarkedPages]
      : [];
    if (!nextBookmarks.includes(currentPage)) {
      nextBookmarks.push(currentPage);
      nextBookmarks.sort((a, b) => a - b);
    }
    updateState({
      bookmarkedPages: nextBookmarks,
      readerPage: Math.min(TOTAL_PAGES, currentPage + 1),
    } as any);
    showToast(isEnglish ? `Page ${currentPage} completed` : `Halaman ${currentPage} selesai`);
  };

  const isAyahBookmarked = (a: AyahItem) => {
    const bookmarks: string[] = (state as any).bookmarkedAyahs || [];
    return bookmarks.includes(`${a.chapter}:${a.verse}`);
  };

  const toggleAyahBookmark = (a: AyahItem) => {
    const key = `${a.chapter}:${a.verse}`;
    const bookmarks: string[] = Array.isArray((state as any).bookmarkedAyahs)
      ? [...(state as any).bookmarkedAyahs]
      : [];
    const next = bookmarks.includes(key) ? bookmarks.filter(k => k !== key) : [...bookmarks, key];
    updateState({ bookmarkedAyahs: next } as any);
  };

  const isFirstVerseOfSurah = verses.some((v) => v.verse === 1);
  const showBismillah = verses.some(
    (v) => v.verse === 1 && v.chapter !== 1 && v.chapter !== 9
  );

  const filteredChapters = CHAPTERS.filter(c =>
    c.transliteration.toLowerCase().includes(surahSearch.toLowerCase()) ||
    c.name.includes(surahSearch) ||
    String(c.id).includes(surahSearch)
  );

  const activePaper = PAPER_PRESETS[paperPreset];

  return (
    <section className="reader-stage page" aria-label={isEnglish ? "Read Quran" : "Baca Al-Qur\u2019an"}>
      <div className="reader-layout">
        {/* 1. Header Mushaf (Item 5 scroll dynamics) */}
        <header className={`reader-heading ${isScrolledDown ? "is-hidden" : ""}`}>
          <div className="reader-heading-left">
            <button
              className="icon-btn"
              type="button"
              onClick={() => navigate("/quran")}
              aria-label={isEnglish ? "Book collection" : "Katalog kitab"}
            >
              <Icon name="chev-left" size={20} />
            </button>
            <div>
              <h1 className="reader-title">Al-Qur\u2019an</h1>
              <p>Juz {currentJuz}</p>
            </div>
          </div>
          <div className="reader-head-actions">
            <button
              className="icon-btn btn-menu"
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("khatmine:openSidebar"))}
              aria-label={isEnglish ? "Open sidebar" : "Buka menu samping"}
            >
              <Icon name="menu" size={19} />
            </button>
            <button
              className={`icon-btn btn-settings ${isScrolledDown ? "is-floating" : ""}`}
              type="button"
              onClick={() => setShowPrefs(true)}
              aria-label={isEnglish ? "Reading settings" : "Pengaturan bacaan"}
            >
              <Icon name="settings" size={20} />
            </button>
          </div>
        </header>

        {/* 2. Main Mushaf Card */}
        <div className="reader-main-card">
          <div className="reader-page-meta">
            <div className="reader-surah-meta">
              <span className="surah-title">{currentChapter.transliteration}</span>
              <span className="surah-edition">&middot; Hafs Madinah</span>
            </div>
            <button
              className="reader-page-picker"
              type="button"
              onClick={() => setShowNav(true)}
              aria-label={isEnglish ? "Jump to page" : "Pindah halaman"}
            >
              {currentPage} / {TOTAL_PAGES} <Icon name="chev-down" size={15} />
            </button>
          </div>

          {/* Item 11: Khatam Target Boundary Highlight */}
          {isTargetBoundary && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                padding: "8px 14px",
                marginBottom: "12px",
                background: "var(--accent-soft)",
                color: "var(--accent-text)",
                borderRadius: "999px",
                fontSize: "12px",
                fontWeight: 700,
              }}
            >
              <span>\ud83c\udfaf {isEnglish ? `Today\u2019s Target Limit (Page ${currentPage})` : `Batas Target Hari Ini (Hal. ${currentPage})`}</span>
            </div>
          )}

          <article
            className="reader-paper"
            id="readerPaper"
            dir="rtl"
            style={{
              backgroundColor: activePaper.bg,
              color: activePaper.text,
              borderColor: activePaper.border,
            }}
            onTouchStart={(e) => { const t=e.touches[0];touchStart.current=e.touches.length===1?{x:t.clientX,y:t.clientY}:null; }}
            onTouchEnd={(e) => { const a=touchStart.current,t=e.changedTouches[0];touchStart.current=null;if(!a||!t)return;const dx=t.clientX-a.x,dy=t.clientY-a.y;if(Math.abs(dx)>=55&&Math.abs(dx)>Math.abs(dy)*1.5)changePage(currentPage+(dx<0?1:-1)); }}
          >
            {isFirstVerseOfSurah && (
              <h2>\u0633\u064f\u0648\u0631\u064e\u0629\u064f {currentChapter.name}</h2>
            )}
            {showBismillah && (
              <div className="bismillah">\u0628\u0650\u0633\u0652\u0645\u0650 \u0671\u0644\u0644\u0651\u064e\u0647\u0650 \u0671\u0644\u0631\u0651\u064e\u062d\u0652\u0645\u064e\u0670\u0646\u0650 \u0671\u0644\u0631\u0651\u064e\u062d\u0650\u064a\u0645\u0650</div>
            )}

            <div
              className="ayahs"
              style={{
                fontSize: `calc(clamp(28px, 6.2vw, 36px) * ${fontScale} / 100)`,
                lineHeight: "2.45",
                textAlign: "justify",
                textJustify: "inter-word",
                wordSpacing: "2px",
              }}
            >
              {verses.map((ayah) => {
                const isMarked = selectedAyah?.chapter === ayah.chapter && selectedAyah?.verse === ayah.verse;
                return (
                  <span
                    key={`${ayah.chapter}:${ayah.verse}`}
                    className={`ayah ${isMarked ? "marked" : ""}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => { setSelectedAyah(ayah); setActionAyah(ayah); }}
                    onKeyDown={(e) => {if(e.key === "Enter" || e.key === " "){e.preventDefault();setSelectedAyah(ayah);setActionAyah(ayah);}}}
                    aria-label={`Ayat ${ayah.verse}`}
                  >
                    {ayah.textUthmani}{" "}
                    {/* Item 4: Single-Ring Ayah Badge */}
                    <span className="ayah-number">
                      {toArabicNumerals(ayah.verse)}
                    </span>{" "}
                  </span>
                );
              })}
            </div>

            <div className="reader-foot">
              {currentChapter.name} &middot; Juz {currentJuz} &middot; Hal. {currentPage}
            </div>
          </article>

          {/* Previous / Next Page Controls */}
          <div className="reader-actions icon-only">
            <button
              className="btn"
              type="button"
              disabled={currentPage <= 1}
              onClick={() => changePage(currentPage - 1)}
              aria-label={isEnglish ? "Previous page" : "Halaman sebelumnya"}
            >
              <Icon name="chev-left" size={22} />
            </button>
            <span className="reader-direction-hint">
              {isEnglish ? "Swipe between pages" : "Geser untuk berpindah halaman"}
            </span>
            <button
              className="btn"
              type="button"
              disabled={currentPage >= TOTAL_PAGES}
              onClick={() => changePage(currentPage + 1)}
              aria-label={isEnglish ? "Next page" : "Halaman berikutnya"}
            >
              <Icon name="chev-right" size={22} />
            </button>
          </div>

          {/* Item 11: Contextual Finish Button */}
          <button
            className="btn dark finish-page"
            type="button"
            onClick={handleFinishPage}
            style={{ borderRadius: "999px" }}
          >
            <Icon name="check" size={18} />{" "}
            {isTargetBoundary
              ? (isEnglish ? "Finish Today\u2019s Target" : "Selesaikan Porsi Hari Ini")
              : `${isEnglish ? "Finish this page" : "Selesai halaman ini"} ${currentPage}`}
          </button>

          <p className="reader-caption">
            {isEnglish ? "Standard Madinah 604-page layout." : "Mushaf 604 halaman standar Madinah Rasm Utsmani."}
          </p>
        </div>

        {/* Translation / Latin Section */}
        {(showTranslation || showLatin) && selectedAyah ? (
          <div className="reader-translation" id="verseDetails">
            <div className="between">
              <b>
                {isEnglish ? "Verse meaning" : "Arti ayat"} {selectedAyah.verse}
              </b>
              <span className="pill">
                Surah {selectedAyah.chapter}:{selectedAyah.verse}
              </span>
            </div>
            {showTranslation && selectedAyah.translationId && (
              <p style={{ marginTop: 12 }}>{selectedAyah.translationId}</p>
            )}
            {showLatin && selectedAyah.transliteration && (
              <p className="latin" style={{ fontStyle: "italic", marginTop: 8 }}>
                {selectedAyah.transliteration}
              </p>
            )}
          </div>
        ) : (
          <div className="reader-translation reader-translation-empty" id="verseDetails">
            <span>
              {isEnglish
                ? "Translation & Transliteration can be enabled from reading settings in the top right."
                : "Terjemahan & Latin bisa diaktifkan dari pengaturan bacaan di kanan atas."}
            </span>
          </div>
        )}
      </div>

      {/* Item 10: Ayah Action Sheet */}
      {actionAyah && (
        <AyahActionSheet
          ayah={actionAyah}
          surahName={currentChapter.transliteration}
          isBookmarked={isAyahBookmarked(actionAyah)}
          isEnglish={isEnglish}
          onClose={() => setActionAyah(null)}
          onToggleBookmark={() => toggleAyahBookmark(actionAyah)}
          onShowToast={showToast}
        />
      )}

      {/* Settings Modal: Font size, translation, latin, 4 paper presets */}
      {showPrefs && renderPortal(
        <div className="backdrop" onClick={() => setShowPrefs(false)}>
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={isEnglish ? "Reading settings" : "Pengaturan bacaan"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sheet-head">
              <h2>{isEnglish ? "Quran display" : "Tampilan Al-Qur\u2019an"}</h2>
              <button
                className="icon-btn"
                type="button"
                onClick={() => setShowPrefs(false)}
                aria-label={isEnglish ? "Close" : "Tutup"}
              >
                <Icon name="x" size={18} />
              </button>
            </div>

            {/* Item 10: 4 Paper Color Presets */}
            <div className="setting-row">
              <div>
                <b>{isEnglish ? "Mushaf Paper" : "Kertas Mushaf"}</b>
                <p>{isEnglish ? "Choose background tone" : "Pilihan warna kertas tilawah"}</p>
              </div>
              <div className="segmented" style={{ borderRadius: "999px", padding: "3px" }}>
                {(Object.keys(PAPER_PRESETS) as PaperPresetKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={paperPreset === key}
                    onClick={() => setPaperPreset(key)}
                    style={{
                      borderRadius: "999px",
                      padding: "6px 10px",
                      fontSize: "11px",
                      fontWeight: 700,
                      background: paperPreset === key ? "var(--bg-panel)" : "transparent",
                    }}
                  >
                    {PAPER_PRESETS[key].name}
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-row">
              <div>
                <b>{isEnglish ? "Show translation" : "Tampilkan terjemahan"}</b>
                <p>{isEnglish ? "Displayed separately below page" : "Muncul terpisah di bawah halaman"}</p>
              </div>
              <input
                className="switch"
                type="checkbox"
                checked={showTranslation}
                onChange={(e) => setShowTranslation(e.currentTarget.checked)}
              />
            </div>

            <div className="setting-row">
              <div>
                <b>{isEnglish ? "Show transliteration" : "Tampilkan Latin"}</b>
                <p>{isEnglish ? "Off by default" : "Default mati"}</p>
              </div>
              <input
                className="switch"
                type="checkbox"
                checked={showLatin}
                onChange={(e) => setShowLatin(e.currentTarget.checked)}
              />
            </div>

            <div className="setting-row">
              <div>
                <b>{isEnglish ? "Arabic text size" : "Ukuran teks Arab"}</b>
              </div>
              <div className="segmented" style={{ borderRadius: "999px", padding: "3px" }}>
                {[95, 105, 120].map((sz, i) => (
                  <button
                    key={sz}
                    type="button"
                    aria-pressed={fontScale === sz}
                    onClick={() => setFontScale(sz)}
                    style={{ borderRadius: "999px" }}
                  >
                    {["A\u2212", "A", "A+"][i]}
                  </button>
                ))}
              </div>
            </div>

            <button
              className="btn dark full mt20"
              type="button"
              onClick={() => setShowPrefs(false)}
              style={{ borderRadius: "999px" }}
            >
              {isEnglish ? "Done" : "Selesai"}
            </button>
          </div>
        </div>
      )}

      {/* 3-Segment Navigation Modal: Page / Surah / Juz */}
      {showNav && renderPortal(
        <div className="backdrop" onClick={() => setShowNav(false)}>
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={isEnglish ? "Quran Index" : "Indeks Al-Qur\u2019an"}
            onClick={(e) => e.stopPropagation()}
            style={{ maxHeight: "85vh" }}
          >
            <div className="sheet-head">
              <h2>{isEnglish ? "Jump to Content" : "Pindah Bacaan"}</h2>
              <button
                className="icon-btn"
                type="button"
                onClick={() => setShowNav(false)}
                aria-label={isEnglish ? "Close" : "Tutup"}
              >
                <Icon name="x" size={18} />
              </button>
            </div>

            {/* 3-Segment Selector */}
            <div className="segmented" style={{ marginBottom: "16px", borderRadius: "999px", padding: "4px" }}>
              <button
                type="button"
                aria-pressed={navTab === "page"}
                onClick={() => setNavTab("page")}
                style={{ borderRadius: "999px" }}
              >
                {isEnglish ? "Page" : "Halaman"}
              </button>
              <button
                type="button"
                aria-pressed={navTab === "surah"}
                onClick={() => setNavTab("surah")}
                style={{ borderRadius: "999px" }}
              >
                {isEnglish ? "Surah" : "Surah"}
              </button>
              <button
                type="button"
                aria-pressed={navTab === "juz"}
                onClick={() => setNavTab("juz")}
                style={{ borderRadius: "999px" }}
              >
                Juz
              </button>
            </div>

            {navTab === "page" && (
              <div>
                <label className="field" htmlFor="readerJump">
                  {isEnglish ? "Page number (1\u2013604)" : "Nomor halaman (1\u2013604)"}
                  <input
                    id="readerJump"
                    className="input"
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="604"
                    value={jumpInput}
                    onChange={(e) => setJumpInput(e.currentTarget.value)}
                    style={{ borderRadius: "12px" }}
                  />
                </label>
                <button
                  className="btn dark full mt12"
                  type="button"
                  style={{ borderRadius: "999px" }}
                  onClick={() => {
                    const p = parseInt(jumpInput, 10);
                    if (p >= 1 && p <= 604) {
                      changePage(p);
                      setShowNav(false);
                    }
                  }}
                >
                  {isEnglish ? "Open page" : "Buka halaman"}
                </button>
              </div>
            )}

            {navTab === "surah" && (
              <div>
                <input
                  type="search"
                  className="input"
                  placeholder={isEnglish ? "Search surah..." : "Cari surah..."}
                  value={surahSearch}
                  onChange={(e) => setSurahSearch(e.currentTarget.value)}
                  style={{ marginBottom: "10px", borderRadius: "12px" }}
                />
                <div style={{ maxHeight: "350px", overflowY: "auto", display: "grid", gap: "6px" }}>
                  {filteredChapters.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      className="result-item"
                      onClick={() => {
                        changePage(ch.startPage || 1);
                        setShowNav(false);
                      }}
                      style={{ borderRadius: "12px" }}
                    >
                      <div>
                        <b>{ch.id}. {ch.transliteration}</b>
                        <small>{ch.translation} &middot; {ch.totalVerses} ayat</small>
                      </div>
                      <span style={{ fontFamily: "serif", fontSize: "16px" }}>{ch.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {navTab === "juz" && (
              <div style={{ maxHeight: "400px", overflowY: "auto", display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "8px" }}>
                {Array.from({ length: 30 }, (_, i) => i + 1).map((juzNo) => {
                  const juzStart = [1, 22, 42, 62, 82, 102, 122, 142, 162, 182, 202, 222, 242, 262, 282, 302, 322, 342, 362, 382, 402, 422, 442, 462, 482, 502, 522, 542, 562, 582][juzNo - 1] || 1;
                  return (
                    <button
                      key={juzNo}
                      type="button"
                      className="result-item"
                      onClick={() => {
                        changePage(juzStart);
                        setShowNav(false);
                      }}
                      style={{ borderRadius: "12px" }}
                    >
                      <b>Juz {juzNo}</b>
                      <small>Hal. {juzStart}</small>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default ReaderPage;
