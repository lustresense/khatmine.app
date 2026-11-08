import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { Icon } from "../../shared/components/ui/Icon";
import {
  getPageVerses,
  getChapterMeta,
  getJuzNumber,
  toArabicNumerals,
  TOTAL_PAGES,
  type AyahItem,
} from "@khatmine/domain";

// Ornamen Bunga Nomor Ayat Ala Azkar (Rosette 8-Point Gold Floral Badge)
const AyahRosette: React.FC<{ number: number; isSelected?: boolean }> = ({ number, isSelected = false }) => {
  const digits = toArabicNumerals(number);
  return (
    <span
      className="mushaf-ayah-rosette"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        verticalAlign: "middle",
        margin: "0 4px",
        position: "relative",
        width: "28px",
        height: "28px",
        userSelect: "none",
        flexShrink: 0,
      }}
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: "block" }}
      >
        {/* Ornamen Kelopak 8 Bunga Khas Mushaf Standar */}
        <path
          d="M18 1.5 C20 1.5 21.5 3.5 23 4.2 C24.8 5 27 4.8 28.5 6 C30 7.3 30.5 9.5 31.5 11 C32.5 12.8 34.5 14.5 34.5 16.5 C34.5 18.5 32.5 20.2 31.5 22 C30.5 23.5 30 25.7 28.5 27 C27 28.2 24.8 28 23 28.8 C21.5 29.5 20 31.5 18 31.5 C16 31.5 14.5 29.5 13 28.8 C11.2 28 9 28.2 7.5 27 C6 25.7 5.5 23.5 4.5 22 C3.5 20.2 1.5 18.5 1.5 16.5 C1.5 14.5 3.5 12.8 4.5 11 C5.5 9.5 6 7.3 7.5 6 C9 4.8 11.2 5 13 4.2 C14.5 3.5 16 1.5 18 1.5 Z"
          fill={isSelected ? "#C8DFBD" : "#E4D1AF"}
          stroke={isSelected ? "#2B6436" : "#8C6839"}
          strokeWidth="1.2"
        />
        <circle
          cx="18"
          cy="16.5"
          r="10.5"
          fill={isSelected ? "#FBFCF1" : "#FAF3E6"}
          stroke={isSelected ? "#2B6436" : "#8C6839"}
          strokeWidth="0.8"
        />
      </svg>
      {/* Angka Arab Asli di Tengah Rosette */}
      <span
        style={{
          position: "absolute",
          top: "47%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          fontFamily: "'UthmanicHafs', 'AmiriQuran', 'Amiri', serif",
          fontSize: digits.length > 2 ? "10px" : "11px",
          fontWeight: 700,
          color: isSelected ? "#1E2B22" : "#4A3419",
          lineHeight: 1,
          textAlign: "center",
        }}
      >
        {digits}
      </span>
    </span>
  );
};

