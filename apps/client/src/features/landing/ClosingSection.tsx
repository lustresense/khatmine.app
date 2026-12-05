'use client';

import React from 'react';
import { Link } from 'react-router-dom';
import { WatermarkLogo } from '../../shared/components/svg/BrandLogo';
import { Icon } from '../../shared/components/ui/Icon';

export interface ClosingSectionProps {
  startRoute: string;
  t: (key: string) => string;
}

export const ClosingSection: React.FC<ClosingSectionProps> = ({ startRoute, t }) => {
  return (
    <section className="sec closing" id="closing" aria-label={t('closing_label')}>
      <div className="wrap cl-grid">
        <figure className="cl-quote" data-reveal="">
          <div className="qm" aria-hidden="true">
            <span>&ldquo;</span>
            <i />
          </div>
          <blockquote>
            <p>{t('conc_quote')}</p>
          </blockquote>
          <figcaption className="cite">{t('conc_src')}</figcaption>
        </figure>

        <div
          className="cl-lines"
          data-reveal=""
          style={{ '--d': '.14s' } as React.CSSProperties}
        >
          <p>{t('conc_p1')}</p>
          <p>{t('conc_p2')}</p>
        </div>

        <div className="cl-box glass-panel" data-reveal="">
          <WatermarkLogo />
          <p>{t('conc_high')}</p>
          <Link className="btn ink lg" to={startRoute}>
            <span>{t('cta_start')}</span>
            <Icon name="arrow-right" size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
};
