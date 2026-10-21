'use client';

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { IconName } from '../../types';
import { Icon } from './Icon';

export interface BottomTabBarProps {
  hasPlan: boolean;
  t: (key: string) => string;
}

const TAB_MAP: Record<string, 'dash' | 'sched' | 'store' | 'acct'> = {
  '/dashboard': 'dash',
  '/schedule': 'sched',
  '/posisi': 'sched',
  '/target': 'sched',
  '/jadwal': 'sched',
  '/store': 'store',
  '/account': 'acct',
};

export const BottomTabBar: React.FC<BottomTabBarProps> = ({ hasPlan, t }) => {
  const pathname = useLocation().pathname || '/posisi';
  const currentTab = TAB_MAP[pathname] || 'sched';

  if (!hasPlan) return null;

  const tabs: Array<{
    id: 'dash' | 'sched' | 'store' | 'acct';
    href: string;
    labelKey: string;
    icon: IconName;
  }> = [
    { id: 'dash', href: '/dashboard', labelKey: 'tDash', icon: 'home' },
    { id: 'sched', href: hasPlan ? '/schedule' : '/posisi', labelKey: 'tSched', icon: 'cal' },
    { id: 'store', href: '/store', labelKey: 'tStore', icon: 'bag' },
    { id: 'acct', href: '/account', labelKey: 'tAcct', icon: 'user' },
  ];

  return (
    <nav className="tabbar" aria-label={t('nav')}>
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          to={tab.href}
          aria-current={currentTab === tab.id ? 'true' : undefined}
        >
          <Icon name={tab.icon} size={20} />
          {t(tab.labelKey)}
        </Link>
      ))}
    </nav>
  );
};
