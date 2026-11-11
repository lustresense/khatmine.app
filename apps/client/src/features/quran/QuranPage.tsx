import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "../../shared/components/ui/Icon";
import { useKhatmine } from "../../shared/context/KhatmineContext";

export const QuranPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, updateState, lang } = useKhatmine();
  const isEnglish = lang === "en";

  const [selectedList, setSelectedList] = useState<string>("schedule");

  const lastReadPage = (state as any).readerPage || 1;
  const bookmarks: number[] = Array.isArray((state as any).bookmarkedPages)
    ? (state as any).bookmarkedPages
    : [];

  const schedule = state.result?.schedule;
  const numDays = schedule?.length || 0;
  const rawDay = Number((state as any).selectedDay);
  const selectedDay = numDays > 0 && Number.isFinite(rawDay)
    ? Math.min(numDays - 1, Math.max(0, Math.trunc(rawDay)))
    : 0;
  const mainPage = schedule && schedule[selectedDay] ? schedule[selectedDay].ps : 1;

  const handleAddBookmark = () => {
    const pageStr = prompt(
      isEnglish
        ? "Enter page number to bookmark (1–604):"
        : "Masukkan nomor halaman yang ingin ditandai (1–604):",
      String(lastReadPage)
    );
    if (!pageStr) return;
    const pNum = parseInt(pageStr, 10);
    if (pNum >= 1 && pNum <= 604 && !bookmarks.includes(pNum)) {
      const nextBookmarks = [...bookmarks, pNum].sort((a, b) => a - b);
      updateState({ bookmarkedPages: nextBookmarks } as any);
    }
  };

  const handleOpenReader = (pNum: number) => {
    updateState({ readerPage: pNum } as any);
    navigate("/reader");
  };

  return (
    <section className="page">
      {/* 1. Title Row */}
      <div className="title-row">
        <div>
          <h1>{isEnglish ? "Books" : "Kitab"}</h1>
          <p>
            {isEnglish
              ? "Find your saved pages and continue reading."
              : "Temukan kembali halaman yang ingin kamu baca."}
          </p>
        </div>
        <button
          className="icon-btn"
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("khatmine:openSidebar"))}
          aria-label={isEnglish ? "Open menu" : "Buka menu"}
        >
          <Icon name="menu" size={19} />
        </button>
      </div>

      {/* 2. Penanda (Bookmarks) Section */}
      <div className="between section-title bookmark-heading">
        <h2>{isEnglish ? "Bookmarks" : "Penanda"}</h2>
        <button
          className="bookmark-add"
          type="button"
          onClick={handleAddBookmark}
          aria-label={isEnglish ? "Create a new bookmark" : "Buat penanda baru"}
          title={isEnglish ? "New bookmark" : "Penanda baru"}
        >
          <Icon name="plus" size={23} />
        </button>
      </div>

      {/* 3. Horizontal Strip of Bookmark Collections */}
      <div className="collect-strip" aria-label={isEnglish ? "Bookmark collections" : "Daftar penanda"}>
        <button
          className="collect-card"
          type="button"
          aria-pressed={selectedList === "schedule"}
          onClick={() => setSelectedList("schedule")}
        >
          <span className="symbol">
            <Icon name="cal" size={17} />
          </span>
          <span>
            <b>{isEnglish ? "On schedule" : "Sesuai jadwal"}</b>
            <small>
              {isEnglish ? "Resume at p." : "Lanjut di hal."} {mainPage}
            </small>
          </span>
        </button>

        <button
          className="collect-card"
          type="button"
          aria-pressed={selectedList === "personal"}
          onClick={() => setSelectedList("personal")}
        >
          <span className="symbol">
            <Icon name="bookmark" size={17} />
          </span>
          <span>
            <b>{isEnglish ? "Personal" : "Pribadi"}</b>
            <small>
              {bookmarks.length} {isEnglish ? "pages" : "halaman"}
            </small>
          </span>
        </button>
      </div>

      {/* 4. Active Bookmark Card */}
      <div className="card mt8">
        <div className="between">
          <div>
            <h3>
              {selectedList === "schedule"
                ? isEnglish
                  ? "Continue your plan"
                  : "Lanjut sesuai jadwal"
                : isEnglish
                ? "Personal Bookmarks"
                : "Penanda Pribadi"}
            </h3>
            <p className="muted mt8">
              {selectedList === "schedule"
                ? isEnglish
                  ? "Open the selected day’s goal."
                  : "Buka target hari yang dipilih."
                : isEnglish
                ? "Pages you saved yourself."
                : "Halaman yang kamu simpan sendiri."}
            </p>
          </div>
          {selectedList === "schedule" ? (
            <button
              className="icon-btn"
              type="button"
              onClick={() => navigate("/schedule")}
              aria-label={isEnglish ? "Open schedule" : "Buka jadwal"}
            >
              <Icon name="arrow-right" size={18} />
            </button>
          ) : (
            <button
              className="icon-btn"
              type="button"
              onClick={handleAddBookmark}
              aria-label={isEnglish ? "Add page" : "Tambah halaman"}
            >
              <Icon name="plus" size={18} />
            </button>
          )}
        </div>

        <div className="col-pages">
          {(selectedList === "schedule" ? [mainPage] : bookmarks).map((n) => (
            <button
              key={n}
              className="page-token"
              type="button"
              onClick={() => handleOpenReader(n)}
            >
              <Icon name="book" size={13} />
              {isEnglish ? "P." : "Hal."} {n}
              <Icon name="chev-right" size={12} />
            </button>
          ))}
          {selectedList !== "schedule" && bookmarks.length === 0 && (
            <p className="muted">
              {isEnglish
                ? "No pages yet. Add one from the reader."
                : "Belum ada halaman. Tambahkan dari dalam reader."}
            </p>
          )}
        </div>

        {selectedList !== "schedule" && (
          <button
            className="btn sm mt16"
            type="button"
            onClick={handleAddBookmark}
          >
            <Icon name="plus" size={14} />
            {isEnglish ? "Add page" : "Tambah halaman"}
          </button>
        )}
      </div>

      {/* 5. Pilih Kitab Section */}
      <div className="between section-title mt28">
        <h2>{isEnglish ? "Choose a book" : "Pilih kitab"}</h2>
      </div>

      <article className="card book-card">
        <div className="book-cover" style={{ width: "72px", height: "100px" }}>
          <Icon name="book" size={32} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3>Al-Qur’an</h3>
          <p>
            {isEnglish
              ? "Open the Quran and choose a reading edition."
              : "Buka mushaf dan pilih tampilannya."}
          </p>
          <button
            className="btn dark sm"
            type="button"
            onClick={() => handleOpenReader(lastReadPage)}
          >
            {isEnglish ? "Choose mushaf" : "Pilih mushaf"}{" "}
            <Icon name="arrow-right" size={14} />
          </button>
        </div>
      </article>

      <div className="book-placeholder mt12">
        <Icon name="book" size={19} />
        {isEnglish ? "More books coming later." : "Kitab lainnya menyusul."}
      </div>
    </section>
  );
};

export default QuranPage;
