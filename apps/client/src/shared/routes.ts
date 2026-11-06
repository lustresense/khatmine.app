import type { IconName } from './types';

export interface RouteConfig {
  path: string;
  order: number;
  label: string;
  icon: IconName;
  navTab: string | null;
  navHeader: boolean;
  requiresPlan: boolean;
}

export const ROUTES = [
  {
    path: '/posisi',
    order: 0,
    label: 'tSched',
    icon: 'cal',
    navTab: '/schedule',
    navHeader: false,
    requiresPlan: false,
  },
  {
    path: '/target',
    order: 1,
    label: 'tSched',
    icon: 'cal',
    navTab: '/schedule',
    navHeader: false,
    requiresPlan: false,
  },
  {
    path: '/jadwal',
    order: 2,
    label: 'tSched',
    icon: 'cal',
    navTab: '/schedule',
    navHeader: false,
    requiresPlan: false,
  },
  {
    path: '/dashboard',
    order: 3,
    label: 'tDash',
    icon: 'home',
    navTab: '/dashboard',
    navHeader: true,
    requiresPlan: false,
  },
  {
    path: '/schedule',
    order: 4,
    label: 'tSched',
    icon: 'cal',
    navTab: '/schedule',
    navHeader: true,
    requiresPlan: true,
  },
  {
    path: '/store',
    order: 5,
    label: 'tStore',
    icon: 'cart',
    navTab: null,
    navHeader: false,
    requiresPlan: false,
  },
  {
    path: '/account',
    order: 6,
    label: 'tAcct',
    icon: 'user',
    navTab: null,
    navHeader: false,
    requiresPlan: false,
  },
  {
    path: '/quran',
    order: 7,
    label: 'tQuran',
    icon: 'book',
    navTab: '/quran',
    navHeader: true,
    requiresPlan: false,
  },
  {
    path: '/reader',
    order: 8,
    label: 'tQuran',
    icon: 'book',
    navTab: '/quran',
    navHeader: false,
    requiresPlan: false,
  },
  {
    path: '/prayer',
    order: 9,
    label: 'tPrayer',
    icon: 'clock',
    navTab: '/prayer',
    navHeader: true,
    requiresPlan: false,
  },
] satisfies RouteConfig[];

export const ROUTE_ORDER: Record<string, number> = Object.fromEntries(
  ROUTES.map(({ path, order }) => [path, order]),
);

export const PROTECTED_PATHS = ROUTES
  .filter(({ requiresPlan }) => requiresPlan)
  .map(({ path }) => path);

export interface TabRoute {
  id: string;
  href: string;
  label: string;
  icon: IconName;
  matches: string[];
}

export const TAB_ROUTES: TabRoute[] = ROUTES
  .filter(({ path, navTab }) => navTab === path)
  .map(({ path, label, icon }) => ({
    id: path.slice(1),
    href: path,
    label,
    icon,
    matches: ROUTES
      .filter((route) => route.navTab === path)
      .map(({ path: match }) => match),
  }));

export const HEADER_ROUTES = ROUTES.filter(({ navHeader }) => navHeader);
