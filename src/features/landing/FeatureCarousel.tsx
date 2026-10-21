'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FeatureCardArt, type FeatureArtVariant } from '../../shared/components/svg/FeatureCardArt';

export interface FeatureCarouselProps {
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const SLIDES: ReadonlyArray<{
  num: string;
  variant: FeatureArtVariant;
  titleKey: string;
  descKey: string;
}> = [
  { num: '01', variant: 'posisi', titleKey: 'f1_title', descKey: 'f1_desc' },
  { num: '02', variant: 'target', titleKey: 'f2_title', descKey: 'f2_desc' },
  { num: '03', variant: 'jadwal', titleKey: 'f4_title', descKey: 'f4_desc' },
];

const N = SLIDES.length; // jumlah slide asli
const COPIES = 3; // berapa kali slide diulang untuk efek loop
const TOTAL = N * COPIES; // jumlah elemen fisik di track

// Posisi fisik yang dipertahankan (tengah) agar loop terasa mulus.
const KEEP_MIN = N; // = 3
const KEEP_MAX = 2 * N - 1; // = 5

interface SlideDatum {
  phys: number; // indeks fisik (0..TOTAL-1)
  real: number; // SLIDES[real]
  clone: boolean;
}

const TRACK: SlideDatum[] = Array.from({ length: TOTAL }, (_, phys) => ({
  phys,
  real: phys % N,
  clone: phys < N || phys >= 2 * N,
}));

export const FeatureCarousel: React.FC<FeatureCarouselProps> = ({ t }) => {
  const carRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef(N); // posisi fisik aktif, mulai di copy tengah
  const stepRef = useRef(1);
  const slideWRef = useRef(1);
  const holdRef = useRef(false);
  const inViewRef = useRef(false);
  const resumeTimerRef = useRef<number | null>(null);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);

  const [pos, setPos] = useState(N);
  const activeReal = ((pos % N) + N) % N;

