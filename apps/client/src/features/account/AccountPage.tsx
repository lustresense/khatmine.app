import React, { useState } from "react";
import "./account.css";
import { ALL_CITIES, calculatePrayerTimes } from "@khatmine/domain";
import { useNavigate } from "react-router-dom";
import { Button } from "../../shared/components/ui/Button";
import { ConfirmModal } from "../../shared/components/ui/ConfirmModal";
import { Icon } from "../../shared/components/ui/Icon";
import { SegmentedControl } from "../../shared/components/ui/SegmentedControl";
import { useAuth } from "../../shared/context/AuthContext";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { calculateProgress } from "../onboarding";

export const AccountPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    state,
    updateState,
    theme,
    setTheme,
    lang,
    setLang,
    resetPlan,
    syncStatus,
    triggerManualSync,
    manualSyncPending,
    t,
  } = useKhatmine();
  const { user, signIn, signOut, isDemo } = useAuth();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const initial = (state.name || user?.displayName || "K").trim().charAt(0).toUpperCase() || "K";
  const r = state.result;
  const progress = r ? calculateProgress(r, state.checked) : null;
  const city = state.demoCity || "Jakarta";
  const cityPrayer = calculatePrayerTimes(ALL_CITIES.find(c => c.name === city) || ALL_CITIES[0]);

  const readerPrefs = (() => {
    try { return JSON.parse(localStorage.getItem("khatmine-reader-display") || "{}"); }
    catch { return {}; }
  })();
  const [readerDisplay, setReaderDisplay] = useState({
    showTranslation: readerPrefs.showTranslation !== false,
    showLatin: readerPrefs.showLatin === true,
    fontScale: [90, 100, 115].includes(readerPrefs.fontScale) ? readerPrefs.fontScale : 100,
  });
  const saveReaderDisplay = (patch: Partial<typeof readerDisplay>) => {
    const next = { ...readerDisplay, ...patch };
    setReaderDisplay(next);
    try { localStorage.setItem("khatmine-reader-display", JSON.stringify(next)); }
    catch { /* device storage unavailable */ }
  };

  const handleConfirmReset = () => {
    setConfirmResetOpen(false);
    resetPlan();
    navigate("/posisi");
  };

  const isEnglish = lang === "en";

  const syncStatusLabel =
    syncStatus === "synced"
      ? t("syncSynced")
      : syncStatus === "syncing"
        ? t("syncSyncing")
        : syncStatus === "error"
          ? t("syncError")
          : t("syncIdle");

  const displayName = isDemo
    ? "Demo Udin"
    : user
      ? user.displayName || user.email
      : isEnglish
        ? "Guest"
        : "Tamu";

  return (
    <section className="page account-page">
      {/* 1. Header v7.2 Native App */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
        <button
          type="button"
          onClick={() => navigate(-1)}
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "50%",
            background: "transparent",
            border: "none",
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
            color: "var(--text)",
          }}
          title={isEnglish ? "Back" : "Kembali"}
          aria-label={isEnglish ? "Back" : "Kembali"}
        >
          <Icon name="chev-left" size={24} />
        </button>
        <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 700, color: "var(--text)" }}>
          {isEnglish ? "Profile & Settings" : "Profil & Pengaturan"}
        </h1>
      </div>

      <div className="account-stack">
        {/* Card Profil Nama */}
        <div className="card" style={{ background: "var(--bg-panel)", borderRadius: "20px", padding: "18px 20px", border: "none", boxShadow: "0 2px 14px rgba(0,0,0,0.05)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "50%",
                background: "var(--accent)",
                color: "#FFF",
                fontSize: "20px",
                fontWeight: 700,
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              {initial}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <label htmlFor="nm" style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-3)", marginBottom: "4px" }}>
                {isEnglish ? "Nickname" : "Nama Panggilan"}
              </label>
              <input
                id="nm"
                className="input"
                maxLength={30}
                value={state.name || ""}
                placeholder={isEnglish ? "Your name" : "Nama kamu"}
                onChange={(e) => updateState({ name: e.currentTarget.value })}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: "12px",
                  border: "1px solid var(--border)",
                  background: "var(--bg-app)",
                  color: "var(--text)",
                  fontSize: "14px",
                }}
              />
            </div>
          </div>
        </div>

        {/* Card Appearance (3-Mode Theme) & Bahasa */}
        <div className="card" style={{ background: "var(--bg-panel)", borderRadius: "20px", padding: "18px 20px", border: "none", boxShadow: "0 2px 14px rgba(0,0,0,0.05)" }}>
          <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "16px", color: "var(--text)" }}>
            {isEnglish ? "Appearance & Language" : "Tampilan & Bahasa"}
          </h3>

          {/* Theme Mode 3-Opsi: Otomatis, Terang, Gelap */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <span style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 600, fontSize: "13px", color: "var(--text)" }}>
              <Icon name="palette" size={18} />
              {isEnglish ? "Theme" : "Tema"}
            </span>
            <SegmentedControl
              value={theme}
              onChange={(val) => setTheme(val as any)}
              options={[
                { value: "auto", label: isEnglish ? "Auto" : "Otomatis" },
                { value: "light", label: isEnglish ? "Light" : "Terang" },
                { value: "dark", label: isEnglish ? "Dark" : "Gelap" },
              ]}
            />
          </div>

          {/* Penjelasan Mode Otomatis v7.2 */}
          {theme === "auto" && (
            <div
              style={{
                fontSize: "12px",
                lineHeight: "1.5",
                color: "var(--text-3)",
                background: "var(--glass-2)",
                padding: "10px 14px",
                borderRadius: "12px",
                marginBottom: "16px",
              }}
            >
              <p style={{ margin: "0 0 3px 0", fontWeight: 600, color: "var(--text)" }}>
                {isEnglish ? `Automatic theme for ${city}:` : `Tema otomatis untuk ${city}:`}
              </p>
              <span>
                {isEnglish
                  ? `Light mode active from Duha (${cityPrayer.times.dhuha}) until Maghrib (${cityPrayer.times.maghrib}).`
                  : `Mode terang aktif saat Duha (${cityPrayer.times.dhuha}) hingga Maghrib (${cityPrayer.times.maghrib}).`}
              </span>
            </div>
          )}

          {/* Bahasa */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 600, fontSize: "13px", color: "var(--text)" }}>
              <Icon name="globe" size={18} />
              {isEnglish ? "Language" : "Bahasa"}
            </span>
            <SegmentedControl
              value={lang}
              onChange={setLang}
              options={[
                { value: "id", label: "ID" },
                { value: "en", label: "EN" },
              ]}
            />
          </div>
        </div>

        {/* Mushaf defaults share the reader's existing device-local preference key. */}
        <section className="account-card" aria-labelledby="account-reader-title">
          <h3 id="account-reader-title">{isEnglish ? "Mushaf defaults" : "Preferensi Mushaf"}</h3>
          <div className="account-setting">
            <span>{isEnglish ? "Arabic text size" : "Ukuran teks Arab"}</span>
            <div className="account-scale" role="group" aria-label={isEnglish ? "Arabic text size" : "Ukuran teks Arab"}>
              {[90, 100, 115].map((size, index) => <button type="button" key={size} aria-pressed={readerDisplay.fontScale === size} onClick={() => saveReaderDisplay({ fontScale: size })}>{["A−", "A", "A+"][index]}</button>)}
            </div>
          </div>
          <label className="account-setting"><span>{isEnglish ? "Show translation" : "Tampilkan terjemahan"}</span><input type="checkbox" checked={readerDisplay.showTranslation} onChange={e => saveReaderDisplay({ showTranslation: e.currentTarget.checked })} /></label>
          <label className="account-setting"><span>{isEnglish ? "Show Latin transliteration" : "Tampilkan latin"}</span><input type="checkbox" checked={readerDisplay.showLatin} onChange={e => saveReaderDisplay({ showLatin: e.currentTarget.checked })} /></label>
          <p className="account-note">{isEnglish ? "Saved on this device; Reader applies defaults when opened." : "Tersimpan di perangkat ini; Reader memakai preferensi saat dibuka."}</p>
        </section>

        {/* Prayer schedule already uses this persisted city; advanced settings are not wired. */}
        <section className="account-card" aria-labelledby="account-prayer-title">
          <h3 id="account-prayer-title">{isEnglish ? "Prayer schedule" : "Jadwal salat"}</h3>
          <label className="account-setting account-city"><span>{isEnglish ? "Default city" : "Kota default"}</span>
            <select aria-label={isEnglish ? "Default city" : "Kota default"} value={city} onChange={e => updateState({ demoCity: e.currentTarget.value })}>
              {ALL_CITIES.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}
            </select>
          </label>
          <p className="account-note">{isEnglish ? "Calculation method, per-prayer alerts, and reminder offsets are not supported here yet." : "Metode hitung, pengingat lokal, dan jeda per salat belum tersedia."}</p>
        </section>

        {/* Card Rencana Khatam */}
        <div className="card" style={{ background: "var(--bg-panel)", borderRadius: "20px", padding: "18px 20px", border: "none", boxShadow: "0 2px 14px rgba(0,0,0,0.05)" }}>
          <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "16px", color: "var(--text)" }}>
            {isEnglish ? "Reading Plan" : "Rencana Khatam"}
          </h3>
          {r && progress ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: 600, fontSize: "14px", color: "var(--text)" }}>{state.kitab || "Al-Qur'an"}</span>
                <span style={{ fontSize: "13px", color: "var(--text-3)" }}>
                  {progress.pct}% &middot; {r.schedule?.length || 30} {t("days")}
                </span>
              </div>
              <Button onClick={() => setConfirmResetOpen(true)} style={{ alignSelf: "flex-start", border: "none" }}>
                <Icon name="reset" size={14} />
                {t("resetPlan")}
              </Button>
            </div>
          ) : (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "13px", color: "var(--text-3)" }}>{t("planNone")}</span>
              <Button size="sm" onClick={() => navigate("/posisi")} style={{ border: "none" }}>
                {t("noPlanB")}
              </Button>
            </div>
          )}
        </div>

        {/* Card Cloud Sync */}
        <div className="card" style={{ background: "var(--bg-panel)", borderRadius: "20px", padding: "18px 20px", border: "none", boxShadow: "0 2px 14px rgba(0,0,0,0.05)" }}>
          <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "16px", color: "var(--text)" }}>
            {t("cloudSec")}
          </h3>
          {user ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "14px", fontWeight: 600, color: "var(--text)" }}>
                  <Icon name="user" size={16} />
                  {displayName}
                </span>
                <span style={{ fontSize: "12px", color: "var(--text-3)" }}>{syncStatusLabel}</span>
              </div>
              {isDemo && (
                <p style={{ fontSize: "12px", color: "var(--text-3)", margin: 0 }}>
                  {isEnglish ? "Demo mode — cloud sync disabled" : "Mode demo — sinkron cloud dinonaktifkan"}
                </p>
              )}
              <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
                <Button size="sm" onClick={triggerManualSync} disabled={manualSyncPending || isDemo} style={{ border: "none" }}>
                  {manualSyncPending ? t("syncSyncing") : t("syncNow")}
                </Button>
                <Button size="sm" onClick={() => signOut()} style={{ border: "none" }}>
                  {t("signOut")}
                </Button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "13px", color: "var(--text-3)" }}>{t("guestMode")}</span>
              <Button size="sm" variant="ink" onClick={() => signIn()} style={{ border: "none" }}>
                {t("signInGoogle")}
              </Button>
            </div>
          )}
        </div>
      </div>

      <footer className="account-support">
        <a href="https://trakteer.id/khatmine/tip" target="_blank" rel="noopener noreferrer">{isEnglish ? "Buy us a kolak" : "Sedekah kolak"}</a>
        <a href="https://www.tiktok.com/@khatmine.app" target="_blank" rel="noopener noreferrer">TikTok @khatmine.app</a>
        <a href="https://www.instagram.com/khatmine.app" target="_blank" rel="noopener noreferrer">Instagram @khatmine.app</a>
        <span>{isEnglish ? "Version" : "Versi"} 3.0.0</span>
      </footer>

      <ConfirmModal
        open={confirmResetOpen}
        title={t("confT")}
        description={t("confD")}
        confirmLabel={t("yes")}
        cancelLabel={t("cancel")}
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </section>
  );
};

export default AccountPage;
