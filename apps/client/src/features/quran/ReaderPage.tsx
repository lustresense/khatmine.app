import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { Icon } from "../../shared/components/ui/Icon";
import { getPageVerses, getChapterMeta, TOTAL_PAGES, type AyahItem } from "@khatmine/domain";

export const ReaderPage: React.FC = () => {
  const { state, updateState, lang } = useKhatmine();
  const navigate = useNavigate();

  const currentPage = Math.max(1, Math.min(TOTAL_PAGES, (state as any).readerPage || 1));
  const verses = getPageVerses(currentPage);

  const firstVerse = verses[0] || { chapter: 1, verse: 1 };
  const currentChapter = getChapterMeta(firstVerse.chapter) || {
    id: 1,
    name: "الفاتحة",
    transliteration: "Al-Fatihah",
    translation: "Pembukaan",
  };

  const [fontSize, setFontSize] = useState<"normal" | "large" | "xlarge">("normal");
  const [showSettings, setShowSettings] = useState(false);
  const [selectedAyah, setSelectedAyah] = useState<AyahItem | null>(null);
  const [pageInput, setPageInput] = useState(String(currentPage));

  useEffect(() => {
    setPageInput(String(currentPage));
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
    normal: "clamp(1.45rem, 4vw, 1.95rem)",
    large: "clamp(1.7rem, 4.8vw, 2.25rem)",
    xlarge: "clamp(1.95rem, 5.5vw, 2.6rem)",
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
        padding: "calc(12px + env(safe-area-inset-top, 0px)) 16px calc(24px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      {/* 1. Header Mushaf Minimalis */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          paddingBottom: "10px",
          borderBottom: "1px solid var(--border, #D3DDB8)",
          fontSize: "0.9rem",
          fontWeight: 600,
          opacity: 0.9,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            type="button"
            className="ibtn"
            onClick={() => navigate("/quran")}
            style={{ width: "36px", height: "36px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}
            title={isEnglish ? "Back to Quran Hub" : "Kembali ke Pusat Quran"}
          >
            <Icon name="chev-left" size={20} />
          </button>
          <span>{currentChapter.transliteration}</span>
          <span style={{ opacity: 0.4 }}>|</span>
          <span dir="rtl" style={{ fontFamily: "'Amiri', serif", fontSize: "1.05rem" }}>
            {currentChapter.name}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ opacity: 0.8 }}>Halaman {currentPage}</span>
          <button
            type="button"
            onClick={toggleBookmark}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "6px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: isBookmarked ? "#d97706" : "inherit",
              minWidth: "44px",
              minHeight: "44px",
            }}
            title={isBookmarked ? "Hapus Penanda" : "Tandai Halaman"}
          >
            <Icon name={isBookmarked ? "star-filled" : "star"} size={20} />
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
          margin: "14px 0",
          background: "var(--bg-panel, #FBFCF1)",
          borderRadius: "16px",
          border: "1px solid var(--border, #D3DDB8)",
          padding: "22px 18px",
          boxShadow: "0 2px 12px rgba(0,0,0,0.03)",
        }}
      >
        {/* Basmalah pembuka surah */}
        {verses.some((v) => v.verse === 1 && v.chapter !== 1 && v.chapter !== 9) && (
          <div
            dir="rtl"
            style={{
              textAlign: "center",
              fontFamily: "'Amiri', 'Traditional Arabic', serif",
              fontSize: "1.65rem",
              marginBottom: "1.25rem",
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
            lineHeight: "2.45",
            wordSpacing: "3px",
          }}
        >
          {verses.map((ayah) => (
            <span
              key={`${ayah.chapter}:${ayah.verse}`}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedAyah(ayah)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setSelectedAyah(ayah);
              }}
              style={{
                cursor: "pointer",
                padding: "2px 4px",
                borderRadius: "4px",
                display: "inline",
                WebkitTapHighlightColor: "rgba(62,122,71,0.25)",
                transition: "background 0.15s ease",
              }}
              className="mushaf-ayah-interactive"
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
          paddingTop: "10px",
          borderTop: "1px solid var(--border, #D3DDB8)",
          fontSize: "0.85rem",
        }}
      >
        <button
          className="btn"
          type="button"
          disabled={currentPage <= 1}
          onClick={() => changePage(currentPage - 1)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            minHeight: "44px",
            padding: "8px 16px",
            borderRadius: "10px",
            fontSize: "0.85rem",
          }}
        >
          <Icon name="chev-left" size={16} />
          {isEnglish ? "Prev" : "Sebelumnya"}
        </button>

        <span style={{ opacity: 0.8, fontWeight: 600 }}>
          {currentPage} / {TOTAL_PAGES}
        </span>

        <button
          className="btn"
          type="button"
          disabled={currentPage >= TOTAL_PAGES}
          onClick={() => changePage(currentPage + 1)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            minHeight: "44px",
            padding: "8px 16px",
            borderRadius: "10px",
            fontSize: "0.85rem",
          }}
        >
          {isEnglish ? "Next" : "Berikutnya"}
          <Icon name="chev-right" size={16} />
        </button>
      </footer>

      {/* 4. Floating AssistiveTouch Button (iPhone Style) */}
      <div
        style={{
          position: "fixed",
          bottom: "calc(22px + env(safe-area-inset-bottom, 0px))",
          right: "20px",
          zIndex: 9999,
        }}
      >
        <button
          type="button"
          onClick={() => setShowSettings(!showSettings)}
          aria-label="Pengaturan Mushaf"
          style={{
            width: "52px",
            height: "52px",
            borderRadius: "50%",
            background: "rgba(30, 43, 34, 0.85)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            border: "1px solid rgba(255, 255, 255, 0.3)",
            boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            outline: "none",
            touchAction: "manipulation",
          }}
        >
          <Icon name="sliders" size={22} />
        </button>

        {/* 5. Pop-Up Settings Menu */}
        {showSettings && (
          <div
            style={{
              position: "absolute",
              bottom: "64px",
              right: "0",
              width: "270px",
              background: "var(--bg-panel, #FBFCF1)",
              border: "1px solid var(--border, #D3DDB8)",
              borderRadius: "16px",
              boxShadow: "0 12px 35px rgba(0,0,0,0.2)",
              padding: "16px",
              color: "var(--text, #1E2B22)",
              fontSize: "0.9rem",
              zIndex: 10000,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "12px",
                borderBottom: "1px solid var(--border, #eee)",
                paddingBottom: "8px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 700 }}>
                <Icon name="sliders" size={16} />
                <span>Pengaturan Mushaf</span>
              </div>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                style={{ background: "none", border: "none", cursor: "pointer", padding: "4px", display: "flex" }}
              >
                <Icon name="x" size={18} />
              </button>
            </div>

            {/* Lompat Halaman */}
            <div style={{ marginBottom: "14px" }}>
              <label style={{ fontSize: "0.8rem", opacity: 0.8, display: "block", marginBottom: "6px" }}>
                Lompat ke Halaman (1–604):
              </label>
              <div style={{ display: "flex", gap: "6px" }}>
                <input
                  type="number"
                  min="1"
                  max="604"
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  style={{
                    flex: 1,
                    padding: "8px 10px",
                    borderRadius: "8px",
                    border: "1px solid var(--border, #ccc)",
                    fontSize: "0.9rem",
                  }}
                />
                <button
                  type="button"
                  className="btn ink"
                  onClick={() => {
                    const p = parseInt(pageInput, 10);
                    if (p >= 1 && p <= 604) {
                      changePage(p);
                      setShowSettings(false);
                    }
                  }}
                  style={{ padding: "8px 12px", fontSize: "0.85rem", minHeight: "40px" }}
                >
                  <Icon name="book-open" size={16} />
                </button>
              </div>
            </div>

            {/* Ukuran Font Arab */}
            <div style={{ marginBottom: "14px" }}>
              <label style={{ fontSize: "0.8rem", opacity: 0.8, display: "block", marginBottom: "6px" }}>
                Ukuran Huruf Arab:
              </label>
              <div style={{ display: "flex", gap: "4px" }}>
                <button
                  type="button"
                  className={`btn ${fontSize === "normal" ? "ink" : ""}`}
                  onClick={() => setFontSize("normal")}
                  style={{ flex: 1, padding: "6px", fontSize: "0.8rem", minHeight: "36px" }}
                >
                  Normal
                </button>
                <button
                  type="button"
                  className={`btn ${fontSize === "large" ? "ink" : ""}`}
                  onClick={() => setFontSize("large")}
                  style={{ flex: 1, padding: "6px", fontSize: "0.8rem", minHeight: "36px" }}
                >
                  Besar
                </button>
                <button
                  type="button"
                  className={`btn ${fontSize === "xlarge" ? "ink" : ""}`}
                  onClick={() => setFontSize("xlarge")}
                  style={{ flex: 1, padding: "6px", fontSize: "0.8rem", minHeight: "36px" }}
                >
                  Ekstra
                </button>
              </div>
            </div>

            {/* Aksi Tambahan */}
            <div style={{ borderTop: "1px solid var(--border, #eee)", paddingTop: "10px", display: "flex", flexDirection: "column", gap: "8px" }}>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  toggleBookmark();
                  setShowSettings(false);
                }}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "8px 12px",
                  fontSize: "0.85rem",
                  minHeight: "40px",
                }}
              >
                <Icon name={isBookmarked ? "star-filled" : "star"} size={16} />
                <span>{isBookmarked ? "Hapus Penanda Halaman Ini" : "Tandai Halaman Ini"}</span>
              </button>

              <button
                type="button"
                className="btn"
                onClick={() => navigate("/quran")}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "8px 12px",
                  fontSize: "0.85rem",
                  minHeight: "40px",
                }}
              >
                <Icon name="book" size={16} />
                <span>Katalog Surah & Book List</span>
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
            background: "rgba(0, 0, 0, 0.45)",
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
              boxShadow: "0 -6px 30px rgba(0,0,0,0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "14px",
              }}
            >
              <span
                className="badge"
                style={{
                  padding: "4px 10px",
                  borderRadius: "6px",
                  background: "var(--accent-soft, #DDE8C4)",
                  color: "var(--accent-text, #2B6436)",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                }}
              >
                Surah {selectedAyah.chapter}:{selectedAyah.verse}
              </span>
              <button
                type="button"
                onClick={() => setSelectedAyah(null)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "6px",
                  display: "flex",
                  minWidth: "44px",
                  minHeight: "44px",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                aria-label="Tutup"
              >
                <Icon name="x" size={20} />
              </button>
            </div>

            <p
              dir="rtl"
              style={{
                fontSize: "1.65rem",
                lineHeight: "2.3",
                fontFamily: "'Amiri', serif",
                marginBottom: "14px",
                textAlign: "right",
              }}
            >
              {selectedAyah.textUthmaniNumbered}
            </p>

            {selectedAyah.transliteration && (
              <p style={{ fontStyle: "italic", fontSize: "0.95rem", opacity: 0.85, marginBottom: "8px", lineHeight: "1.5" }}>
                {selectedAyah.transliteration}
              </p>
            )}

            {selectedAyah.translationId && (
              <p style={{ fontSize: "1rem", lineHeight: "1.6", margin: 0, color: "var(--text, #1E2B22)" }}>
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
