import '../shared/styles/tokens.css';
import React, { useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AccountPage } from '../features/account';
import { DashboardPage } from '../features/dashboard';
import { LandingPage } from '../features/landing';
import { JadwalStep, PosisiStep, TargetStep } from '../features/onboarding';
import { SchedulePage } from '../features/schedule';
import { CartDrawer, StorePage } from '../features/store';
import { AppHeader, BottomTabBar, FooterProfileCard, Toast, useKhatmine } from '../shared';
import { gsap } from '../shared/lib/gsap';
import { useGsap } from '../shared/hooks/useGsap';
import { AppProviders } from './providers';

const PROTECTED_PATHS = ['/dashboard', '/schedule', '/store', '/account'];
const ROUTE_ORDER: Record<string, number> = {
  '/posisi': 0,
  '/target': 1,
  '/jadwal': 2,
  '/dashboard': 3,
  '/schedule': 4,
  '/store': 5,
  '/account': 6,
};

function AppShell() {
  const {
    lang, setLang, theme, toggleTheme, state, cartCount, setCartOpen, toastMessage, t,
  } = useKhatmine();
  const { pathname } = useLocation();
  const hasPlan = Boolean(state.result);
  const previousOrder = useRef(0);

  const mainRef = useGsap<HTMLElement>(() => {
    const order = ROUTE_ORDER[pathname] ?? 0;
    const direction = order >= previousOrder.current ? 1 : -1;
    previousOrder.current = order;
    const items = mainRef.current?.children;
    if (!items?.length) return;
    gsap.fromTo(items, { x: 26 * direction }, {
      x: 0,
      duration: 0.3,
      stagger: 0.05,
      ease: 'power3.out',
      clearProps: 'transform',
    });
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle('has-tabbar', hasPlan);
    return () => document.body.classList.remove('has-tabbar');
  }, [hasPlan]);

  const protectedPath = PROTECTED_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  if (!hasPlan && protectedPath) return <Navigate to="/posisi" replace />;

  return <>
    <AppHeader lang={lang} setLang={setLang} theme={theme} toggleTheme={toggleTheme}
      hasPlan={hasPlan} cartCount={cartCount} onOpenCart={() => setCartOpen(true)} t={t} />
    <main id="app" ref={mainRef}>
      <Routes>
        <Route path="/posisi" element={<PosisiStep />} />
        <Route path="/target" element={<TargetStep />} />
        <Route path="/jadwal" element={<JadwalStep />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/schedule" element={<SchedulePage />} />
        <Route path="/store" element={<StorePage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="*" element={<Navigate to="/posisi" replace />} />
      </Routes>
    </main>
    <FooterProfileCard t={t} appVariant />
    <BottomTabBar hasPlan={hasPlan} t={t} />
    <CartDrawer />
    <Toast message={toastMessage} />
  </>;
}

function RoutedApp() {
  return <Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="*" element={<AppShell />} />
  </Routes>;
}

export default function AstroApp() {
  return <AppProviders><BrowserRouter><RoutedApp /></BrowserRouter></AppProviders>;
}
