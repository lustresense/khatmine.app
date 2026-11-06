import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { CHAPTERS } from "@khatmine/domain";

export const QuranPage: React.FC = () => {
  const { lang, updateState } = useKhatmine();
  const isEnglish = lang === "en";
  const [searchTerm, setSearchTerm] = useState("");

  const filteredChapters = CHAPTERS.filter(c =>
    c.transliteration.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.translation.toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(c.id).includes(searchTerm)
  );

  return (
    <section className="sec">
      <div className="wrap">
        <p className="kicker">{isEnglish ? "LIBRARY" : "PERPUSTAKAAN"}</p>
        <h1 className="ttl">{isEnglish ? "Al-Qur'an Al-Kareem" : "Al-Qur'an Al-Karim"}</h1>
        <p className="lede">
          {isEnglish
            ? "114 Surahs from the official Tanzil and Kemenag dataset."
            : "114 Surah bersumber dari dataset resmi Tanzil & Kemenag RI."}
        </p>

        <div className="k-search-box" style={{ marginBottom: "1.5rem" }}>
          <input
            type="text"
            className="input"
            style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
            placeholder={isEnglish ? "Search surah by name or number..." : "Cari surah berdasarkan nama atau nomor..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="k-bookshelf" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" }}>
          {filteredChapters.map((ch) => (
            <article key={ch.id} className="card k-card" style={{ padding: "1rem", borderRadius: "10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <span className="k-label" style={{ fontWeight: 600, opacity: 0.7 }}>No. {ch.id}</span>
                  <h2 style={{ margin: "0.25rem 0", fontSize: "1.15rem" }}>{ch.transliteration}</h2>
                  <p style={{ margin: 0, fontSize: "0.85rem", opacity: 0.8 }}>{ch.translation} ({ch.total_verses} ayat)</p>
                </div>
                <div style={{ fontSize: "1.5rem", fontFamily: "Traditional Arabic, serif" }} dir="rtl">
                  {ch.name}
                </div>
              </div>
              <div style={{ marginTop: "1rem" }}>
                <Link
                  className="btn ink"
                  to="/reader"
                  onClick={() => updateState({ readerChapter: ch.id } as any)}
                >
                  {isEnglish ? "Read Surah" : "Buka Surah"}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default QuranPage;
