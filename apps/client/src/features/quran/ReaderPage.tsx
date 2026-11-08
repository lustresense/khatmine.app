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

// Ornamen Bunga Nomor Ayat Khas Azkar (Rosette 8-Kelopak Emas, Adaptif Dark & Light Mode)
const AyahRosette: React.FC<{ number: number; isDark: boolean; isSelected?: boolean }> = ({
  number,
  isDark,
  isSelected = false,
}) => {
  const digits = toArabicNumerals(number);
  const digitFontSize = digits.length > 2 ? "12.5px" : digits.length === 2 ? "14.5px" : "16.5px";

  // Skema warna adaptif: Kontras tinggi di Dark Mode dan Light Mode
  const petalStroke = isSelected ? (isDark ? "#8FBF7E" : "#2B6436") : isDark ? "#F2D08E" : "#8C6839";
  const petalFill = isSelected
    ? isDark
      ? "rgba(143, 191, 126, 0.35)"
      : "#C2DBB4"
    : isDark
    ? "rgba(242, 208, 142, 0.22)"
    : "#DFCEAC";
  const innerFill = isSelected
    ? isDark
      ? "#24382B"
      : "#FBFCF1"
    : isDark
    ? "rgba(0, 0, 0, 0.45)"
    : "#FAF4E8";
  const digitColor = isSelected ? (isDark ? "#FFFFFF" : "#1E2B22") : isDark ? "#FCE7BE" : "#2C1E11";

  return (
    <span
      className="mushaf-ayah-rosette"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        verticalAlign: "middle",
        margin: "0 3px",
        position: "relative",
        width: "34px",
        height: "34px",
        userSelect: "none",
        flexShrink: 0,
      }}
    >
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: "block" }}
      >
        {/* Ornamen Kelopak 8 Bunga Khas Mushaf Standar */}
        <path
          d="M18 1 C20.2 1 21.8 3.2 23.5 4 C25.4 4.8 27.8 4.6 29.3 5.9 C30.8 7.3 31.2 9.7 32.3 11.3 C33.3 13.1 35 15.1 35 17.5 C35 19.9 33.3 21.9 32.3 23.7 C31.2 25.3 30.8 27.7 29.3 29.1 C27.8 30.4 25.4 30.2 23.5 31 C21.8 31.8 20.2 34 18 34 C15.8 34 14.2 31.8 12.5 31 C10.6 30.2 8.2 30.4 6.7 29.1 C5.2 27.7 4.8 25.3 3.7 23.7 C2.7 21.9 1 19.9 1 17.5 C1 15.1 2.7 13.1 3.7 11.3 C4.8 9.7 5.2 7.3 6.7 5.9 C8.2 4.6 10.6 4.8 12.5 4 C14.2 3.2 15.8 1 18 1 Z"
          fill={petalFill}
          stroke={petalStroke}
          strokeWidth="1.3"
        />
        {/* Lingkaran dalam tempat angka */}
        <circle cx="18" cy="17.5" r="12.8" fill={innerFill} stroke={petalStroke} strokeWidth="0.9" />
      </svg>
      {/* Angka Arab Besar, Tegas & Tebal Kontras Tinggi */}
      <span
        style={{
          position: "absolute",
          top: "48%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          fontFamily: "'QuranFont', 'UthmanicHafs', 'AmiriQuran', 'Amiri', serif",
          fontSize: digitFontSize,
          fontWeight: 800,
          color: digitColor,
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
  const { state, updateState, lang, theme } = useKhatmine();
  const navigate = useNavigate();

  const isDark = theme === "dark";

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

  // Ukuran font Al-Qur'an proporsional visual spacing persis Azkar
  const fontSizes = {
    normal: "clamp(1.72rem, 5.4vw, 2.22rem)",
    large: "clamp(1.98rem, 6.3vw, 2.55rem)",
    xlarge: "clamp(2.28rem, 7.3vw, 2.95rem)",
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
        padding: "calc(6px + env(safe-area-inset-top, 0px)) 12px calc(18px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      {/* 1. Header Minimalis Plek Format Azkar: [<] [Bagian X | Surah | Hal] [Bookmark] [Sliders] */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "4px 2px 10px 2px",
          borderBottom: "1px solid var(--border, #D3DDB8)",
          background: "transparent",
          maxWidth: "640px",
          margin: "0 auto",
          width: "100%",
          color: "var(--text, #1E2B22)",
        }}
      >
        {/* Tombol Back (<) Hijau Azkar */}
        <button
          type="button"
          onClick={() => navigate("/quran")}
          style={{
            width: "44px",
            height: "44px",
            background: "transparent",
            border: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            color: "var(--accent-text, #2B6436)",
            cursor: "pointer",
            padding: 0,
          }}
          title={isEnglish ? "Back to Quran Hub" : "Kembali ke Pusat Quran"}
        >
          <Icon name="chev-left" size={26} />
        </button>

        {/* Info Tengah: Bagian 1 | Al-Baqarah | 3 */}
        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", lineHeight: "1.25" }}>
          <span style={{ fontSize: "0.85rem", opacity: 0.75, fontWeight: 600, color: "var(--text-2, #506453)" }}>
            {isEnglish ? `Part ${currentJuz}` : `Bagian ${currentJuz}`}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "1px" }}>
            <span style={{ fontSize: "1.08rem", fontWeight: 700, color: "var(--text, #1E2B22)" }}>
              {currentChapter.transliteration}
            </span>
            <span style={{ fontSize: "0.95rem", fontWeight: 700, opacity: 0.85, color: "var(--text, #1E2B22)" }}>
              {currentPage}
            </span>
          </div>
        </div>

        {/* Tombol Kanan: Bookmark Hijau & Menu */}
        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          <button
            type="button"
            onClick={toggleBookmark}
            style={{
              width: "42px",
              height: "42px",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: isBookmarked ? "var(--spark, #E8873A)" : "var(--accent-text, #2B6436)",
              padding: 0,
            }}
            title={isBookmarked ? "Hapus Penanda" : "Tandai Halaman"}
          >
            <Icon name={isBookmarked ? "star-filled" : "bookmark"} size={22} />
          </button>

          <button
            type="button"
            onClick={() => setShowSettings(!showSettings)}
            style={{
              width: "42px",
              height: "42px",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--accent-text, #2B6436)",
              padding: 0,
            }}
            title="Pengaturan Tampilan"
          >
            <Icon name="sliders" size={20} />
          </button>
        </div>
      </header>

      {/* 2. Lembar Mushaf — Visual Spacing Asli Azkar (Warna Adaptif Light & Dark Mode) */}
      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          margin: "8px auto",
          width: "100%",
          maxWidth: "640px",
          background: "transparent",
          padding: "0",
          boxSizing: "border-box",
        }}
      >
        {/* Basmalah pembuka surah */}
        {verses.some((v) => v.verse === 1 && v.chapter !== 1 && v.chapter !== 9) && (
          <div
            dir="rtl"
            style={{
              textAlign: "center",
              fontFamily: "'QuranFont', 'UthmanicHafs', 'AmiriQuran', serif",
              fontSize: "1.85rem",
              margin: "6px 0 16px 0",
              color: "var(--accent-text, #2B6436)",
            }}
          >
            بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
          </div>
        )}

        {/* Teks Lembar Mushaf: Font Asli Azkar, Warna Adaptif var(--text) */}
        <div
          dir="rtl"
          style={{
            textAlign: "justify",
            textJustify: "inter-word",
            fontFamily: "'QuranFont', 'UthmanicHafs', 'AmiriQuran', 'Traditional Arabic', serif",
            fontSize: fontSizes[fontSize],
            lineHeight: "2.12",
            wordSpacing: "0px",
            letterSpacing: "0px",
            color: "var(--text, #1E2B22)",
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
                  borderRadius: "4px",
                  display: "inline",
                  backgroundColor: isSelected
                    ? isDark
                      ? "rgba(181, 213, 138, 0.22)"
                      : "rgba(43, 100, 54, 0.16)"
                    : "transparent",
                  WebkitTapHighlightColor: "rgba(43, 100, 54, 0.25)",
                  transition: "background-color 0.12s ease",
                }}
                className="mushaf-ayah-interactive"
                title={`Ketuk untuk arti Surah ${ayah.chapter}:${ayah.verse}`}
              >
                {ayah.textUthmani}{" "}
                <AyahRosette number={ayah.verse} isDark={isDark} isSelected={isSelected} />{" "}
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
          padding: "10px 0 0 0",
          borderTop: "1px solid var(--border, #D3DDB8)",
          fontSize: "0.85rem",
          maxWidth: "640px",
          margin: "0 auto",
          width: "100%",
          color: "var(--text, #1E2B22)",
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
            gap: "4px",
            minHeight: "42px",
            padding: "6px 14px",
            borderRadius: "8px",
            fontSize: "0.85rem",
          }}
        >
          <Icon name="chev-left" size={16} />
          {isEnglish ? "Prev" : "Sebelumnya"}
        </button>

        <span style={{ opacity: 0.8, fontWeight: 700, fontSize: "0.88rem", color: "var(--text, #1E2B22)" }}>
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
            gap: "4px",
            minHeight: "42px",
            padding: "6px 14px",
            borderRadius: "8px",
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
            bottom: "calc(25px + env(safe-area-inset-bottom, 0px))",
            right: "16px",
            width: "280px",
            background: "var(--bg-panel, #FBFCF1)",
            border: "1px solid var(--border, #D3DDB8)",
            borderRadius: "16px",
            boxShadow: "var(--shadow, 0 12px 35px rgba(0,0,0,0.2))",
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
              style={{ background: "none", border: "none", cursor: "pointer", padding: "4px", display: "flex", color: "var(--text, inherit)" }}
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
                  background: "var(--bg-app, #F1F3DC)",
                  color: "var(--text, #1E2B22)",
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
              <Icon name={isBookmarked ? "star-filled" : "bookmark"} size={16} />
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
            background: "rgba(0, 0, 0, 0.6)",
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
              boxShadow: "0 -6px 30px rgba(0,0,0,0.3)",
              color: "var(--text, #1E2B22)",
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
                  color: "var(--text, inherit)",
                }}
                aria-label="Tutup"
              >
                <Icon name="x" size={20} />
              </button>
            </div>

            <p
              dir="rtl"
              style={{
                fontSize: "1.75rem",
                lineHeight: "2.3",
                fontFamily: "'QuranFont', 'UthmanicHafs', 'AmiriQuran', serif",
                marginBottom: "14px",
                textAlign: "right",
                color: "var(--text, #1E2B22)",
              }}
            >
              {selectedAyah.textUthmani}{" "}
              <AyahRosette number={selectedAyah.verse} isDark={isDark} isSelected={true} />
            </p>

            {selectedAyah.transliteration && (
              <p style={{ fontStyle: "italic", fontSize: "0.95rem", opacity: 0.85, marginBottom: "8px", lineHeight: "1.5", color: "var(--text-2, #3D5043)" }}>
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
