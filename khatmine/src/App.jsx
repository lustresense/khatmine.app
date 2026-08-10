import { useState, useEffect, useCallback, useRef } from "react";
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import "./index.css";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useSyncEngine } from "./hooks/useSyncEngine";
import { useAuth } from "./context/AuthContext";
import { PROFILES } from "./data/profiles";
import { gToH } from "./utils/hijri";
import { translations, t as tFn } from "./i18n/translations";

import SplashScreen from "./components/SplashScreen";
import Header from "./components/Header";
import LoginPage from "./components/LoginPage";
import RequireAuth from "./components/RequireAuth";
import Step1Config from "./components/Step1Config";
import Step2Target from "./components/Step2Target";
import Step3Profile from "./components/Step3Profile";
import Step4Result from "./components/Step4Result";
import AdBanner from "./components/AdBanner";
import ConfirmDialog from "./components/ConfirmDialog";
import TutorialOverlay from "./components/TutorialOverlay";
import CelebrationScreen from "./components/CelebrationScreen";
import Icon from "./components/Icon";
import AboutPage from "./components/AboutPage";
import CopyrightFooter from "./components/CopyrightFooter";
import LandingPage from "./components/LandingPage";
import AppNavbar from "./components/AppNavbar";
import DashboardPage from "./components/DashboardPage";
import StorePage from "./components/StorePage";
import AccountPage from "./components/AccountPage";
import AffiliateModal from "./components/AffiliateModal";

