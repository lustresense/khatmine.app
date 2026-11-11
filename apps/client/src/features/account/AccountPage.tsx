import React, { useState } from "react";
import "./account.css";
import { ALL_CITIES, calculatePrayerTimes, PRAYER_CALCULATION_METHODS } from "@khatmine/domain";
import { useNavigate } from "react-router-dom";
import { Button } from "../../shared/components/ui/Button";
import { ConfirmModal } from "../../shared/components/ui/ConfirmModal";
import { Icon } from "../../shared/components/ui/Icon";
import { SegmentedControl } from "../../shared/components/ui/SegmentedControl";
import { useAuth } from "../../shared/context/AuthContext";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { calculateProgress } from "../onboarding";

const PRAYER_SETTINGS_KEY = "khatmine-prayer-advanced-settings";
const KHGT_CORRECTION_KEY = "khatmine-khgt-correction";
const READER_PAPER_KEY = "khatmine-reader-paper";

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
  const cityPreset = ALL_CITIES.find(c => c.name.toLowerCase() === city.toLowerCase()) || ALL_CITIES[0];
  const cityPrayer = calculatePrayerTimes(cityPreset);

  const isEnglish = lang === "en";

  // Reader display preferences
  const readerPrefs = (() => {
    try { return JSON.parse(localStorage.getItem("khatmine-reader-display") || "{}"); }
    catch { return {}; }
  })();
  const [readerDisplay, setReaderDisplay] = useState({
    showTranslation: readerPrefs.showTranslation !== false,
    showLatin: readerPrefs.showLatin === true,
    fontScale: [90, 100, 115].includes(readerPrefs.fontScale) ? readerPrefs.fontScale : 100,
  });
  const [paperPreset, setPaperPreset] = useState(() => {
    try { return localStorage.getItem(READER_PAPER_KEY) || "madinah"; }
    catch { return "madinah"; }
  });

  const saveReaderDisplay = (patch: Partial<typeof readerDisplay>) => {
    const next = { ...readerDisplay, ...patch };
    setReaderDisplay(next);
    try { localStorage.setItem("khatmine-reader-display", JSON.stringify(next)); }
    catch {}
  };

  const savePaperPreset = (preset: string) => {
    setPaperPreset(preset);
    try { localStorage.setItem(READER_PAPER_KEY, preset); }
    catch {}
  };

  // Prayer Advanced Settings (Item 9)
  const [prayerSettings, setPrayerSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(PRAYER_SETTINGS_KEY);
      return saved ? JSON.parse(saved) : {
        method: "kemenag",
        madhab: "shafi",
        corrections: { fajr: 0, sunrise: 0, dhuha: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
        notificationsEnabled: true,
        leadMinutes: 0,
      };
    } catch {
      return {
        method: "kemenag",
        madhab: "shafi",
        corrections: { fajr: 0, sunrise: 0, dhuha: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
        notificationsEnabled: true,
        leadMinutes: 0,
      };
    }
  });

  const savePrayerSettings = (patch: Partial<typeof prayerSettings>) => {
    const next = { ...prayerSettings, ...patch };
    setPrayerSettings(next);
    try { localStorage.setItem(PRAYER_SETTINGS_KEY, JSON.stringify(next)); }
    catch {}
  };

  const updateCorrection = (prayerKey: string, delta: number) => {
    const current = (prayerSettings.corrections as any)[prayerKey] || 0;
    const clamped = Math.max(-15, Math.min(15, current + delta));
    savePrayerSettings({
      corrections: {
        ...prayerSettings.corrections,
        [prayerKey]: clamped,
      },
    });
  };

  const resetCorrections = () => {
    savePrayerSettings({
      corrections: { fajr: 0, sunrise: 0, dhuha: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
    });
  };

  // KHGT Calendar Stepper (Item 9)
  const [khgtOffset, setKhgtOffset] = useState<number>(() => {
    try { return parseInt(localStorage.getItem(KHGT_CORRECTION_KEY) || "0", 10) || 0; }
    catch { return 0; }
  });

  const updateKhgtOffset = (delta: number) => {
    const next = Math.max(-2, Math.min(2, khgtOffset + delta));
    setKhgtOffset(next);
    try { localStorage.setItem(KHGT_CORRECTION_KEY, String(next)); }
    catch {}
  };

  const handleConfirmReset = () => {
    setConfirmResetOpen(false);
    resetPlan();
    navigate("/posisi");
  };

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
    <section className="page account-page profile-page">
      {/* 1. Header */}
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

      <div className="account-stack profile-stack">
        {/* Card Profil Nama */}
        <div className="card profile-card" style={{ background: "var(--bg-panel)", borderRadius: "20px", padding: "18px 20px", border: "1px solid var(--border)", boxShadow: "0 2px 14px rgba(0,0,0,0.05)" }}>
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
                  borderRadius: "999px",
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
        <div className="card profile-card" style={{ background: "var(--bg-panel)", borderRadius: "20px", padding: "18px 20px", border: "1px solid var(--border)", boxShadow: "0 2px 14px rgba(0,0,0,0.05)" }}>
          <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "16px", color: "var(--text)" }}>
            {isEnglish ? "Appearance & Language" : "Tampilan & Bahasa"}
          </h3>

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

        {/* Card Preferensi Mushaf & Preset Kertas (Item 10) */}
        <div className="card profile-card" style={{ background: "var(--bg-panel)", borderRadius: "20px", padding: "18px 20px", border: "1px solid var(--border)", boxShadow: "0 2px 14px rgba(0,0,0,0.05)" }}>
          <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "16px", color: "var(--text)" }}>
            📖 {isEnglish ? "Mushaf Defaults & Paper" : "Preferensi Mushaf & Kertas"}
          </h3>

          {/* Paper Preset */}
          <div style={{ marginBottom: "14px" }}>
            <span style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "var(--text)", marginBottom: "8px" }}>
              {isEnglish ? "Reading Paper Tone" : "Pilihan Warna Kertas Tilawah"}
            </span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "6px" }}>
              {[
                { key: "madinah", label: "Madinah", bg: "#FBF8EE", color: "#243026" },
                { key: "sepia", label: "Sepia", bg: "#F4ECD8", color: "#2A2218" },
                { key: "teduh", label: "Teduh", bg: "#EBF2EA", color: "#1B2B20" },
                { key: "dark", label: "Dark", bg: "#0E1511", color: "#E2E9DC" },
              ].map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => savePaperPreset(p.key)}
                  style={{
                    padding: "8px 4px",
                    borderRadius: "999px",
                    border: paperPreset === p.key ? "2px solid var(--accent)" : "1px solid var(--border)",
                    background: p.bg,
                    color: p.color,
                    fontSize: "11px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Arabic Text Size */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
            <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text)" }}>
              {isEnglish ? "Arabic text scale" : "Ukuran teks Arab"}
            </span>
            <div style={{ display: "flex", gap: "4px" }}>
              {[90, 100, 115].map((sz, i) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => saveReaderDisplay({ fontScale: sz })}
                  style={{
                    padding: "6px 14px",
                    borderRadius: "999px",
                    border: readerDisplay.fontScale === sz ? "1.5px solid var(--accent)" : "1px solid var(--border)",
                    background: readerDisplay.fontScale === sz ? "var(--accent-soft)" : "transparent",
                    color: readerDisplay.fontScale === sz ? "var(--accent-text)" : "var(--text)",
                    fontWeight: 700,
                    fontSize: "12px",
                    cursor: "pointer",
                  }}
                >
                  {["A−", "A", "A+"][i]}
                </button>
              ))}
            </div>
          </div>

          {/* Translation Switch */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text)" }}>
              {isEnglish ? "Show translation" : "Tampilkan terjemahan"}
            </span>
            <input
              type="checkbox"
              className="switch"
              checked={readerDisplay.showTranslation}
              onChange={(e) => saveReaderDisplay({ showTranslation: e.currentTarget.checked })}
            />
          </div>

          {/* Latin Transliteration Switch */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text)" }}>
              {isEnglish ? "Show Latin transliteration" : "Tampilkan latin"}
            </span>
            <input
              type="checkbox"
              className="switch"
              checked={readerDisplay.showLatin}
              onChange={(e) => saveReaderDisplay({ showLatin: e.currentTarget.checked })}
            />
          </div>
        </div>

        {/* Card Pengaturan Jadwal Salat (Parity Penuh Item 9) */}
        <div className="card profile-card" style={{ background: "var(--bg-panel)", borderRadius: "20px", padding: "18px 20px", border: "1px solid var(--border)", boxShadow: "0 2px 14px rgba(0,0,0,0.05)" }}>
          <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "16px", color: "var(--text)" }}>
            🕌 {isEnglish ? "Prayer Calculation & KHGT" : "Kalkulasi Salat & Kalender KHGT"}
          </h3>

          {/* Default City */}
          <label style={{ display: "block", marginBottom: "14px" }}>
            <span style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-3)", marginBottom: "4px" }}>
              {isEnglish ? "Default prayer city" : "Kota default salat"}
            </span>
            <select
              value={city}
              onChange={(e) => updateState({ demoCity: e.currentTarget.value })}
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: "12px",
                border: "1px solid var(--border)",
                background: "var(--bg-app)",
                color: "var(--text)",
                fontSize: "13px",
              }}
            >
              {ALL_CITIES.map((c) => (
                <option key={c.id} value={c.name}>{c.name} ({c.province})</option>
              ))}
            </select>
          </label>

          {/* Calculation Method Dropdown (24+ methods) */}
          <label style={{ display: "block", marginBottom: "14px" }}>
            <span style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-3)", marginBottom: "4px" }}>
              {isEnglish ? "Calculation method (25 authority methods)" : "Metode kalkulasi salat (25 otoritas dunia)"}
            </span>
            <select
              value={prayerSettings.method}
              onChange={(e) => savePrayerSettings({ method: e.currentTarget.value })}
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: "12px",
                border: "1px solid var(--border)",
                background: "var(--bg-app)",
                color: "var(--text)",
                fontSize: "13px",
              }}
            >
              {Object.keys(PRAYER_CALCULATION_METHODS).map((mKey) => (
                <option key={mKey} value={mKey}>
                  {PRAYER_CALCULATION_METHODS[mKey].name}
                </option>
              ))}
            </select>
          </label>

          {/* Asr Madhab: Shafi vs Hanafi */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
            <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text)" }}>
              {isEnglish ? "Asr Madhab Calculation" : "Madhab Waktu Asar"}
            </span>
            <SegmentedControl
              value={prayerSettings.madhab}
              onChange={(val) => savePrayerSettings({ madhab: val as any })}
              options={[
                { value: "shafi", label: isEnglish ? "Shafi / Majority" : "Syafi'i / Mayoritas" },
                { value: "hanafi", label: "Hanafi" },
              ]}
            />
          </div>

          {/* KHGT Muhammadiyah Calendar Stepper */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", padding: "10px 0", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
            <div>
              <span style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "var(--text)" }}>
                {isEnglish ? "KHGT Muhammadiyah Hijri Date" : "Kalender Hijriah Global Tunggal (KHGT)"}
              </span>
              <small style={{ color: "var(--text-3)", fontSize: "11px" }}>
                {isEnglish ? `Manual correction: ${khgtOffset > 0 ? `+${khgtOffset}` : khgtOffset} days` : `Koreksi manual: ${khgtOffset > 0 ? `+${khgtOffset}` : khgtOffset} hari`}
              </small>
            </div>
            <div style={{ display: "flex", gap: "4px" }}>
              <button
                type="button"
                onClick={() => updateKhgtOffset(-1)}
                disabled={khgtOffset <= -2}
                style={{ width: "32px", height: "32px", borderRadius: "50%", border: "1px solid var(--border)", background: "transparent", color: "var(--text)", cursor: "pointer", fontWeight: 700 }}
              >
                −
              </button>
              <button
                type="button"
                onClick={() => updateKhgtOffset(1)}
                disabled={khgtOffset >= 2}
                style={{ width: "32px", height: "32px", borderRadius: "50%", border: "1px solid var(--border)", background: "transparent", color: "var(--text)", cursor: "pointer", fontWeight: 700 }}
              >
                +
              </button>
            </div>
          </div>

          {/* Manual Minute Adjustments */}
          <div style={{ marginBottom: "10px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text)" }}>
                {isEnglish ? "Manual Prayer Offsets (Minutes)" : "Koreksi Waktu Salat (Menit)"}
              </span>
              <button
                type="button"
                onClick={resetCorrections}
                style={{ fontSize: "11px", fontWeight: 600, color: "var(--accent-text)", background: "transparent", border: "none", cursor: "pointer" }}
              >
                {isEnglish ? "Reset" : "Reset Nol"}
              </button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "6px" }}>
              {[
                { k: "fajr", l: "Subuh" },
                { k: "sunrise", l: "Terbit" },
                { k: "dhuhr", l: "Dzuhur" },
                { k: "asr", l: "Ashar" },
                { k: "maghrib", l: "Maghrib" },
                { k: "isha", l: "Isya" },
              ].map((item) => {
                const val = (prayerSettings.corrections as any)[item.k] || 0;
                return (
                  <div
                    key={item.k}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "6px 8px",
                      background: "var(--glass-2)",
                      borderRadius: "10px",
                      border: "1px solid var(--border)",
                      fontSize: "11px",
                    }}
                  >
                    <span>{item.l}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                      <button
                        type="button"
                        onClick={() => updateCorrection(item.k, -1)}
                        style={{ border: "none", background: "transparent", cursor: "pointer", fontWeight: 700, color: "var(--text)" }}
                      >
                        −
                      </button>
                      <b style={{ minWidth: "16px", textAlign: "center", color: val !== 0 ? "var(--accent-text)" : "var(--text)" }}>
                        {val > 0 ? `+${val}` : val}
                      </b>
                      <button
                        type="button"
                        onClick={() => updateCorrection(item.k, 1)}
                        style={{ border: "none", background: "transparent", cursor: "pointer", fontWeight: 700, color: "var(--text)" }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p style={{ margin: "10px 0 0 0", fontSize: "11px", color: "var(--text-3)" }}>
            {isEnglish ? "Local per-prayer alerts & notifications are saved on device." : "Pengingat lokal dan notifikasi per-prayer alerts tersimpan di perangkat (pengingat lokal aktif)."}
          </p>
        </div>

        {/* Card Rencana Khatam */}
        <div className="card profile-card" style={{ background: "var(--bg-panel)", borderRadius: "20px", padding: "18px 20px", border: "1px solid var(--border)", boxShadow: "0 2px 14px rgba(0,0,0,0.05)" }}>
          <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "16px", color: "var(--text)" }}>
            🎯 {isEnglish ? "Reading Plan" : "Rencana Khatam"}
          </h3>
          {r && progress ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: 600, fontSize: "14px", color: "var(--text)" }}>{state.kitab || "Al-Qur'an"}</span>
                <span style={{ fontSize: "13px", color: "var(--text-3)" }}>
                  {progress.pct}% &middot; {r.schedule?.length || 30} {t("days")}
                </span>
              </div>
              <Button onClick={() => setConfirmResetOpen(true)} style={{ alignSelf: "flex-start", borderRadius: "999px" }}>
                <Icon name="reset" size={14} />
                {t("resetPlan")}
              </Button>
            </div>
          ) : (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "13px", color: "var(--text-3)" }}>{t("planNone")}</span>
              <Button size="sm" onClick={() => navigate("/posisi")} style={{ borderRadius: "999px" }}>
                {t("noPlanB")}
              </Button>
            </div>
          )}
        </div>

        {/* Card Cloud Sync */}
        <div className="card profile-card" style={{ background: "var(--bg-panel)", borderRadius: "20px", padding: "18px 20px", border: "1px solid var(--border)", boxShadow: "0 2px 14px rgba(0,0,0,0.05)" }}>
          <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "16px", color: "var(--text)" }}>
            ☁️ {t("cloudSec")}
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
                <Button size="sm" onClick={triggerManualSync} disabled={manualSyncPending || isDemo} style={{ borderRadius: "999px" }}>
                  {manualSyncPending ? t("syncSyncing") : t("syncNow")}
                </Button>
                <Button size="sm" onClick={() => signOut()} style={{ borderRadius: "999px" }}>
                  {t("signOut")}
                </Button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "13px", color: "var(--text-3)" }}>{t("guestMode")}</span>
              <Button size="sm" variant="ink" onClick={() => signIn()} style={{ borderRadius: "999px" }}>
                {t("signInGoogle")}
              </Button>
            </div>
          )}
        </div>
      </div>

      <footer className="account-support" style={{ marginTop: "32px", display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
        <a href="https://trakteer.id/khatmine/tip" target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700, color: "var(--accent-text)" }}>
          ☕ {isEnglish ? "Buy us a kolak" : "Sedekah kolak"}
        </a>
        <a href="https://www.tiktok.com/@khatmine.app" target="_blank" rel="noopener noreferrer" style={{ fontSize: "12px", color: "var(--text-3)" }}>
          TikTok @khatmine.app
        </a>
        <a href="https://www.instagram.com/khatmine.app" target="_blank" rel="noopener noreferrer" style={{ fontSize: "12px", color: "var(--text-3)" }}>
          Instagram @khatmine.app
        </a>
        <span style={{ fontSize: "11px", color: "var(--text-3)" }}>
          {isEnglish ? "Version" : "Versi"} 3.0.0 &middot; Rasm Utsmani Madinah
        </span>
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