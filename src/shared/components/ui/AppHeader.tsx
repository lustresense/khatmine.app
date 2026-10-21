'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { Language, ThemeMode } from '../../types';
import { BrandLogo } from '../svg/BrandLogo';
import { Icon } from './Icon';
import { IconButton } from './IconButton';
import { SegmentedControl } from './SegmentedControl';

export interface AppHeaderProps {
  lang: Language;
  setLang: (lang: Language) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  hasPlan: boolean;
  cartCount: number;
  onOpenCart: () => void;
  showTabs?: boolean;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  lang,
  setLang,
  theme,
  toggleTheme,
  hasPlan,
  cartCount,
  onOpenCart,
  t,
}) => {
  const pathname = useLocation().pathname || '/posisi';
  const isStoreRoute = pathname === '/store';
  const [menuOpen, setMenuOpen] = useState(false);
  const navBoxRef = useRef<HTMLDivElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);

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

  const menuItems: Array<{ href: string; labelKey: string; match: string[] }> = [
    { href: '/dashboard', labelKey: 'tDash', match: ['/dashboard'] },
    {
      href: hasPlan ? '/schedule' : '/posisi',
      labelKey: 'tSched',
      match: ['/schedule', '/posisi', '/target', '/jadwal'],
    },
    { href: '/store', labelKey: 'tStore', match: ['/store'] },
    { href: '/account', labelKey: 'tAcct', match: ['/account'] },
  ];

  const themeLabel = theme === 'dark' ? t('toLight') : t('toDark');
  const menuLabel = menuOpen ? t('menu_close') : t('menu_open');

  return (
    <header className="app-nav-wrap">
      <div className="app-nav-shell" ref={navBoxRef}>
        <nav className="app-nav" aria-label={t('nav')}>
          <Link
            className="brand"
            to={hasPlan ? '/dashboard' : '/posisi'}
            aria-label="Khatmine"
          >
            <span className="bm">
              <BrandLogo height={20} smileColorVar="var(--spark)" />
            </span>
            <span className="bt">Khatmine</span>
          </Link>

          <div className="tools">
            <SegmentedControl
              ariaLabel="Bahasa"
              value={lang}
              onChange={setLang}
              options={[
                { value: 'id', label: 'ID' },
                { value: 'en', label: 'EN' },
              ]}
            />
            {isStoreRoute && (
              <IconButton
                aria-label={t('cartT')}
                badgeCount={cartCount}
                onClick={onOpenCart}
              >
                <Icon name="cart" size={18} />
              </IconButton>
            )}
            <IconButton
              aria-label={themeLabel}
              title={themeLabel}
              onClick={toggleTheme}
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
            </IconButton>
            {hasPlan && (
              <button
                ref={menuBtnRef}
                className="ibtn app-menu-btn"
                type="button"
                aria-expanded={menuOpen}
                aria-controls="app-menu"
                aria-label={menuLabel}
                title={menuLabel}
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <Icon name={menuOpen ? 'x' : 'menu'} size={20} />
              </button>
            )}
          </div>
        </nav>

        {hasPlan && (
          <div className="app-menu" id="app-menu" hidden={!menuOpen}>
            {menuItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                aria-current={item.match.includes(pathname) ? 'true' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {t(item.labelKey)}
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
};
