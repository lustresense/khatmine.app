import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { getPageVerses, getChapterMeta, TOTAL_PAGES, type AyahItem } from "@khatmine/domain";

export const ReaderPage: React.FC = () => {
  const { state, updateState, lang } = useKhatmine();
  const navigate = useNavigate();

  const currentPage = Math.max(1, Math.min(TOTAL_PAGES, (state as any).readerPage || 1));
  const verses = getPageVerses(currentPage);

  // First verse determines surah info
  const firstVerse = verses[0] || { chapter: 1, verse: 1 };
  const currentChapter = getChapterMeta(firstVerse.chapter) || { id: 1, name: "الفاتحة", transliteration: "Al-Fatihah", translation: "Pembukaan" };

  // UI States
  const [fontSize, setFontSize] = useState<"normal" | "large" | "xlarge">("normal");
  const [showSettings, setShowSettings] = useState(false);
  const [selectedAyah, setSelectedAyah] = useState<AyahItem | null>(null);
  const [pageInput, setPageInput] = useState(String(currentPage));

  useEffect(() => {
    setPageInput(String(currentPage));
    // Record last read page
    updateState({ lastReadPage: currentPage } as any);
  }, [currentPage]);

  const changePage = (newPage: number) => {
    const clamped = Math.max(1, Math.min(TOTAL_PAGES, newPage));
    updateState({ readerPage: clamped } as any);
  };

  const bookmarks: number[] = Array.isArray((state as any).bookmarkedPages)
    ? (state as any).bookmarkedPages
    : [];
  const isBookmarked = bookmarks.includes(currentPage);

  const toggleBookmark = () => {
    const nextBookmarks = isBookmarked
      ? bookmarks.filter((p) => p !== currentPage)
      : [...bookmarks, currentPage].sort((a, b) => a - b);
    updateState({ bookmarkedPages: nextBookmarks } as any);
  };

  const isEnglish = lang === "en";

  const fontSizes = {
    normal: "clamp(1.4rem, 4vw, 1.85rem)",
    large: "clamp(1.65rem, 4.5vw, 2.15rem)",
    xlarge: "clamp(1.9rem, 5vw, 2.5rem)",
  };

  return (
    <div
      className="mushaf-screen"
      style={{
        position: "relative",
        minHeight: "100vh",
        width: "100%",
        maxWidth: "100vw",
        overflowX: "hidden",
        background: "var(--bg-app, #F1F3DC)",
        color: "var(--text, #1E2B22)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxSizing: "border-box",
        padding: "calc(10px + env(safe-area-inset-top, 0px)) 16px calc(24px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      {/* 1. Header Mushaf Minimalis */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          paddingBottom: "8px",
          borderBottom: "1px solid var(--border, #D3DDB8)",
          fontSize: "0.85rem",
          fontWeight: 600,
          opacity: 0.85,
        }}
      >
        <div>
          <span>{currentChapter.transliteration}</span>
          <span style={{ margin: "0 6px" }}>·</span>
          <span dir="rtl" style={{ fontFamily: "'Amiri', serif" }}>{currentChapter.name}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span>Halaman {currentPage}</span>
          <button
            type="button"
            onClick={toggleBookmark}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "1.1rem",
              color: isBookmarked ? "#d97706" : "inherit",
              padding: "2px 4px",
            }}
            title="Tandai Halaman Ini"
          >
            {isBookmarked ? "★" : "☆"}
          </button>
        </div>
      </header>

      {/* 2. Lembar Mushaf Murni Teks Arab */}
      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          margin: "16px 0",
          background: "var(--bg-panel, #FBFCF1)",
          borderRadius: "16px",
          border: "1px solid var(--border, #D3DDB8)",
          padding: "20px 16px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.03)",
        }}
      >
        {/* Basmalah jika awal surah (kecuali At-Taubah & Al-Fatihah yg sdh ada di ayat 1) */}
        {verses.some((v) => v.verse === 1 && v.chapter !== 1 && v.chapter !== 9) && (
          <div
            dir="rtl"
            style={{
              textAlign: "center",
              fontFamily: "'Amiri', 'Traditional Arabic', serif",
              fontSize: "1.6rem",
              marginBottom: "1rem",
              color: "var(--accent-text, #2B6436)",
            }}
          >
            بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
          </div>
        )}

        <div
          dir="rtl"
          style={{
            textAlign: "justify",
            textJustify: "kashida",
            fontFamily: "'Amiri', 'Traditional Arabic', serif",
            fontSize: fontSizes[fontSize],
            lineHeight: "2.4",
            wordSpacing: "4px",
          }}
        >
          {verses.map((ayah) => (
            <span
              key={`${ayah.chapter}:${ayah.verse}`}
              onClick={() => setSelectedAyah(ayah)}
              style={{
                cursor: "pointer",
                padding: "2px 2px",
                borderRadius: "4px",
                transition: "background 0.2s",
                display: "inline",
              }}
              className="mushaf-ayah-span"
              title={`Klik untuk arti Surah ${ayah.chapter}:${ayah.verse}`}
            >
              {ayah.textUthmaniNumbered}{" "}
            </span>
          ))}
        </div>
      </main>

      {/* 3. Footer Navigasi Halaman */}
      <footer
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          paddingTop: "8px",
          borderTop: "1px solid var(--border, #D3DDB8)",
          fontSize: "0.85rem",
        }}
      >
        <button
          className="btn"
          type="button"
          disabled={currentPage <= 1}
          onClick={() => changePage(currentPage - 1)}
          style={{ padding: "6px 14px", borderRadius: "8px", fontSize: "0.85rem" }}
        >
          {isEnglish ? "← Prev" : "← Hal Sebelumnya"}
        </button>

        <span style={{ opacity: 0.75, fontWeight: 500 }}>
          {currentPage} / {TOTAL_PAGES}
        </span>

        <button
          className="btn"
          type="button"
          disabled={currentPage >= TOTAL_PAGES}
          onClick={() => changePage(currentPage + 1)}
          style={{ padding: "6px 14px", borderRadius: "8px", fontSize: "0.85rem" }}
        >
          {isEnglish ? "Next →" : "Hal Berikutnya →"}
        </button>
      </footer>

      {/* 4. Floating AssistiveTouch Button (iPhone Style) */}
      <div
        style={{
          position: "fixed",
          bottom: "calc(20px + env(safe-area-inset-bottom, 0px))",
          right: "20px",
          zIndex: 9999,
        }}
      >
        <button
          type="button"
          onClick={() => setShowSettings(!showSettings)}
          aria-label="Pengaturan Mushaf"
          style={{
            width: "48px",
            height: "48px",
            borderRadius: "50%",
            background: "rgba(30, 43, 34, 0.75)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            border: "1px solid rgba(255, 255, 255, 0.3)",
            boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            outline: "none",
            transition: "transform 0.15s ease",
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
        </button>

        {/* 5. Pop-Up Settings (AssistiveTouch Menu) */}
        {showSettings && (
          <div
            style={{
              position: "absolute",
              bottom: "60px",
              right: "0",
              width: "260px",
              background: "var(--bg-panel, #FBFCF1)",
              border: "1px solid var(--border, #D3DDB8)",
              borderRadius: "16px",
              boxShadow: "0 10px 30px rgba(0,0,0,0.18)",
              padding: "16px",
              color: "var(--text, #1E2B22)",
              fontSize: "0.9rem",
              zIndex: 10000,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", borderBottom: "1px solid var(--border, #eee)", paddingBottom: "6px" }}>
              <b>Pengaturan Mushaf</b>
              <button type="button" onClick={() => setShowSettings(false)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.1rem" }}>✕</button>
            </div>

            {/* Lompat Halaman */}
            <div style={{ marginBottom: "12px" }}>
              <label style={{ fontSize: "0.8rem", opacity: 0.8, display: "block", marginBottom: "4px" }}>Lompat ke Halaman:</label>
              <div style={{ display: "flex", gap: "6px" }}>
                <input
                  type="number"
                  min="1"
                  max="604"
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  style={{ width: "100%", padding: "4px 8px", borderRadius: "6px", border: "1px solid var(--border, #ccc)" }}
                />
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    const p = parseInt(pageInput, 10);
                    if (p >= 1 && p <= 604) changePage(p);
                  }}
                  style={{ padding: "4px 10px", fontSize: "0.8rem" }}
                >
                  Buka
                </button>
              </div>
            </div>

            {/* Ukuran Font Arab */}
            <div style={{ marginBottom: "12px" }}>
              <label style={{ fontSize: "0.8rem", opacity: 0.8, display: "block", marginBottom: "4px" }}>Ukuran Huruf:</label>
              <div style={{ display: "flex", gap: "4px" }}>
                <button type="button" className={`btn ${fontSize === "normal" ? "ink" : ""}`} onClick={() => setFontSize("normal")} style={{ flex: 1, padding: "4px", fontSize: "0.8rem" }}>Normal</button>
                <button type="button" className={`btn ${fontSize === "large" ? "ink" : ""}`} onClick={() => setFontSize("large")} style={{ flex: 1, padding: "4px", fontSize: "0.8rem" }}>Besar</button>
                <button type="button" className={`btn ${fontSize === "xlarge" ? "ink" : ""}`} onClick={() => setFontSize("xlarge")} style={{ flex: 1, padding: "4px", fontSize: "0.8rem" }}>Ekstra</button>
              </div>
            </div>

            {/* Tombol Aksi */}
            <div style={{ borderTop: "1px solid var(--border, #eee)", paddingTop: "10px", display: "flex", flexDirection: "column", gap: "6px" }}>
              <button
                type="button"
                className="btn"
                onClick={toggleBookmark}
                style={{ width: "100%", textAlign: "left", padding: "6px 10px", fontSize: "0.85rem" }}
              >
                {isBookmarked ? "★ Hapus Penanda Hal Ini" : "☆ Tandai Halaman Ini"}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => navigate("/quran")}
                style={{ width: "100%", textAlign: "left", padding: "6px 10px", fontSize: "0.85rem" }}
              >
                📖 Buka Katalog Surah / Book List
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 6. Drawer Terjemahan Terpisah (Muncul Saat Ayat Di-tap) */}
      {selectedAyah && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.4)",
            zIndex: 10001,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
          }}
          onClick={() => setSelectedAyah(null)}
        >
          <div
            style={{
              background: "var(--bg-panel, #FBFCF1)",
              borderTopLeftRadius: "20px",
              borderTopRightRadius: "20px",
              padding: "20px",
              maxHeight: "70vh",
              overflowY: "auto",
              boxShadow: "0 -4px 25px rgba(0,0,0,0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <span className="badge" style={{ padding: "4px 8px", borderRadius: "6px", background: "var(--accent-soft, #DDE8C4)", color: "var(--accent-text, #2B6436)", fontWeight: 600 }}>
                Surah {selectedAyah.chapter}:{selectedAyah.verse}
              </span>
              <button type="button" onClick={() => setSelectedAyah(null)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.2rem" }}>✕</button>
            </div>

            <p dir="rtl" style={{ fontSize: "1.6rem", lineHeight: "2.2", fontFamily: "'Amiri', serif", marginBottom: "12px", textAlign: "right" }}>
              {selectedAyah.textUthmaniNumbered}
            </p>

            {selectedAyah.transliteration && (
              <p style={{ fontStyle: "italic", fontSize: "0.95rem", opacity: 0.85, marginBottom: "8px" }}>
                {selectedAyah.transliteration}
              </p>
            )}

            {selectedAyah.translationId && (
              <p style={{ fontSize: "1rem", lineHeight: "1.5", margin: 0, color: "var(--text, #1E2B22)" }}>
                {selectedAyah.translationId}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReaderPage;
