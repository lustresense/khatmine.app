'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { IconName } from '../../shared/types';
import { FeatureCardArt } from '../../shared/components/svg/FeatureCardArt';
import { Icon } from '../../shared/components/ui/Icon';

export interface ReadingProfilesAccordionProps {
  t: (key: string) => string;
}

const PROFILE_ROWS: ReadonlyArray<{
  key: string;
  icon: IconName;
  nameKey: string;
  descKey: string;
}> = [
  { key: 'santri', icon: 'grad', nameKey: 'p_santri_n', descKey: 'p_santri_d' },
  { key: 'pekerja', icon: 'brief', nameKey: 'p_pekerja_n', descKey: 'p_pekerja_d' },
  { key: 'night', icon: 'moon', nameKey: 'p_night_n', descKey: 'p_night_d' },
  { key: 'merata', icon: 'scale', nameKey: 'p_merata_n', descKey: 'p_merata_d' },
  { key: 'custom', icon: 'cog', nameKey: 'p_custom_n', descKey: 'p_custom_d' },
];

const AUTOPLAY_MS = 3500;
const PAUSE_AFTER_CLICK_MS = 12000;

export const ReadingProfilesAccordion: React.FC<ReadingProfilesAccordionProps> = ({ t }) => {
  const [openKey, setOpenKey] = useState<string | null>(PROFILE_ROWS[0].key);
  const idxRef = useRef(0);
  const holdRef = useRef(false);
  const inViewRef = useRef(false);
  const resumeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const list = document.getElementById('pf-rows');
    if (!list) return;

    let io: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          inViewRef.current = Boolean(entries[0]?.isIntersecting);
        },
        { threshold: 0.3 }
      );
      io.observe(list);
    } else {
      inViewRef.current = true;
    }

    const reduceMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let intervalId: number | null = null;
    if (!reduceMotion) {
      intervalId = window.setInterval(() => {
        if (!holdRef.current && inViewRef.current && !document.hidden) {
          const next = (idxRef.current + 1) % PROFILE_ROWS.length;
          idxRef.current = next;
          setOpenKey(PROFILE_ROWS[next].key);
        }
      }, AUTOPLAY_MS);
    }

    return () => {
      io?.disconnect();
      if (intervalId !== null) window.clearInterval(intervalId);
      if (resumeTimerRef.current !== null) window.clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const toggleRow = (key: string) => {
    const i = PROFILE_ROWS.findIndex((row) => row.key === key);
    if (i >= 0) idxRef.current = i;
    setOpenKey((prev) => (prev === key ? null : key));
    holdRef.current = true;
    if (resumeTimerRef.current !== null) window.clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = window.setTimeout(() => {
      holdRef.current = false;
    }, PAUSE_AFTER_CLICK_MS);
  };

  return (
    <section className="sec" id="profil" aria-labelledby="prof-h">
      <div className="wrap pf-wrap">
        <div className="pf-copy" data-reveal="">
          <h2 id="prof-h">{t('f3_title')}</h2>
          <p className="lede">{t('f3_desc')}</p>
          <p className="pf-hint">{t('pf_hint')}</p>
          <div className="card-art pf-art" aria-hidden="true">
            <FeatureCardArt variant="profil" />
          </div>
        </div>

        <ul
          id="pf-rows"
          className="pf-rows"
          data-reveal=""
          style={{ '--d': '.12s' } as React.CSSProperties}
        >
          {PROFILE_ROWS.map((item) => {
            const isOpen = openKey === item.key;
            return (
              <li
                key={item.key}
                className={`pf-row ${isOpen ? 'open' : ''}`}
                data-key={item.key}
              >
                <button
                  className="pf-card"
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`pfd-${item.key}`}
                  onClick={() => toggleRow(item.key)}
                >
                  <span className="p-ic">
                    <Icon name={item.icon} size={18} />
                  </span>
                  <span className="pf-name">{t(item.nameKey)}</span>
                  <span className="pf-arrow">
                    <Icon name="arrow-right" size={18} />
                  </span>
                </button>
                <div className="pf-desc" id={`pfd-${item.key}`}>
                  <p>{t(item.descKey)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};
