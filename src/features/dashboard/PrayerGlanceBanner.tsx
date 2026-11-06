import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../shared/components/ui/Icon';

interface PrayerGlanceBannerProps {
  city: string;
}

export const PrayerGlanceBanner: React.FC<PrayerGlanceBannerProps> = ({ city }) => {
  return (
    <Link
      className="k-prayer-glance k-section"
      to="/prayer"
      aria-label="Buka jadwal salat & arah kiblat"
    >
      <span className="k-prayer-symbol">
        <Icon name="clock" size={19} />
      </span>
      <span className="k-prayer-glance-main">
        <strong>Salat berikutnya · Subuh</strong>
        <span className="k-loc">
          <Icon name="pin" size={12} />
          {city} · waktu contoh
        </span>
      </span>
      <span className="k-prayer-meta">
        <strong>04:32</strong>
        <small>Waktu demo</small>
      </span>
      <span className="k-glance-arrow">
        <Icon name="chev-right" size={18} />
      </span>
    </Link>
  );
};
