'use client';

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TAB_ROUTES } from '../../routes';
import { Icon } from './Icon';

export interface BottomTabBarProps {
  hasPlan: boolean;
  t: (key: string) => string;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({ hasPlan, t }) => {
  const pathname = useLocation().pathname;

  if (!hasPlan || pathname.startsWith('/reader')) return null;

  return (
    <nav className="tabbar" aria-label={t('nav')}>
      {TAB_ROUTES.map((tab) => (
        <Link
          key={tab.id}
          to={tab.href}
          aria-current={tab.matches.includes(pathname) ? 'true' : undefined}
        >
          <Icon name={tab.icon} size={20} />
          {t(tab.label)}
        </Link>
      ))}
    </nav>
  );
};
