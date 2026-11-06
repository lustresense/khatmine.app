import React from 'react';
import { Link } from 'react-router-dom';
import { useKhatmine } from '../../shared/context/KhatmineContext';

interface BookItem {
  title: string;
  detail: string;
  count: string;
}

function BookCard({ book, actionLabel }: { book: BookItem; actionLabel: string }) {
  return (
    <article className="card k-card">
      <div className="k-book">
        <div className="k-book-art" aria-hidden="true">۞</div>
        <div>
          <span className="k-label">{book.count}</span>
          <h2>{book.title}</h2>
          <p>{book.detail}</p>
          <div className="k-btnrow">
            <Link className="btn ink" to="/reader">{actionLabel}</Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export const QuranPage: React.FC = () => {
  const { lang } = useKhatmine();
  const isEnglish = lang === 'en';
  const books: BookItem[] = isEnglish
    ? [
        { title: "The Qur'an", detail: '114 surahs', count: '604 pages' },
        { title: 'Tafsir Ibn Kathir', detail: 'Tafsir summary', count: '30 juz' },
        { title: 'Kemenag Translation', detail: 'Indonesian translation', count: '114 surahs' },
      ]
    : [
        { title: "Al-Qur'an", detail: '114 surah', count: '604 halaman' },
        { title: 'Tafsir Ibnu Katsir', detail: 'Ringkasan tafsir', count: '30 juz' },
        { title: 'Terjemah Kemenag', detail: 'Bahasa Indonesia', count: '114 surah' },
      ];

  return (
    <section className="sec">
      <div className="wrap">
        <p className="kicker">{isEnglish ? 'LIBRARY' : 'PERPUSTAKAAN'}</p>
        <h1 className="ttl">{isEnglish ? 'Book catalog' : 'Katalog Kitab'}</h1>
        <p className="lede">
          {isEnglish ? 'Choose a book to start reading.' : 'Pilih kitab untuk mulai membaca.'}
        </p>
        <div className="k-bookshelf">
          {books.map((book) => (
            <BookCard
              key={book.title}
              book={book}
              actionLabel={isEnglish ? 'Open book' : 'Buka kitab'}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default QuranPage;
