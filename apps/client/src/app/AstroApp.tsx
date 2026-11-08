import "../shared/styles/tokens.css";
import React, { useEffect, useRef, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AccountPage } from "../features/account";
import { DashboardPage } from "../features/dashboard";
import { QuranPage, ReaderPage } from "../features/quran";
import { PrayerPage } from "../features/prayer";
import { LandingPage } from "../features/landing";
import { JadwalStep, PosisiStep, TargetStep } from "../features/onboarding";
import { SchedulePage } from "../features/schedule";
import { CartDrawer, StorePage } from "../features/store";
import { AppHeader, BottomTabBar, FooterProfileCard, Toast, useKhatmine, Icon } from "../shared";
import { gsap } from "../shared/lib/gsap";
import { useGsap } from "../shared/hooks/useGsap";
import { ROUTE_ORDER, PROTECTED_PATHS } from "../shared/routes";
import { AppProviders } from "./providers";

const SidebarOverlay = ({ isOpen, onClose, pathname, t }: { isOpen: boolean; onClose: () => void; pathname: string; t: (key: string) => string }) => {
  if (!isOpen) return null;

  const navItems = [
    { id: "home", href: "/dashboard", label: "nav.home", icon: "home" },
    { id: "schedule", href: "/schedule", label: "nav.schedule", icon: "cal" },
    { id: "books", href: "/quran", label: "nav.books", icon: "book" },
    { id: "prayer", href: "/prayer", label: "nav.prayer", icon: "kaaba" },
    { id: "profile", href: "/account", label: "nav.profile", icon: "user" },
  ];

  return (
    <div className="sidebar-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label={t("menu")}>
      <div className="sidebar-panel" onClick={(e) => e.stopPropagation()}>
        <div className="sidebar-header">
          <h2>{t("menu")}</h2>
          <button className="sidebar-close" onClick={onClose} aria-label={t("close")}>
            <Icon name="x" size={20} />
          </button>
        </div>
        <nav className="sidebar-nav" aria-label={t("navigation")}>
          {navItems.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={pathname === item.href || pathname.startsWith(item.href + "/") ? "active" : ""}
              aria-current={pathname === item.href || pathname.startsWith(item.href + "/") ? "true" : undefined}
              onClick={onClose}
            >
              <Icon name={item.icon} size={24} className="ic" />
              {t(item.label)}
            </a>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-profile">
            <div className="sidebar-avatar" aria-hidden="true">K</div>
            <div>
              <div className="sidebar-name">{t("guest")}</div>
              <div className="sidebar-handle">@khatmine</div>
            </div>
          </div>
          <div className="sidebar-actions">
            <a href="/account" className="sidebar-btn" onClick={onClose}>
              <Icon name="cog" size={20} className="ic" />
              {t("settings")}
            </a>
            <a href="#" className="sidebar-btn">
              <Icon name="insta" size={20} className="ic" />
              {t("follow")}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

function AppShell() {
  const {
    lang, setLang, theme, toggleTheme, state, cartCount, setCartOpen, toastMessage, t,
  } = useKhatmine();
  const { pathname } = useLocation();
  const hasPlan = Boolean(state.result);
  const previousOrder = useRef(0);
  const isReader = pathname === "/reader" || pathname.startsWith("/reader/");
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
      ease: "power3.out",
      clearProps: "transform",
    });
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle("has-tabbar", !isReader);
    return () => document.body.classList.remove("has-tabbar");
  }, [isReader]);

  const protectedPath = PROTECTED_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  if (!hasPlan && protectedPath) return <Navigate to="/posisi" replace />;

  return (
    <>
      {!isReader && (
        <AppHeader
          lang={lang}
          setLang={setLang}
          theme={theme}
          toggleTheme={toggleTheme}
          hasPlan={hasPlan}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
          onOpenSidebar={() => setSidebarOpen(true)}
          t={t}
        />
      )}
      <main id="app" ref={mainRef} style={isReader ? { padding: 0, maxWidth: "100%", margin: 0 } : undefined}>
        <Routes>
          <Route path="/posisi" element={<PosisiStep />} />
          <Route path="/target" element={<TargetStep />} />
          <Route path="/jadwal" element={<JadwalStep />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/quran" element={<QuranPage />} />
          <Route path="/reader" element={<ReaderPage />} />
          <Route path="/prayer" element={<PrayerPage />} />
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/store" element={<StorePage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="*" element={<Navigate to="/posisi" replace />} />
        </Routes>
      </main>
      {!isReader && <FooterProfileCard t={t} appVariant />}
      {!isReader && <BottomTabBar t={t} />}
      <SidebarOverlay isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} pathname={pathname} t={t} />
      <CartDrawer />
      <Toast message={toastMessage} />
    </>
  );
}

function RoutedApp() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="*" element={<AppShell />} />
    </Routes>
  );
}

export default function AstroApp() {
  return (
    <AppProviders>
      <BrowserRouter>
        <RoutedApp />
      </BrowserRouter>
    </AppProviders>
  );
}