import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../shared/components/ui/Icon';
import type { KhatamPlanResult } from '../../shared/types';

interface HeroFocusCardProps {
  result: KhatamPlanResult;
  current: number;
}

export const HeroFocusCard: React.FC<HeroFocusCardProps> = ({ result, current }) => {
  const targetPages = result.ppd ? Math.round(result.ppd) : 20;
  const completed = Math.min(current, targetPages);
  const remaining = Math.max(0, targetPages - completed);
  const ratio = targetPages > 0 ? Math.round((completed / targetPages) * 100) : 0;
  const title = remaining === 0 ? 'Target hari ini tercapai.' : `${remaining} halaman tersisa hari ini.`;
  const desc = `Target harian ${targetPages} halaman · Konsisten setiap hari.`;

  return (
    <article className="k-hero-focus" aria-label="Ringkasan rencana membaca">
      <div className="k-focus-text">
        <span className="k-overline">PROGRES HARI INI</span>
        <h2 className="k-focus-title">{title}</h2>
        <p className="k-focus-desc">{desc}</p>
      </div>
      <div
        className="k-focus-ring"
        style={{ '--ring-deg': `${ratio * 3.6}deg` } as React.CSSProperties}
        role="img"
        aria-label={`${completed} dari ${targetPages} halaman selesai`}
      >
        <div className="k-focus-ring-inner">
          <b>
            {completed}
            <span style={{ fontSize: '0.55em', opacity: 0.65 }}>/{targetPages}</span>
          </b>
          <small>hal. selesai</small>
        </div>
      </div>
      <div className="k-focus-actions">
        <Link className="btn" to="/schedule">
          <Icon name="cal" size={15} />
          Buka jadwal
          <Icon name="arrow-right" size={14} />
        </Link>
        <Link className="k-inline-link" to="/reader">
          Lanjut membaca
          <Icon name="arrow-right" size={14} />
        </Link>
      </div>
    </article>
  );
};
