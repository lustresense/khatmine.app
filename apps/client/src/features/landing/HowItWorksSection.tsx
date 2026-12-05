'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '../../shared/components/ui/Icon';

export interface HowItWorksSectionProps {
  t: (key: string) => string;
}

export const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({ t }) => {
  const pathRef = useRef<HTMLOListElement | null>(null);
  const [pathIn, setPathIn] = useState(false);

  useEffect(() => {
    const el = pathRef.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setPathIn(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setPathIn(true);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.45 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const steps = [
    { k: 0, num: 1, titleKey: 'w1_title', descKey: 'w1_desc' },
    { k: 1, num: 2, titleKey: 'w2_title', descKey: 'w2_desc' },
    { k: 2, num: 3, titleKey: 'w3_title', descKey: 'w3_desc' },
  ];

  return (
    <section className="sec" id="how" aria-labelledby="how-h">
      <div className="wrap">
        <div data-reveal="">
          <h2 id="how-h">{t('how_title')}</h2>
          <p className="lede">{t('how_desc')}</p>
        </div>

        <ol ref={pathRef} className={`path ${pathIn ? 'in' : ''}`} id="path">
          {steps.map((s) => (
            <li
              key={s.num}
              className="step"
              style={{ '--k': s.k } as React.CSSProperties}
            >
              <span className="stone">{s.num}</span>
              <b>{t(s.titleKey)}</b>
              <span className="d">{t(s.descKey)}</span>
            </li>
          ))}
          <li aria-hidden="true">
            <span className="finish">
              <Icon name="flag" size={22} />
            </span>
          </li>
        </ol>
      </div>
    </section>
  );
};
