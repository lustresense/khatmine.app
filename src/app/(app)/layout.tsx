'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { CartDrawer } from '../../features/store';
import { gsap } from '../../shared/lib/gsap';
import { useGsap } from '../../shared/hooks/useGsap';
import {
  AppHeader,
  BottomTabBar,
  FooterProfileCard,
  Toast,
  useKhatmine,
} from '../../shared';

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

export default function AppShellLayout({ children }: { children: React.ReactNode }) {
  const {
    lang,
    setLang,
    theme,
    toggleTheme,
    state,
    cartCount,
    setCartOpen,
    toastMessage,
    t,
  } = useKhatmine();
  const pathname = usePathname();
  const router = useRouter();
  const hasPlan = Boolean(state.result);

  const prevOrderRef = useRef(0);

  const mainRef = useGsap<HTMLElement>(() => {
    const order = ROUTE_ORDER[pathname] ?? 0;
    const dir = order >= prevOrderRef.current ? 1 : -1;
    prevOrderRef.current = order;

    const items = mainRef.current?.children;
    if (!items || items.length === 0) return;

    gsap.fromTo(
      items,
      { x: 26 * dir },
      {
        x: 0,
        duration: 0.3,
        stagger: 0.05,
        ease: 'power3.out',
        clearProps: 'transform',
      }
    );
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle('has-tabbar', hasPlan);
    return () => {
      document.body.classList.remove('has-tabbar');
    };
  }, [hasPlan]);

  useEffect(() => {
    if (hasPlan) return;
    const needsPlan = PROTECTED_PATHS.some(
      (p) => pathname === p || pathname.startsWith(`${p}/`)
    );
    if (needsPlan) {
      router.replace('/posisi');
    }
  }, [hasPlan, pathname, router]);

  return (
    <>
      <AppHeader
        lang={lang}
        setLang={setLang}
        theme={theme}
        toggleTheme={toggleTheme}
        hasPlan={hasPlan}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        t={t}
      />
      <main id="app" ref={mainRef}>
        {children}
      </main>
      <FooterProfileCard t={t} appVariant />
      <BottomTabBar hasPlan={hasPlan} t={t} />
      <CartDrawer />
      <Toast message={toastMessage} />
    </>
  );
}
