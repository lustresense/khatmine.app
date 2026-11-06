'use client';

import React, { useState } from 'react';
import { gsap } from '../../../shared/lib/gsap';
import { prefersReducedMotion, useGsap } from '../../../shared/hooks/useGsap';
import { INTRO_LOADER_SVG } from '../../../shared/components/svg/IntroLoaderLogo';
import styles from './IntroLoader.module.css';

/**
 * First-load brand bumper: three dots pulse, fly home, then the Khatmine
 * wordmark reveals (RTL write-on) and the crescent smile draws in last.
 * Plays once per full page load, then unmounts itself.
 * Skipped entirely under prefers-reduced-motion.
 */
export const IntroLoader: React.FC = () => {
  // client:only mount — no SSR mismatch. Reduced motion => never show.
  const [done, setDone] = useState(() => prefersReducedMotion());

  const ref = useGsap<HTMLDivElement>(() => {
    const root = ref.current;
    if (!root) return;

    const q = gsap.utils.selector(root);
    const logo = q('#khatmine-logo')[0] as unknown as SVGSVGElement;
    const dots = ['#dot-ta-l', '#dot-ta-r', '#dot-kha'].map(
      (s) => q(s)[0] as unknown as SVGPathElement
    );
    const khaAlif = q('#kha-alif')[0];
    const taMeem = q('#ta-meem')[0];
    const crescent = q('#crescent')[0];
    const rectKha = q('#rect-kha')[0];
    const rectTa = q('#rect-ta')[0];
    const rectCrescent = q('#rect-crescent')[0];

    gsap.set(q('path'), { transformOrigin: '50% 50%' });

    // Posisi 3 dot berbaris presisi di tengah viewBox (671x277)
    const centerOffsets = dots.map((el, i) => {
      const b = el.getBBox();
      return {
        x: 335.5 + (i - 1) * 58 - (b.x + b.width / 2),
        y: 138.5 - (b.y + b.height / 2),
      };
    });

    const tl = gsap.timeline({ onComplete: () => setDone(true) });

    tl.set(logo, { autoAlpha: 1, scale: 1 }, 0)
      .set([khaAlif, taMeem], { y: 24, autoAlpha: 1 }, 0)
      .set(crescent, { y: 12, autoAlpha: 1 }, 0)
      .set(rectKha, { attr: { x: 675, width: 0 } }, 0)
      .set(rectTa, { attr: { x: 390, width: 0 } }, 0)
      .set(rectCrescent, { attr: { x: 250, width: 0 } }, 0);

    dots.forEach((el, i) => {
      tl.set(
        el,
        {
          x: centerOffsets[i].x,
          y: centerOffsets[i].y,
          scale: 0,
          rotation: 0,
          autoAlpha: 1,
        },
        0
      );
    });

    // 1) Tiga titik muncul di tengah lalu berdenyut (loading pulse)
    tl.to(dots, {
        scale: 1,
        duration: 0.4,
        ease: 'back.out(2.6)',
        stagger: 0.08,
      }, 0.15)
      .to(dots, {
        scale: 1.3,
        duration: 0.3,
        ease: 'sine.inOut',
        stagger: 0.08,
        repeat: 1,
        yoyo: true,
      }, 0.6);

    // 2) Titik terbang ke posisi asli + reveal huruf RTL (write-on + rise)
    const revealStart = 1.35;
    tl.to(dots, {
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.7,
        ease: 'power3.inOut',
        stagger: 0.07,
      }, revealStart)
      .to(rectKha, {
        attr: { x: 385, width: 290 },
        duration: 0.7,
        ease: 'power2.inOut',
      }, revealStart + 0.15)
      .to(khaAlif, {
        y: 0,
        duration: 0.7,
        ease: 'power3.out',
      }, revealStart + 0.15)
      .to(rectTa, {
        attr: { x: -5, width: 395 },
        duration: 0.85,
        ease: 'power2.inOut',
      }, revealStart + 0.4)
      .to(taMeem, {
        y: 0,
        duration: 0.85,
        ease: 'power3.out',
      }, revealStart + 0.4);

    // 3) Bulan sabit senyuman, write-on dari KIRI ke KANAN
    const smileStart = revealStart + 1.2;
    tl.to(rectCrescent, {
        attr: { width: 180 },
        duration: 0.65,
        ease: 'power2.inOut',
      }, smileStart)
      .to(crescent, {
        y: 0,
        duration: 0.65,
        ease: 'back.out(1.8)',
      }, smileStart);

    // 4) Hold sebentar, fade logo lalu fade seluruh overlay — transisi halus ke konten
    tl.to(logo, {
        autoAlpha: 0,
        scale: 0.95,
        duration: 0.45,
        ease: 'power2.in',
      }, smileStart + 0.9)
      .to(root, {
        autoAlpha: 0,
        duration: 0.5,
        ease: 'power2.inOut',
      }, smileStart + 1.25);
  }, []);

  if (done) return null;

  return (
    <div
      ref={ref}
      className={styles.overlay}
      role="status"
      aria-busy="true"
      aria-label="Memuat"
      dangerouslySetInnerHTML={{ __html: INTRO_LOADER_SVG }}
    />
  );
};
