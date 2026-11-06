import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useKhatmine } from "../../shared/context/KhatmineContext";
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
    // Navigate to reader
    updateState({ readerChapter: surahId } as any);
    navigate("/reader");
  };

  const filteredChapters = CHAPTERS.filter(c =>
    c.transliteration.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.translation.toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(c.id).includes(searchTerm)
  );

  return (
    <section className="sec" style={{ padding: "16px", maxWidth: "800px", margin: "0 auto" }}>
      <div className="wrap">
        <p className="kicker">{isEnglish ? "HOLY QUR'AN" : "AL-QUR'AN AL-KARIM"}</p>
        <h1 className="ttl">{isEnglish ? "Quran Hub" : "Pusat Al-Qur'an"}</h1>
        <p className="lede">
          {isEnglish
            ? "Read by 604 Madinah pages or choose from 114 surahs."
            : "Baca per 604 halaman mushaf standar Madinah atau pilih 114 surah."}
        </p>

        {/* Tab Selector: Book List vs Daftar Surah */}
        <div style={{ display: "flex", gap: "8px", margin: "1.25rem 0", borderBottom: "2px solid var(--border, #D3DDB8)", paddingBottom: "8px" }}>
          <button
            type="button"
            className={`btn ${activeTab === "booklist" ? "ink" : ""}`}
            onClick={() => setActiveTab("booklist")}
            style={{ padding: "8px 16px", borderRadius: "10px" }}
          >
            🔖 Book List & Bookmark
          </button>
          <button
            type="button"
            className={`btn ${activeTab === "surahs" ? "ink" : ""}`}
            onClick={() => setActiveTab("surahs")}
            style={{ padding: "8px 16px", borderRadius: "10px" }}
          >
            📖 Daftar 114 Surah
          </button>
        </div>

        {/* TAB 1: BOOK LIST / READING TRACKER */}
        {activeTab === "booklist" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* Kartu 1: Lanjut Jadwal / Bacaan Terakhir */}
            <article className="card" style={{ padding: "18px", borderRadius: "14px", border: "2px solid var(--accent, #3E7A47)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <span className="badge" style={{ background: "var(--accent, #3E7A47)", color: "#fff", padding: "4px 8px", borderRadius: "6px", fontSize: "0.8rem", fontWeight: 600 }}>
                    LANJUTKAN BACAAN
                  </span>
                  <h2 style={{ margin: "10px 0 4px 0", fontSize: "1.3rem" }}>Halaman {lastReadPage}</h2>
                  <p style={{ margin: 0, fontSize: "0.85rem", opacity: 0.8 }}>
                    Mushaf Madinah Standar (Halaman {lastReadPage} dari {TOTAL_PAGES})
                  </p>
                </div>
                <button
                  type="button"
                  className="btn ink"
                  onClick={() => openPage(lastReadPage)}
                  style={{ padding: "10px 18px", borderRadius: "8px" }}
                >
                  Lanjut Baca →
                </button>
              </div>
            </article>

            {/* Kartu 2: Penanda Pribadi / Custom Bookmarks */}
            <article className="card" style={{ padding: "18px", borderRadius: "14px" }}>
              <h2 style={{ fontSize: "1.1rem", marginBottom: "8px" }}>Penanda Pribadi (Bookmarks)</h2>
              {bookmarks.length === 0 ? (
                <p style={{ opacity: 0.7, fontSize: "0.85rem", margin: 0 }}>
                  Belum ada halaman yang ditandai. Tekan tombol bintang (★) di mushaf untuk menambahkan penanda.
                </p>
              ) : (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "10px" }}>
                  {bookmarks.map((p) => (
                    <button
                      key={p}
                      type="button"
                      className="btn"
                      onClick={() => openPage(p)}
                      style={{ padding: "6px 12px", borderRadius: "8px", fontSize: "0.85rem" }}
                    >
                      ★ Halaman {p}
                    </button>
                  ))}
                </div>
              )}
            </article>

            {/* Kartu 3: Buka Halaman Bebas (1–604) */}
            <article className="card" style={{ padding: "18px", borderRadius: "14px" }}>
              <h2 style={{ fontSize: "1.1rem", marginBottom: "8px" }}>Buka Halaman Langsung</h2>
              <p style={{ opacity: 0.8, fontSize: "0.85rem", marginBottom: "12px" }}>
                Pilih nomor halaman 1 sampai 604 untuk langsung membuka mushaf.
              </p>
              <div style={{ display: "flex", gap: "8px", maxWidth: "300px" }}>
                <input
                  type="number"
                  min="1"
                  max="604"
                  placeholder="Nomor Hal (1-604)"
                  id="direct-page-input"
                  style={{ flex: 1, padding: "8px 12px", borderRadius: "8px", border: "1px solid var(--border, #ccc)" }}
                />
                <button
                  type="button"
                  className="btn ink"
                  onClick={() => {
                    const el = document.getElementById("direct-page-input") as HTMLInputElement;
                    const val = parseInt(el?.value, 10);
                    if (val >= 1 && val <= 604) openPage(val);
                  }}
                  style={{ padding: "8px 16px" }}
                >
                  Buka
                </button>
              </div>
            </article>
          </div>
        )}

        {/* TAB 2: DAFTAR 114 SURAH */}
        {activeTab === "surahs" && (
          <div>
            <div style={{ marginBottom: "1.25rem" }}>
              <input
                type="text"
                className="input"
                style={{ width: "100%", padding: "0.75rem", borderRadius: "10px", border: "1px solid var(--border-color, #ccc)" }}
                placeholder="Cari surah berdasarkan nama atau nomor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "10px" }}>
              {filteredChapters.map((ch) => (
                <article
                  key={ch.id}
                  className="card k-card"
                  onClick={() => openSurah(ch.id)}
                  style={{ padding: "12px 14px", borderRadius: "10px", cursor: "pointer", transition: "transform 0.1s" }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <span className="k-label" style={{ fontWeight: 600, opacity: 0.65, fontSize: "0.75rem" }}>No. {ch.id}</span>
                      <h2 style={{ margin: "2px 0", fontSize: "1.05rem" }}>{ch.transliteration}</h2>
                      <p style={{ margin: 0, fontSize: "0.8rem", opacity: 0.75 }}>{ch.translation} ({ch.total_verses} ayat)</p>
                    </div>
                    <div style={{ fontSize: "1.4rem", fontFamily: "'Amiri', serif" }} dir="rtl">
                      {ch.name}
                    </div>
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