  const commit = useCallback((next: number, animate: boolean) => {
    const track = trackRef.current;
    const car = carRef.current;
    if (!track || !car) return;

    // Normalisasi di sini, bukan di transitionend: pointerdown di tengah
    // animasi membatalkan transitionend, jadi pos bisa kabur keluar rentang
    // dan track habis (mentok) kalau mengandalkan event itu saja.
    let n = next;
    let p = posRef.current;
    while (n > KEEP_MAX) {
      n -= N;
      p -= N;
    }
    while (n < KEEP_MIN) {
      n += N;
      p += N;
    }

    const center = (car.clientWidth - slideWRef.current) / 2;
    if (p !== posRef.current) {
      // p ≡ posRef (mod N): susunan slide terlihat identik, lompatan aman.
      track.style.transition = 'none';
      track.style.transform = `translate3d(${center - p * stepRef.current}px,0,0)`;
      void track.offsetHeight;
    }

    posRef.current = n;
    setPos(n);
    // Kelas blur disinkronkan sebelum paint agar tidak berkedip saat recenter.
    track.querySelectorAll<HTMLElement>('.slide').forEach((el, i) => {
      el.classList.toggle('blur-off', i === n);
    });
    track.style.transition = animate ? '' : 'none';
    track.style.transform = `translate3d(${center - n * stepRef.current}px,0,0)`;
    if (!animate) {
      void track.offsetHeight;
    }
  }, []);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const slides = track.querySelectorAll<HTMLElement>('.slide');
    if (slides.length < 2) return;
    stepRef.current = slides[1].offsetLeft - slides[0].offsetLeft;
    slideWRef.current = slides[0].offsetWidth;
    commit(posRef.current, false);
  }, [commit]);

  const pauseAutoAdvance = useCallback((ms = 9000) => {
    holdRef.current = true;
    if (resumeTimerRef.current !== null) window.clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = window.setTimeout(() => {
      holdRef.current = false;
    }, ms);
  }, []);

  // Pastikan semua slide (termasuk clone) terlihat; reveal per-slide tidak
  // cocok untuk track yang di-loop.
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    track.querySelectorAll<HTMLElement>('.slide').forEach((el) => el.classList.add('in'));
    measure();
  }, [measure]);

  useEffect(() => {
    measure();
    const onResize = () => measure();
    window.addEventListener('resize', onResize);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }
    return () => window.removeEventListener('resize', onResize);
  }, [measure]);

  // Auto-advance saat terlihat & tab aktif.
  useEffect(() => {
    const car = carRef.current;
    if (!car) return;

    let io: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          inViewRef.current = Boolean(entries[0]?.isIntersecting);
        },
        { threshold: 0.4 }
      );
      io.observe(car);
    } else {
      inViewRef.current = true;
    }

    const reduceMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let intervalId: number | null = null;
    if (!reduceMotion) {
      intervalId = window.setInterval(() => {
        if (!holdRef.current && inViewRef.current && !document.hidden && !draggingRef.current) {
          commit(posRef.current + 1, true);
        }
      }, 5600);
    }

    return () => {
      io?.disconnect();
      if (intervalId !== null) window.clearInterval(intervalId);
      if (resumeTimerRef.current !== null) window.clearTimeout(resumeTimerRef.current);
    };
  }, [commit]);

  const goToReal = useCallback(
    (idx: number) => {
      const active = ((posRef.current % N) + N) % N;
      let diff = idx - active;
      if (diff > N / 2) diff -= N;
      if (diff < -N / 2) diff += N;
      commit(posRef.current + diff, true);
    },
    [commit]
  );

  // ── Drag / swipe ──
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    draggingRef.current = true;
    startXRef.current = e.clientX;
    pauseAutoAdvance();
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.style.transition = 'none';
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - startXRef.current;
    const track = trackRef.current;
    const car = carRef.current;
    if (!track || !car) return;
    const center = (car.clientWidth - slideWRef.current) / 2;
    const x = center - posRef.current * stepRef.current + dx;
    track.style.transform = `translate3d(${x}px,0,0)`;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    const dx = e.clientX - startXRef.current;
    const threshold = Math.min(90, slideWRef.current * 0.25);
    const track = e.currentTarget;
    if (track.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);
    if (dx <= -threshold) {
      commit(posRef.current + 1, true);
    } else if (dx >= threshold) {
      commit(posRef.current - 1, true);
    } else {
      commit(posRef.current, true); // snap back
    }
  };

  return (
    <section className="sec" id="features" aria-labelledby="feat-h">
      <div className="wrap feat-head" data-reveal="">
        <h2 id="feat-h">{t('feat_title')}</h2>
        <p className="lede">{t('feat_desc')}</p>
      </div>

      <div
        ref={carRef}
        className="car"
        role="region"
        aria-roledescription="carousel"
        aria-label={t('car_label')}
        onMouseEnter={() => {
          holdRef.current = true;
          if (resumeTimerRef.current !== null) window.clearTimeout(resumeTimerRef.current);
        }}
        onMouseLeave={() => pauseAutoAdvance(2500)}
        onFocusCapture={() => {
          holdRef.current = true;
          if (resumeTimerRef.current !== null) window.clearTimeout(resumeTimerRef.current);
        }}
        onBlurCapture={() => pauseAutoAdvance(2500)}
      >
        <div
          ref={trackRef}
          className="car-track"
          id="carTrack"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onWheel={() => pauseAutoAdvance()}
        >
          {TRACK.map((d) => (
            <article
              key={d.phys}
              className={'slide' + (d.phys === pos ? ' blur-off' : '')}
              aria-hidden={d.phys === pos ? undefined : 'true'}
              aria-roledescription="slide"
            >
              <div className="slide-art" aria-hidden="true">
                <FeatureCardArt variant={SLIDES[d.real].variant} />
              </div>
              <div className="slide-body">
                <span className="num">{SLIDES[d.real].num}</span>
                <h3>{t(SLIDES[d.real].titleKey)}</h3>
                <p>{t(SLIDES[d.real].descKey)}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="car-ctrl">
          <div className="car-dots" id="carDots">
            {SLIDES.map((s, idx) => (
              <button
                key={s.num}
                type="button"
                className="car-dot"
                aria-current={activeReal === idx ? 'true' : undefined}
                aria-label={t('car_go', { n: idx + 1 })}
                onClick={() => {
                  pauseAutoAdvance();
                  goToReal(idx);
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
