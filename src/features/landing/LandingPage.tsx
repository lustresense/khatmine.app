'use client';

import React, { useEffect, useRef, useState } from 'react';
import './landing.css';
import { FooterProfileCard } from '../../shared/components/ui/FooterProfileCard';
import { useKhatmine } from '../../shared/context/KhatmineContext';
import { BackgroundSection } from './BackgroundSection';
import { ClosingSection } from './ClosingSection';
import { FeatureCarousel } from './FeatureCarousel';
import { HeroSection } from './HeroSection';
import { HowItWorksSection } from './HowItWorksSection';
import { LandingNavbar } from './LandingNavbar';
import { ReadingProfilesAccordion } from './ReadingProfilesAccordion';

export const LandingPage: React.FC = () => {
  const { lang, setLang, theme, toggleTheme, state, t } = useKhatmine();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const startRoute = state.result ? '/dashboard' : '/posisi';

  // 1. Navbar .is-scrolled sentinel observer
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
      const scrolled = !entries[0]?.isIntersecting;
      setIsScrolled(scrolled);
      document.documentElement.classList.toggle('is-scrolled', scrolled);
    });
    io.observe(sentinel);
    return () => {
      io.disconnect();
      document.documentElement.classList.remove('is-scrolled');
    };
  }, []);

  // 2. [data-reveal] & .slide scroll reveal observer
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const items = root.querySelectorAll<HTMLElement>('[data-reveal], .slide');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    items.forEach((el) => io.observe(el));
    root.classList.add('reveal-ready');
    return () => {
      root.classList.remove('reveal-ready');
      io.disconnect();
    };
  }, []);

  // 3. Scroll-spy observer for active section in menu
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const sectionMap: Record<string, string | null> = {
      top: null,
      background: 'background',
      features: 'features',
      profil: 'features',
      how: 'how',
      closing: null,
      contact: 'contact',
    };
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(sectionMap[entry.target.id] ?? null);
          }
        });
      },
      { rootMargin: '-35% 0px -60% 0px' }
    );
    ['top', 'background', 'features', 'profil', 'how', 'closing', 'contact'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <div ref={rootRef} className={`landing-root ${isScrolled ? 'is-scrolled' : ''}`}>
      <div
        ref={sentinelRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 1,
          height: 64,
          pointerEvents: 'none',
          visibility: 'hidden',
        }}
      />
      <a className="skip" href="#main">
        {t('skip')}
      </a>

      <LandingNavbar
        lang={lang}
        setLang={setLang}
        theme={theme}
        toggleTheme={toggleTheme}
        activeSection={activeSection}
        t={t}
      />

      <main id="main">
        <HeroSection startRoute={startRoute} t={t} />
        <BackgroundSection t={t} />
        <FeatureCarousel t={t} />
        <ReadingProfilesAccordion t={t} />
        <HowItWorksSection t={t} />
        <ClosingSection startRoute={startRoute} t={t} />
      </main>

      <FooterProfileCard t={t} reveal />
    </div>
  );
};
