import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../../shared/components/ui/Button";
import { Icon } from "../../shared/components/ui/Icon";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { calculateProgress } from "../../shared/domain/khatam";
import { WizardLayout } from "../onboarding/WizardLayout";
import { HeroFocusCard } from "./HeroFocusCard";
import { PrayerGlanceBanner } from "./PrayerGlanceBanner";
import { ReadingJourneyStats } from "./ReadingJourneyStats";
import { ResumeReadingCard } from "./ResumeReadingCard";

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, t, lang } = useKhatmine();

  if (!state.result) {
    return (
      <WizardLayout stepIndex={0}>
        <p className="kicker">Assalamualaikum</p>
        <h1 className="ttl">{t("noPlanT")}</h1>
        <p className="lede">{t("noPlanD")}</p>
        <div className="actions">
          <Button variant="ink" onClick={() => navigate("/posisi")}>
            {t("noPlanB")}
            <Icon name="arrow-right" size={16} />
          </Button>
        </div>
      </WizardLayout>
    );
  }

  const r = state.result;
  const p = calculateProgress(r, state.checked);
  const currentNum = Number(state.current) || 0;
  const readerPage = state.readerPage || 1;
  const city = state.demoCity || "Jakarta";
  const displayName = state.name ? state.name.trim() : "Sahabat Khatmine";
  const initial = displayName.charAt(0).toUpperCase() || "K";

  const isEnglish = lang === "en";
  const todayDateStr = new Date().toLocaleDateString(isEnglish ? "en-US" : "id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  return (
    <div className="k-page rise">
      {/* 1. Header v7.2: Assalamualaikum, {displayName} + Tanggal Ringkas + Avatar Profil */}
      <div className="k-topline" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
        <div>
          <div className="k-overline" style={{ fontSize: "11px", letterSpacing: "0.15em", opacity: 0.7, fontWeight: 700 }}>
            {isEnglish ? "HOME" : "BERANDA"}
          </div>
          <h1 className="k-h1" style={{ fontSize: "clamp(24px, 4vw, 32px)", margin: "4px 0", fontWeight: 700 }}>
            Assalamualaikum, {displayName}.
          </h1>
          <p className="k-muted" style={{ margin: 0, fontSize: "0.9rem", opacity: 0.8 }}>
            {isEnglish ? "Continue from where you left off." : "Lanjutkan dari tempat terakhir kamu berhenti."}
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span className="k-date" style={{ fontSize: "0.85rem", fontWeight: 600, opacity: 0.75 }}>
            {todayDateStr}
          </span>
          <Link
            to="/account"
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "50%",
              background: "var(--accent, #3E7A47)",
              color: "#FFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: "1.1rem",
              textDecoration: "none",
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            }}
            title={isEnglish ? "Profile & Settings" : "Profil & Pengaturan"}
          >
            {initial}
          </Link>
        </div>
      </div>

      {/* 2. Hero Target Harian v7.2 (Remaining Pages / Completed Checkmark) */}
      <HeroFocusCard result={r} current={currentNum} />

      {/* 3. Mini-bar Salat Berikutnya (Klik menuju /prayer) */}
      <PrayerGlanceBanner city={city} />

      {/* 4. Panel Perjalanan Membaca (Stats & Progress) */}
      <ReadingJourneyStats
        progressPct={p.pct}
        planDays={r.days}
        lastPage={readerPage}
      />

      {/* 5. Card Lanjut Membaca Terakhir */}
      <ResumeReadingCard readerPage={readerPage} />

      {/* 6. Riwayat Aktivitas 7 Hari */}
      <section className="k-section" style={{ marginTop: "16px" }}>
        <div className="k-section-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700 }}>{isEnglish ? "7-Day Activity" : "Aktivitas 7 Hari"}</h2>
          <span style={{ fontSize: "0.8rem", opacity: 0.7 }}>{p.completedDays} / {r.days} {isEnglish ? "days" : "hari"}</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "6px", background: "var(--glass-2)", padding: "12px", borderRadius: "16px", border: "1px solid var(--glass-line)" }}>
          {Array.from({ length: 7 }, (_, i) => {
            const isDone = i < Math.min(7, p.completedDays);
            return (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                <div
                  style={{
                    width: "100%",
                    height: "28px",
                    borderRadius: "6px",
                    background: isDone ? "var(--accent, #3E7A47)" : "var(--track, rgba(0,0,0,0.06))",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: isDone ? "#FFF" : "transparent",
                  }}
                >
                  {isDone && <Icon name="check" size={14} />}
                </div>
                <span style={{ fontSize: "10px", opacity: 0.6, fontWeight: 600 }}>H-{7 - i}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default DashboardPage;
