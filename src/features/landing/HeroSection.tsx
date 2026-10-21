'use client';

import React from 'react';
import { Link } from 'react-router-dom';
import { HeroPathArt } from '../../shared/components/svg/HeroPathArt';
import { Icon } from '../../shared/components/ui/Icon';

export interface HeroSectionProps {
  startRoute: string;
  t: (key: string) => string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ startRoute, t }) => {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="frame">
        <div className="hero-left">
          <p
            className="hero-sub rise"
            style={{ '--i': 1 } as React.CSSProperties}
          >
            {t('hero_sub')}
          </p>

          <div
            className="cta-row rise"
            style={{ '--i': 2 } as React.CSSProperties}
          >
            <Link className="btn ink" to={startRoute}>
              <span>{t('cta_start')}</span>
              <Icon name="arrow-right" size={16} />
            </Link>
            <a className="btn" href="#how">
              <span>{t('cta_how')}</span>
              <Icon name="arrow-down" size={16} />
            </a>
          </div>

          <div
            className="wm-block rise"
            style={{ '--i': 3 } as React.CSSProperties}
          >
            <h1 id="hero-title" className="wm" aria-label="Khatmine - Khatam Planner">
              Khatmine<i>.</i>
            </h1>
            <p className="kp" aria-hidden="true">
              {t('hero_kp')}
            </p>
          </div>
        </div>

        <div
          className="hero-art rise"
          style={{ '--i': 2 } as React.CSSProperties}
        >
          <HeroPathArt stepIndex={1} ariaLabel={t('art_alt')} />
        </div>
      </div>
    </section>
  );
};
