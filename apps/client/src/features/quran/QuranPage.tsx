import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { Icon } from "../../shared/components/ui/Icon";
import { CHAPTERS, TOTAL_PAGES } from "@khatmine/domain";

export const QuranPage: React.FC = () => {
  const { state, updateState, lang } = useKhatmine();
  const navigate = useNavigate();
  const isEnglish = lang === "en";

  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"booklist" | "surahs">("booklist");

  const lastReadPage = (state as any).lastReadPage || 1;
  const bookmarks: number[] = Array.isArray((state as any).bookmarkedPages)
    ? (state as any).bookmarkedPages
    : [];

  const openPage = (pageNum: number) => {
    updateState({ readerPage: pageNum } as any);
    navigate("/reader");
  };

  const openSurah = (surahId: number) => {
    updateState({ readerChapter: surahId } as any);
    navigate("/reader");
  };

  const filteredChapters = CHAPTERS.filter(
    (c) =>
      c.transliteration.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.translation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(c.id).includes(searchTerm)
  );

  return (
    <section className="sec" style={{ padding: "16px", maxWidth: "800px", margin: "0 auto", boxSizing: "border-box" }}>
      <div className="wrap">
        <p className="kicker">{isEnglish ? "HOLY QUR'AN" : "AL-QUR'AN AL-KARIM"}</p>
        <h1 className="ttl" style={{ fontSize: "1.85rem", marginBottom: "6px" }}>
          {isEnglish ? "Quran Hub" : "Pusat Al-Qur'an"}
        </h1>
        <p className="lede" style={{ marginBottom: "1.25rem", opacity: 0.85 }}>
          {isEnglish
            ? "604 standard Madinah pages or choose from 114 surahs."
            : "Mushaf 604 halaman standar Madinah dan indeks 114 surah."}
        </p>

        {/* Tab Selector: Book List vs Daftar Surah */}
        <div
          style={{
            display: "flex",
            gap: "8px",
            marginBottom: "1.5rem",
            borderBottom: "2px solid var(--border, #D3DDB8)",
            paddingBottom: "8px",
          }}
        >
          <button
            type="button"
            className={`btn ${activeTab === "booklist" ? "ink" : ""}`}
            onClick={() => setActiveTab("booklist")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              minHeight: "44px",
              padding: "8px 16px",
              borderRadius: "10px",
              fontWeight: 600,
            }}
          >
            <Icon name="bookmark" size={18} />
            <span>Book List & Penanda</span>
          </button>

          <button
            type="button"
            className={`btn ${activeTab === "surahs" ? "ink" : ""}`}
            onClick={() => setActiveTab("surahs")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              minHeight: "44px",
              padding: "8px 16px",
              borderRadius: "10px",
              fontWeight: 600,
            }}
          >
            <Icon name="book" size={18} />
            <span>Daftar 114 Surah</span>
          </button>
        </div>

        {/* TAB 1: BOOK LIST / READING TRACKER */}
        {activeTab === "booklist" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* Kartu 1: Lanjut Jadwal / Bacaan Terakhir */}
            <article
              className="card"
              style={{
                padding: "20px",
                borderRadius: "16px",
                border: "2px solid var(--accent, #3E7A47)",
                background: "var(--bg-panel, #FBFCF1)",
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                <div>
                  <span
                    className="badge"
                    style={{
                      background: "var(--accent, #3E7A47)",
                      color: "#fff",
                      padding: "4px 8px",
                      borderRadius: "6px",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <Icon name="book-open" size={14} />
                    LANJUTKAN BACAAN
                  </span>
                  <h2 style={{ margin: "10px 0 4px 0", fontSize: "1.35rem" }}>Halaman {lastReadPage}</h2>
                  <p style={{ margin: 0, fontSize: "0.85rem", opacity: 0.8 }}>
                    Mushaf Madinah Standar (Halaman {lastReadPage} dari {TOTAL_PAGES})
                  </p>
                </div>

                <button
                  type="button"
                  className="btn ink"
                  onClick={() => openPage(lastReadPage)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    minHeight: "44px",
                    padding: "10px 20px",
                    borderRadius: "10px",
                    fontWeight: 600,
                  }}
                >
                  <span>Lanjut Baca</span>
                  <Icon name="arrow-right" size={16} />
                </button>
              </div>
            </article>

            {/* Kartu 2: Penanda Pribadi / Custom Bookmarks */}
            <article className="card" style={{ padding: "20px", borderRadius: "16px", background: "var(--bg-panel, #FBFCF1)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                <Icon name="bookmark" size={18} />
                <h2 style={{ margin: 0, fontSize: "1.15rem" }}>Penanda Pribadi (Bookmarks)</h2>
              </div>

              {bookmarks.length === 0 ? (
                <p style={{ opacity: 0.75, fontSize: "0.85rem", margin: 0, lineHeight: "1.5" }}>
                  Belum ada halaman yang ditandai. Tekan ikon bintang di mushaf reader untuk menyimpan halaman penanda.
                </p>
              ) : (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {bookmarks.map((p) => (
                    <button
                      key={p}
                      type="button"
                      className="btn"
                      onClick={() => openPage(p)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        minHeight: "44px",
                        padding: "8px 14px",
                        borderRadius: "8px",
                        fontSize: "0.85rem",
                      }}
                    >
                      <Icon name="star-filled" size={14} />
                      <span>Halaman {p}</span>
                    </button>
                  ))}
                </div>
              )}
            </article>

            {/* Kartu 3: Buka Halaman Bebas (1–604) */}
            <article className="card" style={{ padding: "20px", borderRadius: "16px", background: "var(--bg-panel, #FBFCF1)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                <Icon name="book-open" size={18} />
                <h2 style={{ margin: 0, fontSize: "1.15rem" }}>Buka Halaman Langsung</h2>
              </div>
              <p style={{ opacity: 0.8, fontSize: "0.85rem", marginBottom: "14px" }}>
                Masukkan nomor halaman 1 sampai 604 untuk langsung membuka lembar mushaf.
              </p>
              <div style={{ display: "flex", gap: "8px", maxWidth: "320px" }}>
                <input
                  type="number"
                  min="1"
                  max="604"
                  placeholder="Nomor Hal (1-604)"
                  id="direct-page-input"
                  style={{
                    flex: 1,
                    minHeight: "44px",
                    padding: "8px 12px",
                    borderRadius: "10px",
                    border: "1px solid var(--border, #ccc)",
                    fontSize: "0.95rem",
                  }}
                />
                <button
                  type="button"
                  className="btn ink"
                  onClick={() => {
                    const el = document.getElementById("direct-page-input") as HTMLInputElement;
                    const val = parseInt(el?.value, 10);
                    if (val >= 1 && val <= 604) openPage(val);
                  }}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    minHeight: "44px",
                    padding: "8px 18px",
                    borderRadius: "10px",
                    fontWeight: 600,
                  }}
                >
                  <Icon name="book-open" size={16} />
                  <span>Buka</span>
                </button>
              </div>
            </article>
          </div>
        )}

        {/* TAB 2: DAFTAR 114 SURAH */}
        {activeTab === "surahs" && (
          <div>
            <div style={{ marginBottom: "1.25rem", position: "relative" }}>
              <input
                type="text"
                className="input"
                style={{
                  width: "100%",
                  minHeight: "44px",
                  padding: "10px 14px 10px 40px",
                  borderRadius: "12px",
                  border: "1px solid var(--border, #ccc)",
                  fontSize: "0.95rem",
                  boxSizing: "border-box",
                }}
                placeholder="Cari surah berdasarkan nama atau nomor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <span style={{ position: "absolute", left: "14px", top: "14px", opacity: 0.5, pointerEvents: "none" }}>
                <Icon name="search" size={18} />
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "10px" }}>
              {filteredChapters.map((ch) => (
                <article
                  key={ch.id}
                  className="card k-card"
                  role="button"
                  tabIndex={0}
                  onClick={() => openSurah(ch.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") openSurah(ch.id);
                  }}
                  style={{
                    padding: "14px 16px",
                    borderRadius: "12px",
                    cursor: "pointer",
                    minHeight: "64px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    touchAction: "manipulation",
                    WebkitTapHighlightColor: "rgba(62,122,71,0.2)",
                  }}
                >
                  <div>
                    <span className="k-label" style={{ fontWeight: 600, opacity: 0.65, fontSize: "0.75rem" }}>
                      No. {ch.id}
                    </span>
                    <h2 style={{ margin: "2px 0", fontSize: "1.05rem" }}>{ch.transliteration}</h2>
                    <p style={{ margin: 0, fontSize: "0.8rem", opacity: 0.75 }}>
                      {ch.translation} ({ch.total_verses} ayat)
                    </p>
                  </div>
                  <div style={{ fontSize: "1.45rem", fontFamily: "'Amiri', serif" }} dir="rtl">
                    {ch.name}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default QuranPage;
