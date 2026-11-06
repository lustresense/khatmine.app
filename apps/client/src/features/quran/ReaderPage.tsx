import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { CHAPTERS, getChapterMeta, getChapterVerses } from "@khatmine/domain";

export const ReaderPage: React.FC = () => {
  const { state, updateState, lang } = useKhatmine();
  const currentChapterId = (state as any).readerChapter || 1;
  const chapterMeta = getChapterMeta(currentChapterId) || CHAPTERS[0];
  const verses = getChapterVerses(currentChapterId);

  const changeChapter = (nextId: number) => {
    const clamped = Math.max(1, Math.min(114, nextId));
    updateState({ readerChapter: clamped } as any);
  };

  const isEnglish = lang === "en";

  return (
    <section className="sec">
      <div className="wrap" style={{ maxWidth: "800px", margin: "0 auto" }}>
        <Link to="/quran" className="k-inline-link">
          {isEnglish ? "← Back to Surah List" : "← Kembali ke Daftar Surah"}
        </Link>

        <header style={{ textAlign: "center", margin: "2rem 0" }}>
          <span className="k-label">SURAH KE-{chapterMeta.id}</span>
          <h1 className="ttl" style={{ fontSize: "2rem", margin: "0.5rem 0" }}>
            {chapterMeta.transliteration} ({chapterMeta.name})
          </h1>
          <p className="lede" style={{ margin: 0 }}>
            {chapterMeta.translation} · {chapterMeta.total_verses} Ayat · {chapterMeta.type.toUpperCase()}
          </p>
        </header>

        <nav className="k-arrowrow" style={{ display: "flex", justifyContent: "space-between", margin: "1rem 0" }}>
          <button
            className="btn"
            type="button"
            disabled={currentChapterId <= 1}
            onClick={() => changeChapter(currentChapterId - 1)}
          >
            {isEnglish ? "Previous Surah" : "Surah Sebelumnya"}
          </button>
          <span style={{ alignSelf: "center", fontWeight: 600 }}>{chapterMeta.transliteration}</span>
          <button
            className="btn"
            type="button"
            disabled={currentChapterId >= 114}
            onClick={() => changeChapter(currentChapterId + 1)}
          >
            {isEnglish ? "Next Surah" : "Surah Berikutnya"}
          </button>
        </nav>

        <article className="k-mushaf-view" style={{ marginTop: "2rem" }}>
          {verses.map((ayah) => (
            <div
              key={ayah.verse}
              className="ayah-card"
              style={{
                padding: "1.25rem",
                marginBottom: "1.25rem",
                borderRadius: "12px",
                background: "var(--card-bg, rgba(255,255,255,0.03))",
                border: "1px solid var(--border-color, rgba(255,255,255,0.1))",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "1rem",
                  opacity: 0.7,
                  fontSize: "0.85rem",
                }}
              >
                <span className="badge" style={{ padding: "0.2rem 0.6rem", borderRadius: "6px", background: "rgba(0,0,0,0.1)" }}>
                  {chapterMeta.id}:{ayah.verse}
                </span>
              </div>

              <p
                dir="rtl"
                style={{
                  fontSize: "1.85rem",
                  lineHeight: "2.5rem",
                  fontFamily: "'Amiri', 'Traditional Arabic', serif",
                  marginBottom: "1rem",
                  textAlign: "right",
                }}
              >
                {ayah.textUthmani}
              </p>

              {ayah.transliteration && (
                <p style={{ fontStyle: "italic", fontSize: "0.95rem", opacity: 0.85, marginBottom: "0.5rem" }}>
                  {ayah.transliteration}
                </p>
              )}

              {ayah.translationId && (
                <p style={{ fontSize: "0.95rem", lineHeight: "1.4rem", margin: 0 }}>
                  {ayah.translationId}
                </p>
              )}
            </div>
          ))}
        </article>
      </div>
    </section>
  );
};

export default ReaderPage;
