import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../shared/components/ui/Icon';

interface ResumeReadingCardProps {
  readerPage: number;
}

export const ResumeReadingCard: React.FC<ResumeReadingCardProps> = ({ readerPage }) => {
  return (
    <section className="k-reading-summary">
      <div className="k-card">
        <div className="k-section-head">
          <h2>Lanjut dari halaman terakhir</h2>
          <Link className="k-minilink" to="/quran">
            Lihat Kitab
            <Icon name="arrow-right" size={14} />
          </Link>
        </div>
        <div className="k-book">
          <span className="k-book-art">
            <Icon name="book" size={27} />
          </span>
          <div>
            <div className="k-strongline">Al-Qur’an</div>
            <p className="k-muted">Halaman {readerPage} / 604</p>
            <div className="k-btnrow">
              <Link className="btn sm" to="/reader">
                Buka mushaf
                <Icon name="arrow-right" size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