export const ReaderPage: React.FC = () => {
  const { state, updateState, lang } = useKhatmine();
  const navigate = useNavigate();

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
    setSelectedAyah(null);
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
    normal: "clamp(1.48rem, 4.4vw, 1.95rem)",
    large: "clamp(1.72rem, 5.1vw, 2.25rem)",
    xlarge: "clamp(1.98rem, 5.9vw, 2.65rem)",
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
        padding: "calc(10px + env(safe-area-inset-top, 0px)) 12px calc(24px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      {/* 1. Header Minimalis Plek Format Azkar: [<] [Bagian X | Surah | Hal] [Bookmark] [...] */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "6px 8px 12px 8px",
          borderBottom: "1px solid var(--border, #D3DDB8)",
          fontSize: "0.9rem",
          fontWeight: 600,
          background: "transparent",
        }}
      >
        {/* Tombol Back */}
        <button
          type="button"
          className="ibtn"
          onClick={() => navigate("/quran")}
          style={{
            width: "44px",
            height: "44px",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--bg-panel, #FBFCF1)",
            border: "1px solid var(--border, #D3DDB8)",
            cursor: "pointer",
          }}
          title={isEnglish ? "Back to Quran Hub" : "Kembali ke Pusat Quran"}
        >
          <Icon name="chev-left" size={20} />
        </button>

        {/* Info Tengah: Bagian (Juz), Surah, Halaman */}
        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <span style={{ fontSize: "0.78rem", opacity: 0.65, fontWeight: 700, letterSpacing: "0.5px" }}>
            {isEnglish ? `Part ${currentJuz}` : `Bagian ${currentJuz}`}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "1px" }}>
            <span style={{ fontSize: "1.05rem", fontWeight: 700 }}>{currentChapter.transliteration}</span>
            <span style={{ opacity: 0.3 }}>·</span>
            <span style={{ fontSize: "0.95rem", fontWeight: 700, opacity: 0.85 }}>{currentPage}</span>
          </div>
        </div>

        {/* Tombol Aksi Kanan: Bookmark & Settings */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <button
            type="button"
            onClick={toggleBookmark}
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "10px",
              background: "var(--bg-panel, #FBFCF1)",
              border: "1px solid var(--border, #D3DDB8)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: isBookmarked ? "#d97706" : "inherit",
            }}
            title={isBookmarked ? "Hapus Penanda" : "Tandai Halaman"}
          >
            <Icon name={isBookmarked ? "star-filled" : "star"} size={19} />
          </button>

          <button
            type="button"
            onClick={() => setShowSettings(!showSettings)}
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "10px",
              background: "var(--bg-panel, #FBFCF1)",
              border: "1px solid var(--border, #D3DDB8)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            title="Pengaturan Tampilan"
          >
            <Icon name="sliders" size={19} />
          </button>
        </div>
      </header>

      {/* 2. Lembar Mushaf Murni Teks Arab (Rasm Utsmani Madinah Asli) */}
      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          margin: "12px auto",
          width: "100%",
          maxWidth: "640px",
          background: "var(--bg-panel, #FBFCF1)",
          borderRadius: "18px",
          border: "1px solid var(--border, #D3DDB8)",
          padding: "24px 20px",
          boxShadow: "0 2px 14px rgba(0,0,0,0.03)",
          boxSizing: "border-box",
        }}
      >
        {/* Basmalah pembuka surah */}
        {verses.some((v) => v.verse === 1 && v.chapter !== 1 && v.chapter !== 9) && (
          <div
            dir="rtl"
            style={{
              textAlign: "center",
              fontFamily: "'UthmanicHafs', 'AmiriQuran', 'Amiri', serif",
              fontSize: "1.7rem",
              marginBottom: "1.35rem",
              color: "var(--accent-text, #2B6436)",
            }}
          >
            بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
          </div>
        )}

        {/* Teks Lembar Mushaf Al-Qur'an */}
        <div
          dir="rtl"
          style={{
            textAlign: "justify",
            textJustify: "inter-word",
            fontFamily: "'UthmanicHafs', 'AmiriQuran', 'Traditional Arabic', serif",
            fontSize: fontSizes[fontSize],
            lineHeight: "2.45",
            wordSpacing: "2.5px",
            fontFeatureSettings: "'cv01' on, 'cv02' on, 'liga' on, 'calt' on",
          }}
        >
          {verses.map((ayah) => {
            const isSelected = selectedAyah?.chapter === ayah.chapter && selectedAyah?.verse === ayah.verse;
            return (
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
                  padding: "2px 2px",
                  borderRadius: "6px",
                  display: "inline",
                  backgroundColor: isSelected ? "rgba(62, 122, 71, 0.16)" : "transparent",
                  WebkitTapHighlightColor: "rgba(62,122,71,0.25)",
                  transition: "background-color 0.15s ease",
                }}
                className="mushaf-ayah-interactive"
                title={`Ketuk untuk arti Surah ${ayah.chapter}:${ayah.verse}`}
              >
                {ayah.textUthmani}
                <AyahRosette number={ayah.verse} isSelected={isSelected} />{" "}
              </span>
            );
          })}
        </div>
      </main>

      {/* 3. Footer Navigasi Halaman Cepat */}
      <footer
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "10px 8px 0 8px",
          borderTop: "1px solid var(--border, #D3DDB8)",
          fontSize: "0.85rem",
          maxWidth: "640px",
          margin: "0 auto",
          width: "100%",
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

        <span style={{ opacity: 0.75, fontWeight: 700, fontSize: "0.85rem" }}>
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

      {/* 4. Pop-Up Settings Menu (Lompat Hal & Ukuran Font) */}
      {showSettings && (
        <div
          style={{
            position: "fixed",
            bottom: "calc(30px + env(safe-area-inset-bottom, 0px))",
            right: "16px",
            width: "280px",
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
              <span>Pengaturan Tampilan</span>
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
              <span>{isBookmarked ? "Hapus Penanda Halaman" : "Tandai Halaman Ini"}</span>
            </button>
          </div>
        </div>
      )}

      {/* 5. Drawer Terjemahan Terpisah (Muncul Saat Ayat Di-tap) */}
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
                fontFamily: "'UthmanicHafs', 'AmiriQuran', 'Amiri', serif",
                marginBottom: "14px",
                textAlign: "right",
              }}
            >
              {selectedAyah.textUthmani}{" "}
              <AyahRosette number={selectedAyah.verse} isSelected={true} />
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
