import "../shared/styles/tokens.css";
import React, { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AccountPage } from "../features/account";
import { DashboardPage } from "../features/dashboard";
import { KitabPage, MushafPage } from "../features/quran";
import { PrayerPage } from "../features/prayer";
import { JadwalStep, PosisiStep, TargetStep } from "../features/onboarding";
import { SchedulePage } from "../features/schedule";
import { BottomTabBar, Toast, useKhatmine } from "../shared";
import { AppProviders } from "./providers";
import { QuickSettingsDrawer } from "./QuickSettingsDrawer";

function AppShell() {
  const { pathname } = useLocation();
  const { toastMessage } = useKhatmine();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);

  const isReader = pathname === "/quran" || pathname.startsWith("/reader");
  const isProfile = pathname === "/account";

  useLayoutEffect(() => {
    document.body.classList.toggle("reader-mode", isReader);
    document.body.classList.toggle("profile-mode", isProfile);
    return () => {
      document.body.classList.remove("reader-mode");
      document.body.classList.remove("profile-mode");
    };
  }, [isReader, isProfile]);

  // Browser chrome matches the non-Mushaf page background in light/dark mode.
  // MushafPage remains the owner of theme-color on /quran.
  useLayoutEffect(() => {
    if (isReader) return;
    const root = document.documentElement;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) return;
    const syncThemeColor = () => {
      const canvas = getComputedStyle(root).getPropertyValue("--bg-app").trim();
      if (canvas) meta.content = canvas;
    };
    syncThemeColor();
    const observer = new MutationObserver(syncThemeColor);
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, [isReader]);

  useEffect(() => {
    const handleOpen = () => setSettingsOpen(true);
    window.addEventListener("khatmine:openSettingsDrawer", handleOpen);
    // Retain existing menu triggers on the other pages.
    window.addEventListener("khatmine:openSidebar", handleOpen);
    return () => {
      window.removeEventListener("khatmine:openSettingsDrawer", handleOpen);
      window.removeEventListener("khatmine:openSidebar", handleOpen);
    };
  }, []);

  return (
    <>
      <main id="app" className="app-shell">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/kitab" element={<KitabPage />} />
          <Route path="/quran" element={<MushafPage />} />
          <Route path="/reader" element={<Navigate to="/quran" replace />} />
          <Route path="/reader/*" element={<Navigate to="/quran" replace />} />
          <Route path="/prayer" element={<PrayerPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/posisi" element={<PosisiStep />} />
          <Route path="/target" element={<TargetStep />} />
          <Route path="/jadwal" element={<JadwalStep />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>

      {/* Floating Semi-Glass Bottom Nav Dock (v7.2) - hidden during onboarding */}
      {!isReader && !pathname.startsWith("/posisi") && !pathname.startsWith("/target") && !pathname.startsWith("/jadwal") && <BottomTabBar />}

      {/* Avatar-triggered quick settings; full settings remain on /account. */}
      {settingsOpen && <QuickSettingsDrawer onClose={closeSettings} />}

      {/* Toast notifications */}
      <Toast message={toastMessage} />
    </>
  );
}

export default function AstroApp() {
  return (
    <AppProviders>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AppProviders>
  );
}
