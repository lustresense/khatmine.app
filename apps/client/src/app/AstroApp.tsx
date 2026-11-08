import "../shared/styles/tokens.css";
import React, { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { AccountPage } from "../features/account";
import { DashboardPage } from "../features/dashboard";
import { QuranPage, ReaderPage } from "../features/quran";
import { PrayerPage } from "../features/prayer";
import { LandingPage } from "../features/landing";
import { JadwalStep, PosisiStep, TargetStep } from "../features/onboarding";
import { SchedulePage } from "../features/schedule";
import { BottomTabBar, Icon, Toast, useKhatmine } from "../shared";
import { AppProviders } from "./providers";

function SidebarModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const { lang } = useKhatmine();
  const isEnglish = lang === "en";

  if (!isOpen) return null;

  const handleNav = (path: string) => {
    onClose();
    navigate(path);
  };

  return (
    <div className="backdrop sidebar-backdrop" id="backdrop" onClick={onClose}>
      <aside
        className="sidebar-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sidebarTitle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="between">
          <h2 id="sidebarTitle">Khatmine</h2>
          <button
            className="icon-btn"
            type="button"
            onClick={onClose}
            aria-label={isEnglish ? "Close menu" : "Tutup menu"}
          >
            <Icon name="x" size={18} />
          </button>
        </div>
        <div className="side-links">
          <button type="button" onClick={() => handleNav("/dashboard")}>
            <Icon name="home" size={20} /> {isEnglish ? "Home" : "Beranda"}
          </button>
          <button type="button" onClick={() => handleNav("/schedule")}>
            <Icon name="cal" size={20} /> {isEnglish ? "Schedule" : "Jadwal"}
          </button>
          <button type="button" onClick={() => handleNav("/reader")}>
            <Icon name="book" size={20} /> {isEnglish ? "Continue reading" : "Lanjut membaca"}
          </button>
          <button type="button" onClick={() => handleNav("/quran")}>
            <Icon name="bookmark" size={20} /> {isEnglish ? "Bookmarks & library" : "Penanda dan katalog"}
          </button>
          <button type="button" onClick={() => handleNav("/prayer")}>
            <Icon name="clock" size={20} /> {isEnglish ? "Prayer" : "Salat"}
          </button>
          <button type="button" onClick={() => handleNav("/account")}>
            <Icon name="user" size={20} /> {isEnglish ? "Account & settings" : "Akun & pengaturan"}
          </button>
        </div>
      </aside>
    </div>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const { state, toastMessage } = useKhatmine();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isReader = pathname.startsWith("/reader");
  const isProfile = pathname === "/account";

  useEffect(() => {
    document.body.classList.toggle("reader-mode", isReader);
    document.body.classList.toggle("profile-mode", isProfile);
    return () => {
      document.body.classList.remove("reader-mode");
      document.body.classList.remove("profile-mode");
    };
  }, [isReader, isProfile]);

  useEffect(() => {
    const handleOpen = () => setSidebarOpen(true);
    window.addEventListener("khatmine:openSidebar", handleOpen);
    return () => window.removeEventListener("khatmine:openSidebar", handleOpen);
  }, []);

  const hasPlan = Boolean(state.result);
  const protectedRoutes = ["/dashboard", "/schedule", "/quran", "/reader", "/prayer", "/account"];
  const isProtected = protectedRoutes.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );

  if (!hasPlan && isProtected) {
    return <Navigate to="/posisi" replace />;
  }

  return (
    <>
      <main id="app" className="app-shell">
        <Routes>
          <Route path="/posisi" element={<PosisiStep />} />
          <Route path="/target" element={<TargetStep />} />
          <Route path="/jadwal" element={<JadwalStep />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/quran" element={<QuranPage />} />
          <Route path="/reader" element={<ReaderPage />} />
          <Route path="/prayer" element={<PrayerPage />} />
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="*" element={<Navigate to="/posisi" replace />} />
        </Routes>
      </main>

      {/* Floating Semi-Glass Bottom Nav Dock (v7.2) */}
      <BottomTabBar />

      {/* Sidebar Overlay */}
      <SidebarModal isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Toast notifications */}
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
