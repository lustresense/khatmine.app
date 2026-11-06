import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useKhatmine } from '../../shared/context/KhatmineContext';

const FIRST_PAGE = 1;
const LAST_PAGE = 604;

function normalizePage(page: number): number {
  return Math.min(LAST_PAGE, Math.max(FIRST_PAGE, Math.trunc(page) || FIRST_PAGE));
}

function PageNavigation({
  page,
  onChange,
  previousLabel,
  nextLabel,
}: {
  page: number;
  onChange: (page: number) => void;
  previousLabel: string;
  nextLabel: string;
}) {
  const [pageInput, setPageInput] = useState(String(page));

  useEffect(() => {
    setPageInput(String(page));
  }, [page]);

  const commitPage = () => {
    const parsedPage = Number(pageInput);
    if (Number.isFinite(parsedPage)) {
      const nextPage = normalizePage(parsedPage);
      onChange(nextPage);
      setPageInput(String(nextPage));
    } else {
      setPageInput(String(page));
    }
  };

  return (
    <nav className="k-arrowrow" aria-label="Navigasi halaman mushaf">
      <button className="btn" type="button" disabled={page <= FIRST_PAGE} onClick={() => onChange(page - 1)}>
        {previousLabel}
      </button>
      <label>
        <span className="sr-only">Pilih halaman (1–604)</span>
        <input
          aria-label="Nomor halaman"
          type="number"
          min={FIRST_PAGE}
          max={LAST_PAGE}
          value={pageInput}
          onChange={(event) => setPageInput(event.currentTarget.value)}
          onBlur={commitPage}
          onKeyDown={(event) => {
            if (event.key === 'Enter') commitPage();
          }}
        />
        <span> / {LAST_PAGE}</span>
      </label>
      <button className="btn" type="button" disabled={page >= LAST_PAGE} onClick={() => onChange(page + 1)}>
        {nextLabel}
      </button>
    </nav>
  );
}

function MushafPage({ page }: { page: number }) {
  return (
    <article className="k-mushaf" aria-label={`Halaman ${page} mushaf`}>
      <p className="k-bism">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
      <p className="k-verseline">الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۞ الرَّحْمَٰنِ الرَّحِيمِ ۞ مَالِكِ يَوْمِ الدِّينِ</p>
      <p className="k-verseline">إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۞ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ</p>
      <p className="k-verseline">صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ</p>
    </article>
  );
}

export const ReaderPage: React.FC = () => {
  const { state, updateState, lang } = useKhatmine();
  const page = normalizePage(state.readerPage);
  const bookmarks = Array.isArray(state.bookmarkedPages)
    ? [...new Set(state.bookmarkedPages.filter((item) => Number.isInteger(item) && item >= FIRST_PAGE && item <= LAST_PAGE))].sort((a, b) => a - b)
    : [];
  const bookmarked = bookmarks.includes(page);
  const labels = lang === 'en'
    ? {
        back: '← Book catalog',
        title: 'Mushaf Reader',
        lead: `Al-Qur’an · Page ${page}`,
        saved: '★ Saved',
        save: '☆ Bookmark page',
        bookmarks: 'Bookmarked pages',
      }
    : {
        back: '← Katalog kitab',
        title: 'Mushaf Reader',
        lead: `Al-Qur’an · Halaman ${page}`,
        saved: '★ Tersimpan',
        save: '☆ Tandai halaman',
        bookmarks: 'Halaman tersimpan',
      };

  const changePage = (nextPage: number) => updateState({ readerPage: normalizePage(nextPage) });
  const toggleBookmark = () => updateState({
    bookmarkedPages: bookmarked
      ? bookmarks.filter((savedPage) => savedPage !== page)
      : [...bookmarks, page].sort((a, b) => a - b),
  });

  return (
    <section className="sec">
      <div className="wrap">
        <Link to="/quran" className="k-inline-link">{labels.back}</Link>
        <h1 className="ttl">{labels.title}</h1>
        <p className="lede">{labels.lead}</p>
        <MushafPage page={page} />
        <div className="k-reader-controls">
          <PageNavigation
            page={page}
            onChange={changePage}
            previousLabel={lang === 'en' ? 'Previous' : 'Sebelumnya'}
            nextLabel={lang === 'en' ? 'Next' : 'Berikutnya'}
          />
          <button className="btn" type="button" aria-pressed={bookmarked} onClick={toggleBookmark}>
            {bookmarked ? labels.saved : labels.save}
          </button>
        </div>
        {bookmarks.length > 0 && (
          <nav aria-label={labels.bookmarks}>
            <h2>{labels.bookmarks}</h2>
            <ul>
              {bookmarks.map((savedPage) => (
                <li key={savedPage}>
                  <button className="k-inline-link" type="button" onClick={() => changePage(savedPage)}>
                    {savedPage}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </section>
  );
};
