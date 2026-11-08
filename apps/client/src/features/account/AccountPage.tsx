import React, { useState } from "react";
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
  const { user, signIn, signOut } = useAuth();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const initial = (state.name || user?.displayName || "K").trim().charAt(0).toUpperCase() || "K";
  const r = state.result;
  const progress = r ? calculateProgress(r, state.checked) : null;
  const city = state.demoCity || "Jakarta";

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

  return (
    <section className="page rise" style={{ maxWidth: "640px", margin: "0 auto", paddingBottom: "80px" }}>
      {/* 1. Header v7.2 dengan tombol kembali ke Beranda */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
        <button
          type="button"
          onClick={() => navigate(-1)}
          style={{
            width: "42px",
            height: "42px",
            borderRadius: "12px",
            background: "var(--glass-2)",
            border: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: "var(--text)",
          }}
          title={isEnglish ? "Back" : "Kembali"}
        >
          <Icon name="chev-left" size={22} />
        </button>
        <h1 className="ttl" style={{ margin: 0, fontSize: "1.45rem", fontWeight: 700 }}>
          {isEnglish ? "Profile & Settings" : "Profil & Pengaturan"}
        </h1>
      </div>

      <div className="acct" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        {/* Card Profil Nama */}
        <div className="card" style={{ background: "var(--bg-panel)", borderRadius: "20px", padding: "18px", border: "1px solid var(--glass-line)" }}>
          <div className="prof" style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              className="av"
              style={{
                width: "54px",
                height: "54px",
                borderRadius: "50%",
                background: "var(--accent, #3E7A47)",
                color: "#FFF",
                fontSize: "1.4rem",
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {initial}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <label className="lb" htmlFor="nm" style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, opacity: 0.8, marginBottom: "4px" }}>
                {isEnglish ? "Nickname" : "Nama Panggilan"}
              </label>
              <input
                id="nm"
                className="input"
                maxLength={30}
                value={state.name}
                placeholder={isEnglish ? "Your name" : "Nama kamu"}
                onChange={(e) => updateState({ name: e.target.value })}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: "12px",
                  border: "1px solid var(--border)",
                  background: "var(--bg-app)",
                  color: "var(--text)",
                  fontSize: "0.95rem",
                }}
              />
            </div>
          </div>
        </div>

        {/* Card Appearance (3-Mode Theme) & Bahasa */}
        <div className="card" style={{ background: "var(--bg-panel)", borderRadius: "20px", padding: "18px", border: "1px solid var(--glass-line)" }}>
          <h3 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: "14px" }}>
            {isEnglish ? "Appearance & Language" : "Tampilan & Bahasa"}
          </h3>

          {/* Theme Mode 3-Opsi: Otomatis, Terang, Gelap */}
          <div className="set-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <span className="l" style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 600, fontSize: "0.9rem" }}>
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
                fontSize: "0.8rem",
                lineHeight: "1.5",
                opacity: 0.85,
                background: "var(--glass-2)",
                padding: "10px 14px",
                borderRadius: "12px",
                border: "1px solid var(--border)",
                marginBottom: "14px",
              }}
            >
              <p style={{ margin: "0 0 4px 0", fontWeight: 600 }}>
                {isEnglish ? `Automatic solar schedule for ${city}:` : `Jadwal matahari otomatis untuk ${city}:`}
              </p>
              <span>
                {isEnglish
                  ? "Terang mulai Dhuha (06:00) hingga sebelum Magrib (17:55). Gelap mulai Magrib hingga sebelum Dhuha berikutnya."
                  : "Mode terang aktif saat Dhuha (06:00) hingga sebelum Magrib (17:55). Mode gelap aktif mulai Magrib hingga Dhuha berikutnya."}
              </span>
            </div>
          )}

          {/* Bahasa */}
          <div className="set-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="l" style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 600, fontSize: "0.9rem" }}>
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

        {/* Card Rencana Khatam */}
        <div className="card" style={{ background: "var(--bg-panel)", borderRadius: "20px", padding: "18px", border: "1px solid var(--glass-line)" }}>
          <h3 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: "14px" }}>
            {isEnglish ? "Reading Plan" : "Rencana Khatam"}
          </h3>
          {r && progress ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: 600 }}>{state.kitab}</span>
                <span style={{ opacity: 0.8 }}>
                  {progress.pct}% &middot; {r.days} {t("days")}
                </span>
              </div>
              <Button onClick={() => setConfirmResetOpen(true)} style={{ alignSelf: "flex-start" }}>
                <Icon name="reset" size={14} />
                {t("resetPlan")}
              </Button>
            </div>
          ) : (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ opacity: 0.75 }}>{t("planNone")}</span>
              <Button size="sm" onClick={() => navigate("/posisi")}>
                {t("noPlanB")}
              </Button>
            </div>
          )}
        </div>

        {/* Card Cloud Sync */}
        <div className="card" style={{ background: "var(--bg-panel)", borderRadius: "20px", padding: "18px", border: "1px solid var(--glass-line)" }}>
          <h3 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: "14px" }}>
            {t("cloudSec")}
          </h3>
          {user ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <Icon name="user" size={16} />
                  {user.email}
                </span>
                <span style={{ fontSize: "0.85rem", opacity: 0.8 }}>{syncStatusLabel}</span>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <Button size="sm" onClick={triggerManualSync} disabled={manualSyncPending}>
                  {manualSyncPending ? t("syncSyncing") : t("syncNow")}
                </Button>
                <Button size="sm" onClick={() => signOut()}>
                  {t("signOut")}
                </Button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ opacity: 0.8 }}>{t("guestMode")}</span>
              <Button size="sm" variant="ink" onClick={() => signIn()}>
                {t("signInGoogle")}
              </Button>
            </div>
          )}
        </div>
      </div>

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
