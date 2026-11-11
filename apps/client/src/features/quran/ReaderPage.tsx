import "./reader.css";
import { createPortal } from "preact/compat";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "../../shared/components/ui/Icon";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { useScrollDirection } from "./useScrollDirection";
import {
  getPageVerses,
  getChapterMeta,
  getJuzNumber,
  toArabicNumerals,
  TOTAL_PAGES,
  type AyahItem,
} from "@khatmine/domain";

const renderPortal = (children: React.ReactNode) => {
  if (typeof document !== "undefined" && document.body) {
    return createPortal(children, document.body);
  }
  return children;
};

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
  const [showPrefs, setShowPrefs] = useState(false);
  const [showNav, setShowNav] = useState(false);
  const [jumpInput, setJumpInput] = useState(String(currentPage));

  // Device-only display preferences.
  const [prefs] = useState(() => {
    try { return JSON.parse(localStorage.getItem(khatmine-reader-display) || {}); }
    catch { return {}; }
  });
  const [showTranslation, setShowTranslation] = useState(prefs.showTranslation !== false);
  const [showLatin, setShowLatin] = useState(prefs.showLatin === true);
  const [fontScale, setFontScale] = useState<number>([95, 105, 120].includes(prefs.fontScale) ? prefs.fontScale : 100);
  const touchStart = useRef<{x:number;y:number} | null>(null);
  const scrollDir = useScrollDirection();
  const isScrolledDown = scrollDir === "down";

  useEffect(() => {
    try { localStorage.setItem(khatmine-reader-display, JSON.stringify({showTranslation,showLatin,fontScale})); } catch {}
  }, [showTranslation,showLatin,fontScale]);

  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (showPrefs || showNav || e.altKey || e.ctrlKey || e.metaKey ||
          (e.target instanceof Element && e.target.closest(input,select,textarea,button,[contenteditable=true],[role=dialog]))) return;
      if (e.key === ArrowRight || e.key === ArrowLeft) {
        e.preventDefault();
        updateState({readerPage: Math.max(1,Math.min(TOTAL_PAGES,currentPage+(e.key === ArrowRight?1:-1)))});
      }
    };
    window.addEventListener(keydown,handle);
    return () => window.removeEventListener(keydown,handle);
  },[currentPage,showPrefs,showNav,updateState]);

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
  };

  const isFirstVerseOfSurah = verses.some((v) => v.verse === 1);
  const showBismillah = verses.some(
    (v) => v.verse === 1 && v.chapter !== 1 && v.chapter !== 9
  );

  return (
    <section className="reader-stage page" aria-label={isEnglish ? "Read Quran" : "Baca Al-Qur’an"}>
      <div className="reader-layout">
        {/* 1. Header Mushaf */}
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
              <h1 className="reader-title">Al-Qur’an</h1>
              <p>
                Juz {currentJuz}
              </p>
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

          <article className="reader-paper" id="readerPaper" dir="rtl"
            onTouchStart={(e) => { const t=e.touches[0];touchStart.current=e.touches.length===1?{x:t.clientX,y:t.clientY}:null; }}
            onTouchEnd={(e) => { const a=touchStart.current,t=e.changedTouches[0];touchStart.current=null;if(!a||!t)return;const dx=t.clientX-a.x,dy=t.clientY-a.y;if(Math.abs(dx)>=55&&Math.abs(dx)>Math.abs(dy)*1.5)changePage(currentPage+(dx<0?1:-1)); }}>

            {isFirstVerseOfSurah && (
              <h2>سُورَةُ {currentChapter.name}</h2>
            )}
            {showBismillah && (
              <div className="bismillah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>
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
                const isMarked =
                  selectedAyah?.chapter === ayah.chapter &&
                  selectedAyah?.verse === ayah.verse;
                return (
                  <span
                    key={`${ayah.chapter}:${ayah.verse}`}
                    className={`ayah ${isMarked ? "marked" : ""}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedAyah(ayah)}
                    onKeyDown={(e) => {if(e.key === "Enter" || e.key === " "){e.preventDefault();setSelectedAyah(ayah);}}}
                    aria-label={`Ayat ${ayah.verse}`}
                  >
                    {ayah.textUthmani}{" "}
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

          {/* Finish Page Button */}
          <button
            className="btn dark finish-page"
            type="button"
            onClick={handleFinishPage}
          >
            <Icon name="check" size={18} />{" "}
            {isEnglish ? "Finish this page" : "Selesai halaman ini"} {currentPage}
          </button>

          <p className="reader-caption">
            {isEnglish
              ? "Standard Madinah 604-page layout."
              : "Mushaf 604 halaman standar Madinah Rasm Utsmani."}
          </p>
        </div>

        {/* 3. Translation / Latin Section BELOW the Card */}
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

      {/* Settings Modal (readerPrefs) */}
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
              <h2>{isEnglish ? "Quran display" : "Tampilan Al-Qur’an"}</h2>
              <button
                className="icon-btn"
                type="button"
                onClick={() => setShowPrefs(false)}
                aria-label={isEnglish ? "Close" : "Tutup"}
              >
                <Icon name="x" size={18} />
              </button>
            </div>

            <div className="setting-row">
              <div>
                <b>{isEnglish ? "Show translation" : "Tampilkan terjemahan"}</b>
                <p>{isEnglish ? "Displayed separately below the page" : "Muncul terpisah di bawah halaman"}</p>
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
              <div className="segmented">
                <button
                  type="button"
                  aria-pressed={fontScale === 95}
                  onClick={() => setFontScale(95)}
                >
                  A−
                </button>
                <button
                  type="button"
                  aria-pressed={fontScale === 105}
                  onClick={() => setFontScale(105)}
                >
                  A
                </button>
                <button
                  type="button"
                  aria-pressed={fontScale === 120}
                  onClick={() => setFontScale(120)}
                >
                  A+
                </button>
              </div>
            </div>

            <button
              className="btn dark full mt20"
              type="button"
              onClick={() => setShowPrefs(false)}
            >
              {isEnglish ? "Done" : "Selesai"}
            </button>
          </div>
        </div>
      )}

      {/* Jump Page Modal (readerNav) */}
      {showNav && renderPortal(
        <div className="backdrop" onClick={() => setShowNav(false)}>
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={isEnglish ? "Go to page" : "Buka halaman"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sheet-head">
              <h2>{isEnglish ? "Go to page" : "Buka halaman"}</h2>
              <button
                className="icon-btn"
                type="button"
                onClick={() => setShowNav(false)}
                aria-label={isEnglish ? "Close" : "Tutup"}
              >
                <Icon name="x" size={18} />
              </button>
            </div>

            <label className="field" htmlFor="readerJump">
              {isEnglish ? "Page number (1–604)" : "Nomor halaman (1–604)"}
              <input
                id="readerJump"
                className="input"
                type="number"
                inputMode="numeric"
                min="1"
                max="604"
                value={jumpInput}
                onChange={(e) => setJumpInput(e.currentTarget.value)}
              />
            </label>

            <button
              className="btn dark full mt12"
              type="button"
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
        </div>
      )}
    </section>
  );
};

export default ReaderPage;
