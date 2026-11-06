'use client';

import React, { useMemo } from 'react';
import { WatermarkLogo } from '../../shared/components/svg/BrandLogo';
import { hijriNow } from '../../shared/utils/hijri';

export interface BackgroundSectionProps {
  t: (key: string) => string;
}

export const BackgroundSection: React.FC<BackgroundSectionProps> = ({ t }) => {
  const ramadanLabels = useMemo(() => {
    const h = hijriNow();
    if (!h) {
      return { left: 'Ramadan', right: 'Ramadan' };
    }
    const last = h.m >= 9 ? h.y : h.y - 1;
    const sfx = t('hijri_sfx');
    return {
      left: `Ramadan ${last}${sfx}`,
      right: `Ramadan ${last + 1}${sfx}`,
    };
  }, [t]);

  return (
    <section className="sec" id="background" aria-labelledby="bg-h">
      <div className="wrap">
        <h2 id="bg-h" data-reveal="">
          {t('bg_title')}
        </h2>

        <div className="bg1">
          <div
            className="bg1-head"
            data-reveal=""
            style={{ '--d': '.08s' } as React.CSSProperties}
          >
            <h3>{t('bg1_title')}</h3>
          </div>
          <div
            className="bg1-body"
            data-reveal=""
            style={{ '--d': '.16s' } as React.CSSProperties}
          >
            <p dangerouslySetInnerHTML={{ __html: t('bg1_p1') }} />
            <p>{t('bg1_p2')}</p>
            <div className="callout">
              <p>{t('bg1_p3')}</p>
            </div>
            <p className="pull">{t('bg1_pull')}</p>
          </div>
        </div>

        <article className="verse-panel glass-panel" data-reveal="">
          <WatermarkLogo />
          <div className="vp-copy">
            <h3>{t('bg2_title')}</h3>
            <p>{t('bg2_p')}</p>
          </div>
          <figure className="vp-quote">
            <div className="qm on-dark" aria-hidden="true">
              <span>&ldquo;</span>
              <i />
            </div>
            <blockquote>
              <p>{t('bg2_quote')}</p>
            </blockquote>
            <figcaption className="cite">{t('bg2_src')}</figcaption>
          </figure>
          <div className="strip">
            <span className="e1" />
            <span className="rl" id="ramL">
              {ramadanLabels.left}
            </span>
            <i className="dots" />
            <span className="rl" id="ramR">
              {ramadanLabels.right}
            </span>
            <span className="e2" />
          </div>
        </article>
      </div>
    </section>
  );
};
