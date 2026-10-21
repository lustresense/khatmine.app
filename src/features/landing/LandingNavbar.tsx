'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { Language, ThemeMode } from '../../shared/types';
import { BrandLogo } from '../../shared/components/svg/BrandLogo';
import { Icon } from '../../shared/components/ui/Icon';
import { IconButton } from '../../shared/components/ui/IconButton';
import { SegmentedControl } from '../../shared/components/ui/SegmentedControl';

export interface LandingNavbarProps {
  lang: Language;
  setLang: (lang: Language) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  activeSection: string | null;
  t: (key: string) => string;
}

export const LandingNavbar: React.FC<LandingNavbarProps> = ({
  lang,
  setLang,
  theme,
  toggleTheme,
  activeSection,
  t,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const navBoxRef = useRef<HTMLDivElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (menuOpen && navBoxRef.current && !navBoxRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('click', handleClickOutside);
    };
  }, [menuOpen]);

  const themeLabel = hydrated && theme === 'dark' ? t('theme_to_light') : t('theme_to_dark');
  const menuLabel = menuOpen ? t('menu_close') : t('menu_open');

  const navItems = [
    { id: 'background', href: '#background', labelKey: 'nav_bg' },
    { id: 'features', href: '#features', labelKey: 'nav_feat' },
    { id: 'how', href: '#how', labelKey: 'nav_how' },
    { id: 'contact', href: '#contact', labelKey: 'nav_contact' },
  ];

  return (
    <header className="nav-wrap">
      <div className="nav-box" ref={navBoxRef}>
        <nav className="nav" aria-label={t('nav_label')}>
          <a className="brand" href="#top" aria-label="Khatmine">
            <span className="bm">
              <BrandLogo height={20} smileColorVar="var(--mark-smile, var(--logo-yellow))" />
            </span>
            <span className="bt">Khatmine</span>
          </a>

          <div className="tools">
            <SegmentedControl
              ariaLabel={t('lang_label')}
              value={lang}
              onChange={setLang}
              options={[
                { value: 'id', label: 'ID', langAttr: 'id' },
                { value: 'en', label: 'EN', langAttr: 'en' },
              ]}
            />
            <IconButton
              id="themeBtn"
              aria-label={themeLabel}
              title={themeLabel}
              onClick={toggleTheme}
            >
              <Icon name={hydrated && theme === 'dark' ? 'sun' : 'moon'} size={18} />
            </IconButton>
            <button
              ref={menuBtnRef}
              className="ibtn menu-btn"
              id="menuBtn"
              type="button"
              aria-expanded={menuOpen}
              aria-controls="menu"
              aria-label={menuLabel}
              title={menuLabel}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <Icon name={menuOpen ? 'x' : 'menu'} size={20} />
            </button>
          </div>
        </nav>

        <div className="menu" id="menu" hidden={!menuOpen}>
          {navItems.map((item) => (
            <a
              key={item.id}
              href={item.href}
              data-nav={item.id}
              aria-current={activeSection === item.id ? 'true' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {t(item.labelKey)}
            </a>
          ))}
        </div>
      </div>
    </header>
  );
};
