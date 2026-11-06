'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { Language, ThemeMode } from '../../types';
import { HEADER_ROUTES } from '../../routes';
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
  const [menuOpen, setMenuOpen] = useState(false);
  const navBoxRef = useRef<HTMLDivElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const accountLabel = t('tAcct');
  const themeLabel = theme === 'dark' ? t('toLight') : t('toDark');
  const menuLabel = menuOpen ? t('menu_close') : t('menu_open');

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuOpen &&
        navBoxRef.current &&
        !navBoxRef.current.contains(event.target as Node)
      ) {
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
            {pathname === '/store' && (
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
            <Link
              className="ibtn profile-avatar"
              to="/account"
              aria-label={accountLabel}
              title={accountLabel}
            >
              <Icon name="user" size={18} />
            </Link>
            {hasPlan && (
              <button
                ref={menuBtnRef}
                className="ibtn app-menu-btn"
                type="button"
                aria-expanded={menuOpen}
                aria-controls="app-menu"
                aria-label={menuLabel}
                title={menuLabel}
                onClick={() => setMenuOpen((previous) => !previous)}
              >
                <Icon name={menuOpen ? 'x' : 'menu'} size={20} />
              </button>
            )}
          </div>
        </nav>

        {hasPlan && (
          <div className="app-menu" id="app-menu" hidden={!menuOpen}>
            {HEADER_ROUTES.map(({ path: href, label }) => (
              <Link
                key={href}
                to={href}
                aria-current={pathname === href ? 'true' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {t(label)}
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
};