export default function App() {
  const { user, getAuthToken, loading: authLoading, isMockAuth } = useAuth();
  const sync = useSyncEngine();
  const navigate = useNavigate();
  const location = useLocation();
  const prevUserRef = useRef(null);

  const [theme, setTheme] = useLocalStorage("khatmine_theme", "light");
  const [lang, setLang] = useLocalStorage("khatmine_lang", "id");
  const [showSplash, setShowSplash] = useState(true);
  const [showLoading, setShowLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [tutorialDone, setTutorialDone] = useLocalStorage("khatmine_tutorial_done", false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationShown, setCelebrationShown] = useLocalStorage("khatmine_celebrated", false);
  const [scheduleOpen, setScheduleOpen] = useState(true);
  const [syncedFromBackend, setSyncedFromBackend] = useState(false);
  const [showAffiliateModal, setShowAffiliateModal] = useState(false);

  const [appState, setAppState] = useLocalStorage("khatmine_state", {
    step: 1,
    kitabName: "Al-Qur'an",
    totalPages: "604",
    currentPage: "0",
    targetMode: "days",
    targetDays: "",
    dateRange: { start: null, end: null },
    rangeStep: "start",
    profileId: "santri",
    customSlots: [],
    result: null,
  });
  const [checkedSessions, setCheckedSessions] = useLocalStorage("khatmine_checked", {});

  const t = useCallback((key, vars) => tFn(translations, lang, key, vars), [lang]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("lang", lang === "id" ? "id" : "en");
  }, [lang]);

  // Set body gradient class for landing page
  useEffect(() => {
    const isLanding = location.pathname === "/";
    document.body.classList.toggle("landing-gradient-light", isLanding && theme === "light");
    document.body.classList.toggle("landing-gradient-dark", isLanding && theme === "dark");
    return () => {
      document.body.classList.remove("landing-gradient-light", "landing-gradient-dark");
    };
  }, [location.pathname, theme]);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.pathname]);

  useEffect(() => {
    if (isMockAuth) {
      setSyncedFromBackend(true);
      return;
    }

    if (user && prevUserRef.current?.uid !== user.uid && !syncedFromBackend) {
      getAuthToken()
        .then((token) => sync.initialSync(user, token, appState))
        .then((mergedState) => {
          if (mergedState.kitabName !== undefined) {
            setAppState((prev) => ({ ...prev, ...mergedState }));
          }
          setSyncedFromBackend(true);
        })
        .catch((err) => {
          console.warn("[App] Initial sync failed:", err.message);
          setSyncedFromBackend(true);
        });
    }

    prevUserRef.current = user;

    if (!user) {
      setSyncedFromBackend(false);
    }
  }, [user, syncedFromBackend, appState, getAuthToken, sync, setAppState, isMockAuth]);

  const toggleTheme = () => setTheme((prev) => (prev === "light" ? "dark" : "light"));
  const updateState = useCallback(
    (updates) => setAppState((prev) => ({ ...prev, ...updates })),
    [setAppState]
  );

  const toggleSession = useCallback(
    (key) => {
      setCheckedSessions((prev) => {
        const updated = { ...prev, [key]: !prev[key] };

        if (user && !isMockAuth) {
          getAuthToken()
            .then((token) => {
              sync.syncProgressSync(user, token, {
                currentPage: parseInt(appState.currentPage) || 0,
                checklist: updated,
                streakDays: 0,
                lastReadDate: new Date().toISOString().split("T")[0],
              });
            })
            .catch(() => {
              // Offline path is handled by sync engine queue.
            });
        }

        return updated;
      });
      // Trigger affiliate modal contextually after session check-in
      setShowAffiliateModal(true);
    },
    [user, getAuthToken, appState.currentPage, sync, setCheckedSessions, isMockAuth]
  );

  const remaining = Math.max(
    0,
    parseInt(appState.totalPages || 604) - parseInt(appState.currentPage || 0)
  );

  useEffect(() => {
    if (location.pathname === "/schedule" && appState.result && !celebrationShown) {
      const schedule = appState.result.schedule || [];
      const isChecked = (key, pages) => pages === 0 || !!checkedSessions?.[key];
      const totalPages = schedule.reduce((a, d) => a + d.sessions.reduce((b, ss) => b + ss.pages, 0), 0);
      const completedPages = schedule.reduce((a, d, i) => {
        return a + d.sessions.reduce((b, ss) => b + (isChecked(`${i}_${ss.name}`, ss.pages) ? ss.pages : 0), 0);
      }, 0);
      if (totalPages > 0 && completedPages >= totalPages) {
        setShowCelebration(true);
        setCelebrationShown(true);
      }
    }
  }, [checkedSessions, location.pathname, appState.result, celebrationShown, setCelebrationShown]);

  useEffect(() => {
    if (location.pathname === "/schedule" && !tutorialDone && !showLoading) {
      const timer = setTimeout(() => setShowTutorial(true), 500);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [location.pathname, showLoading, tutorialDone]);

  const computeResult = useCallback(() => {
    setShowLoading(true);

    setTimeout(() => {
      const total = parseInt(appState.totalPages) || 604;
      const curr = parseInt(appState.currentPage) || 0;
      const rem = total - curr;

      let days;
      let startDate = new Date();
      let endDate;

      if (appState.targetMode === "days") {
        days = parseInt(appState.targetDays, 10);
        endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + days - 1);
      } else {
        startDate = new Date(appState.dateRange.start);
        endDate = new Date(appState.dateRange.end);
        days = Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
      }

      const pagesPerDay = rem / days;
      const juzPerDay = pagesPerDay / 20;

      let profile;
      if (appState.profileId === "custom" && appState.customSlots?.length > 0) {
        const totalCustomPages = appState.customSlots.reduce((a, s) => a + s.pages, 0);
        profile = {
          ...PROFILES.find((p) => p.id === "custom"),
          slots: appState.customSlots.map((s) => ({
            ...s,
            pct: totalCustomPages > 0 ? s.pages / totalCustomPages : 0,
          })),
        };
      } else {
        profile = PROFILES.find((p) => p.id === appState.profileId);
      }

      const schedule = Array.from({ length: days }).map((_, i) => {
        const d = new Date(startDate);
        d.setDate(d.getDate() + i);
        const h = gToH(d.getFullYear(), d.getMonth() + 1, d.getDate());
        const pageStart = curr + Math.round(i * pagesPerDay) + 1;
        const pageEnd = Math.min(total, curr + Math.round((i + 1) * pagesPerDay));
        const dayPages = pageEnd - pageStart + 1;

        return {
          date: d.toISOString(),
          hDate: h,
          pageStart,
          pageEnd,
          dayPages,
          sessions: profile.slots.map((slot) => ({
            ...slot,
            pages: Math.round(slot.pct * dayPages),
          })),
        };
      });

      const resultData = {
        rem,
        days,
        pagesPerDay,
        juzPerDay,
        profile,
        schedule,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        total,
        curr,
      };

      try {
        localStorage.setItem(
          "khatmine_tempWizardData",
          JSON.stringify({
            ...appState,
            result: resultData,
          })
        );
      } catch {
        // ignore localStorage errors
      }

      updateState({ result: resultData });
      setCheckedSessions({});
      setCelebrationShown(false);
      setScheduleOpen(true);
      setTutorialDone(false);
      setShowLoading(false);

      if (user) {
        navigate("/schedule");

        if (!isMockAuth) {
          getAuthToken()
            .then((token) => {
              sync.saveProfileSync(user, token, {
                fullName: appState.kitabName,
                totalPages: total,
                targetDate:
                  appState.targetMode === "range" && appState.dateRange.end
                    ? new Date(appState.dateRange.end).toISOString().split("T")[0]
                    : `${days} days`,
                profileType: appState.profileId,
                currentPage: curr,
                customSlots: appState.profileId === "custom" ? appState.customSlots : [],
              });
            })
            .catch(() => {
              // Offline path handled by sync queue.
            });
        }
      } else {
        navigate("/login");
      }
    }, 3000);
  }, [
    appState,
    user,
    getAuthToken,
    sync,
    setCheckedSessions,
    setCelebrationShown,
    isMockAuth,
    navigate,
    setScheduleOpen,
    setTutorialDone,
    updateState,
  ]);

  const canStep2 =
    appState.currentPage !== "" &&
    appState.totalPages !== "" &&
    parseInt(appState.currentPage, 10) < parseInt(appState.totalPages, 10);

  const canStep3 =
    appState.targetMode === "days"
      ? appState.targetDays !== "" && parseInt(appState.targetDays, 10) > 0
      : appState.dateRange.start && appState.dateRange.end;

  const resetFlow = () => {
    updateState({ result: null });
    setCheckedSessions({});
    setCelebrationShown(false);
    setTutorialDone(false);
    setShowConfirm(false);
    setSyncedFromBackend(false);
    navigate("/posisi");
  };

  const finishSplash = useCallback(() => setShowSplash(false), []);
  const finishTutorial = () => {
    setShowTutorial(false);
    setTutorialDone(true);
  };

  const pagesPerDayEstimate =
    remaining /
    (appState.targetMode === "days" && parseInt(appState.targetDays, 10) > 0
      ? parseInt(appState.targetDays, 10)
      : appState.dateRange.start && appState.dateRange.end
        ? Math.round(
            (new Date(appState.dateRange.end) - new Date(appState.dateRange.start)) /
              (1000 * 60 * 60 * 24)
          ) + 1
        : 30);

  const isLoginPage = location.pathname === "/login";
  const isLandingPage = location.pathname === "/";
  const isAboutPage = location.pathname === "/about";
  const isWizardPage = ["/posisi", "/target", "/jadwal"].includes(location.pathname);

  if (authLoading) {
    return (
      <div style={styles.centered}>
        <div className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }

  if (showSplash) {
    return <SplashScreen onFinish={finishSplash} t={t} />;
  }

  if (showLoading) {
    return (
      <div style={styles.loadingScreen}>
        <div style={{ marginBottom: 24, textAlign: "center" }}>
          <div className="loading-spinner" style={{ margin: "0 auto 16px" }} />
          <div style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>
            {t("loading_title")}
          </div>
          <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{t("loading_desc")}</div>
        </div>
        <AdBanner />
      </div>
    );
  }

  if (isLoginPage) {
    if (user) {
      return <Navigate to={appState.result ? "/schedule" : "/dashboard"} replace />;
    }

    return (
      <div className="app-container app-container--full">
        {showConfirm && (
          <ConfirmDialog
            title={t("confirm_title")}
            description={t("confirm_desc")}
            confirmLabel={t("confirm_yes")}
            cancelLabel={t("confirm_no")}
            onConfirm={resetFlow}
            onCancel={() => setShowConfirm(false)}
          />
        )}
        <LoginPage t={t} />
      </div>
    );
  }

  return (
    <div className={isAboutPage ? "about-container" : isLandingPage ? "landing-shell" : "app-container"}>
      {showConfirm && (
        <ConfirmDialog
          title={t("confirm_title")}
          description={t("confirm_desc")}
          confirmLabel={t("confirm_yes")}
          cancelLabel={t("confirm_no")}
          onConfirm={resetFlow}
          onCancel={() => setShowConfirm(false)}
        />
      )}
      {showTutorial && (
        <TutorialOverlay onFinish={finishTutorial} t={t} onExpandSchedule={() => setScheduleOpen(true)} />
      )}
      {showCelebration && <CelebrationScreen onClose={() => setShowCelebration(false)} t={t} />}
      <AffiliateModal open={showAffiliateModal} onClose={() => setShowAffiliateModal(false)} />

      {/* Header is handled by AppNavbar for dashboard/protected routes, LandingPage handles its own */}

      {isWizardPage && (
        <>
          <Header theme={theme} toggleTheme={toggleTheme} lang={lang} setLang={setLang} t={t} showMenu={false} />
          <div style={styles.stepRow}>
            {[1, 2, 3].map((n) => {
              const currentStep = location.pathname === "/target" ? 2 : location.pathname === "/jadwal" ? 3 : 1;
              return (
                <div key={n} style={styles.stepItem}>
                  <div
                    style={{
                      ...styles.stepDot,
                      background: currentStep >= n ? "var(--bg-secondary)" : "var(--bg-tertiary)",
                      color: currentStep >= n ? "var(--text-accent)" : "var(--text-muted)",
                      fontWeight: currentStep >= n ? 700 : 400,
                      border:
                        currentStep >= n
                          ? "2px solid var(--border-accent)"
                          : "1px solid var(--border-color)",
                    }}
                  >
                    {currentStep > n ? <Icon name="Check" size={14} /> : n}
                  </div>
                  <div
                    style={{
                      ...styles.stepLabel,
                      color: currentStep >= n ? "var(--text-primary)" : "var(--text-secondary)",
                    }}
                  >
                    {t(["step_posisi", "step_target", "step_jadwal"][n - 1])}
                  </div>
                </div>
              );
            })}
            <div style={styles.stepLine} />
          </div>
        </>
      )}

      <Routes>
        <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <LandingPage t={t} />} />
        <Route path="/about" element={<AboutPage t={t} />} />

        <Route
          path="/login"
          element={
            user ? <Navigate to={appState.result ? "/schedule" : "/dashboard"} replace /> : <LoginPage t={t} />
          }
        />

        <Route
          path="/posisi"
          element={
            <div style={styles.wizardShell}>
              <Step1Config
                kitabName={appState.kitabName}
                setKitabName={(v) => updateState({ kitabName: v })}
                totalPages={appState.totalPages}
                setTotalPages={(v) => updateState({ totalPages: v })}
                currentPage={appState.currentPage}
                setCurrentPage={(v) => updateState({ currentPage: v })}
                onNext={() => navigate("/target")}
                canNext={canStep2}
                t={t}
              />
            </div>
          }
        />

        <Route
          path="/target"
          element={
            canStep2 ? (
              <div style={styles.wizardShell}>
                <Step2Target
                  lang={lang}
                  targetMode={appState.targetMode}
                  setTargetMode={(v) => updateState({ targetMode: v })}
                  targetDays={appState.targetDays}
                  setTargetDays={(v) => updateState({ targetDays: v })}
                  dateRange={{
                    ...appState.dateRange,
                    start: appState.dateRange.start ? new Date(appState.dateRange.start) : null,
                    end: appState.dateRange.end ? new Date(appState.dateRange.end) : null,
                  }}
                  setDateRange={(v) =>
                    updateState({
                      dateRange: {
                        start: v.start instanceof Date ? v.start.toISOString() : v.start,
                        end: v.end instanceof Date ? v.end.toISOString() : v.end,
                      },
                    })
                  }
                  rangeStep={appState.rangeStep}
                  setRangeStep={(v) => updateState({ rangeStep: v })}
                  remaining={remaining}
                  onNext={() => navigate("/jadwal")}
                  canNext={canStep3}
                  onBack={() => navigate("/posisi")}
                  t={t}
                />
              </div>
            ) : (
              <Navigate to="/posisi" replace />
            )
          }
        />

        <Route
          path="/jadwal"
          element={
            canStep2 && canStep3 ? (
              <div style={styles.wizardShell}>
                <Step3Profile
                  profileId={appState.profileId}
                  setProfileId={(v) => updateState({ profileId: v })}
                  customSlots={appState.customSlots}
                  setCustomSlots={(v) => updateState({ customSlots: v })}
                  pagesPerDay={pagesPerDayEstimate}
                  onNext={computeResult}
                  onBack={() => navigate("/target")}
                  t={t}
                />
              </div>
            ) : (
              <Navigate to={canStep2 ? "/target" : "/posisi"} replace />
            )
          }
        />

        <Route
          path="/dashboard"
          element={
            <RequireAuth>
              <div style={{ position: "relative" }}>
                <DashboardPage
                  appState={appState}
                  checkedSessions={checkedSessions}
                  t={t}
                  lang={lang}
                  onReset={() => setShowConfirm(true)}
                />
                <AppNavbar t={t} theme={theme} toggleTheme={toggleTheme} lang={lang} setLang={setLang} />
              </div>
            </RequireAuth>
          }
        />

        <Route
          path="/schedule"
          element={
            <RequireAuth>
              <div style={{ position: "relative" }}>
                {appState.result ? (
                  <div style={styles.scheduleShell}>
                    <Step4Result
                      lang={lang}
                      result={appState.result}
                      kitabName={appState.kitabName}
                      onReset={() => setShowConfirm(true)}
                      checkedSessions={checkedSessions}
                      toggleSession={toggleSession}
                      t={t}
                      scheduleOpen={scheduleOpen}
                      setScheduleOpen={setScheduleOpen}
                      showReset={false}
                    />
                  </div>
                ) : (
                  <DashboardPage
                    appState={appState}
                    checkedSessions={checkedSessions}
                    t={t}
                    lang={lang}
                    onReset={() => setShowConfirm(true)}
                  />
                )}
                <AppNavbar t={t} theme={theme} toggleTheme={toggleTheme} lang={lang} setLang={setLang} />
              </div>
            </RequireAuth>
          }
        />

        <Route
          path="/store"
          element={
            <RequireAuth>
              <div style={{ position: "relative" }}>
                <StorePage t={t} />
                <AppNavbar t={t} theme={theme} toggleTheme={toggleTheme} lang={lang} setLang={setLang} />
              </div>
            </RequireAuth>
          }
        />

        <Route
          path="/account"
          element={
            <RequireAuth>
              <div style={{ position: "relative" }}>
                <AccountPage theme={theme} setTheme={setTheme} lang={lang} setLang={setLang} t={t} />
                <AppNavbar t={t} theme={theme} toggleTheme={toggleTheme} lang={lang} setLang={setLang} />
              </div>
            </RequireAuth>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Show footer on all pages except landing (which has its own) */}
      {!isLandingPage && <CopyrightFooter />}
    </div>
  );
}

const styles = {
  centered: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingScreen: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  wizardShell: {
    maxWidth: 600,
    margin: "0 auto",
    width: "100%",
  },
  scheduleShell: {
    maxWidth: 760,
    margin: "0 auto",
    width: "100%",
    paddingBottom: 92,
  },
  stepRow: {
    display: "flex",
    justifyContent: "center",
    gap: 32,
    marginBottom: 28,
    position: "relative",
  },
  stepLine: {
    position: "absolute",
    top: 16,
    left: "20%",
    right: "20%",
    height: 2,
    background: "var(--border-color)",
    zIndex: 0,
  },
  stepItem: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 6,
    zIndex: 1,
    position: "relative",
  },
  stepDot: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 13,
    transition: "all 0.3s",
  },
  stepLabel: {
    fontSize: 13,
    transition: "color 0.3s",
    fontWeight: 600,
  },
};
