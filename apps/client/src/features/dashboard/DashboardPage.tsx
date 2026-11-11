import React from "react";
import "./dashboard.css";
import { useNavigate } from "react-router-dom";
import { Icon } from "../../shared/components/ui/Icon";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { calculateProgress, getTodayIndex, isSessionChecked } from "../onboarding";
import { calculatePrayerTimes, INDONESIA_CITIES } from "@khatmine/domain";

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, lang, updateState } = useKhatmine();
  const isEnglish = lang === "en";

  if (!state.result) {
    return (
      <section className="page" style={{ textAlign: "center", padding: "40px 16px" }}>
        <h1>{isEnglish ? "No Active Plan" : "Belum Ada Jadwal"}</h1>
        <p className="muted" style={{ margin: "12px 0 24px" }}>
          {isEnglish
            ? "Create your reading plan to start tracking daily khatam targets."
            : "Buat jadwal khatammu dulu supaya progres bisa dilacak dari sini."}
        </p>
        <button className="btn dark" onClick={() => navigate("/posisi")}>
          <Icon name="arrow-right" size={16} />
          {isEnglish ? "Create Schedule" : "Buat Jadwal"}
        </button>
      </section>
    );
  }

  const r = state.result;
  const p = calculateProgress(r, state.checked);
  const totalDays = r.schedule.length;
  const todayIdx = Math.min(totalDays - 1, Math.max(0, getTodayIndex(r)));
  const dayData = r.schedule[todayIdx] || r.schedule[0];

  const targetCount = dayData.dp;
  const completedToday = (dayData.sessions || []).reduce((acc: number, s: any, sIdx: number) => {
    return isSessionChecked(state.checked, `${todayIdx}-${sIdx}`, s.pages, `${todayIdx}_${s.name}`) ? acc + s.pages : acc;
  }, 0);
  const remainingToday = Math.max(0, targetCount - completedToday);
  const complete = remainingToday === 0;

  const displayName = state.name ? state.name.trim() : "Udin";
  const initial = displayName.charAt(0).toUpperCase() || "U";
  const readerPage = (state as any).readerPage || 1;
  const cityName = state.demoCity || "Jakarta";
  const cityPreset = INDONESIA_CITIES.find(c => c.name.toLowerCase() === cityName.toLowerCase()) || INDONESIA_CITIES.find(c => c.id === "jkt")!;

  // Calculate real prayer time
  const today = new Date();
  const prayerResult = calculatePrayerTimes(cityPreset, today);
  const prayerTimes = prayerResult.times;
  const prayerList = [
    { id: "fajr", name: isEnglish ? "Fajr" : "Subuh", time: prayerTimes.fajr },
    { id: "sunrise", name: isEnglish ? "Sunrise" : "Terbit", time: prayerTimes.sunrise },
    { id: "dhuha", name: "Dhuha", time: prayerTimes.dhuha },
    { id: "dhuhr", name: isEnglish ? "Dhuhr" : "Zuhur", time: prayerTimes.dhuhr },
    { id: "asr", name: isEnglish ? "Asr" : "Asar", time: prayerTimes.asr },
    { id: "maghrib", name: "Magrib", time: prayerTimes.maghrib },
    { id: "isha", name: isEnglish ? "Isha" : "Isya", time: prayerTimes.isha },
  ];

  // Find next prayer - use domain nextPrayer (excludes sunrise/dhuha)
  const nextPrayer = prayerResult.nextPrayer;

  // 12-day timeline
  const firstTimeline = Math.max(0, Math.min(totalDays - 1, todayIdx - 2));
  const timeline = Array.from(
    { length: Math.min(12, totalDays - firstTimeline) },
    (_, i) => firstTimeline + i
  );

  // 7-day activity
  const lastSevenStart = Math.max(0, todayIdx - 6);
  const sevenDays = Array.from(
    { length: Math.min(7, totalDays) },
    (_, i) => Math.min(totalDays - 1, lastSevenStart + i)
  );

  const getDayProgress = (dIdx: number) => {
    const d = r.schedule[dIdx];
    if (!d) return 0;
    return (d.sessions || []).reduce((acc: number, s: any, sIdx: number) => {
      return isSessionChecked(state.checked, `${dIdx}-${sIdx}`, s.pages, `${dIdx}_${s.name}`) ? acc + s.pages : acc;
    }, 0);
  };

  const getDayStatus = (dIdx: number) => {
    const d = r.schedule[dIdx];
    if (!d) return "";
    const prog = getDayProgress(dIdx);
    if (prog >= d.dp) return "complete";
    if (dIdx < todayIdx) return "overdue";
    if (prog > 0) return "progress";
    return "";
  };

  const totalCompletedPages = p.done;

  const todayStr = new Intl.DateTimeFormat(isEnglish ? "en-US" : "id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(today);

  return (
    <section className="page">
      <div className="home-header">
        <div>
          <h1>
            {isEnglish ? "Assalamu’alaikum" : "Assalamualaikum"}, {displayName}
          </h1>
          <p>
            {complete
              ? isEnglish
                ? "Another day of reading completed."
                : "Satu hari lagi kamu sudah menepati rencana bacaanmu."
              : isEnglish
              ? "Continue from where you last read."
              : "Lanjutkan dari bagian yang terakhir kamu baca."}
          </p>
        </div>
        <div className="head-actions">
          <span className="date-mini">{todayStr}</span>
          <button
            className="avatar"
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("khatmine:openSettingsDrawer"))}
            aria-haspopup="dialog"
            aria-label={isEnglish ? "Quick settings" : "Pengaturan cepat"}
          >
            {initial}
          </button>
        </div>
      </div>

      <div className="overview-grid">
        <div className="stack">
          <article className="hero">
            <div
              className="progress-ring"
              style={{
                "--p": Math.min(100, Math.round((completedToday * 100) / Math.max(1, targetCount))),
              } as React.CSSProperties}
            >
              <b>
                {complete ? (
                  <Icon name="check" size={24} />
                ) : (
                  `${completedToday}/${targetCount}`
                )}
              </b>
            </div>
            <div className="hero-text">
              <h2>
                {complete
                  ? isEnglish
                    ? "Today’s reading is complete."
                    : "Bacaan hari ini tuntas."
                  : isEnglish
                  ? `${remainingToday} pages remaining`
                  : `${remainingToday} halaman tersisa`}
              </h2>
              <div className="hero-numbers">
                {isEnglish ? "Day" : "Hari"} {todayIdx + 1}/{totalDays} ·{" "}
                {isEnglish ? "Pages" : "Halaman"} {dayData.ps}–{dayData.pe}
              </div>
              <p>
                {complete
                  ? isEnglish
                    ? "Consistency grows through days like this. See you at your next reading."
                    : "Konsistensi terbangun dari hari-hari seperti ini. Sampai jumpa di bacaan berikutnya."
                  : isEnglish
                  ? "Continue reading or review today’s page target."
                  : "Lanjutkan bacaanmu atau lihat target halaman hari ini."}
              </p>
            </div>
            <div className="hero-actions dashboard-hero-actions">
              <button
                className="btn dashboard-hero-button dashboard-hero-button--primary"
                type="button"
                onClick={() => {
                  updateState({ readerPage: dayData.ps } as any);
                  navigate("/reader");
                }}
              >
                <Icon name="book" size={15} />
                {isEnglish ? "Continue reading" : "Lanjut membaca"}
              </button>
              <button
                className="btn ghost dashboard-hero-button dashboard-hero-button--secondary"
                type="button"
                onClick={() => navigate("/schedule")}
              >
                <Icon name="cal" size={15} />
                {isEnglish ? "Schedule" : "Jadwal"}
              </button>
            </div>
          </article>

          <button
            className="prayer-strip"
            type="button"
            onClick={() => navigate("/prayer")}
            aria-label={isEnglish ? "View prayer schedule" : "Lihat jadwal salat"}
          >
            <span className="big-icon">
              <Icon name="clock" size={20} />
            </span>
            <span className="details">
              <b>{nextPrayer.name}</b>
              <small>
                <Icon name="pin" size={12} />
                {cityName}, Indonesia
              </small>
            </span>
            <strong>{nextPrayer.time}</strong>
            <Icon name="chev-right" size={16} />
          </button>
        </div>

        <div className="overview-side">
          <div className="card journey">
            <div className="between">
              <h3>{isEnglish ? "Reading journey" : "Perjalanan membaca"}</h3>
              <span className="pill">{p.pct}%</span>
            </div>
            <div className="stat-cells">
              <div className="stat">
                <b>{totalCompletedPages}</b>
                <span>{isEnglish ? "Pages done" : "Hal. selesai"}</span>
              </div>
              <div className="stat">
                <b>{totalDays}</b>
                <span>{isEnglish ? "Plan days" : "Hari rencana"}</span>
              </div>
              <div className="stat">
                <b>{readerPage}</b>
                <span>{isEnglish ? "Last opened" : "Terakhir dibuka"}</span>
              </div>
            </div>
            <div
              className="journey-timeline"
              role="list"
              aria-label={isEnglish ? "Daily progress timeline" : "Linimasa progres harian"}
            >
              {timeline.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="listitem"
                  className={`journey-step ${getDayStatus(t)}`}
                  onClick={() => {
                    updateState({ selectedDay: t } as any);
                    navigate("/schedule");
                  }}
                  aria-label={`${isEnglish ? "Day" : "Hari"} ${t + 1}: ${getDayProgress(t)} ${isEnglish ? "pages" : "halaman"}`}
                >
                  <span>
                    {getDayStatus(t) === "complete" ? (
                      <Icon name="check" size={12} />
                    ) : (
                      t + 1
                    )}
                  </span>
                </button>
              ))}
            </div>
            <p className="journey-hint">
              {isEnglish
                ? "Each dot is a planned day. Green means complete."
                : "Setiap titik adalah satu hari rencana. Hijau berarti tuntas."}
            </p>
          </div>

          <div className="book-resume">
            <div className="book-cover">
              <Icon name="book" size={28} />
            </div>
            <div className="copy">
              <h3>{isEnglish ? "Last opened" : "Terakhir dibuka"}</h3>
              <p>Al-Qur’an · {isEnglish ? "Page" : "Halaman"} {readerPage}</p>
              <button
                className="btn sm mt12"
                type="button"
                onClick={() => navigate("/reader")}
              >
                {isEnglish ? "Open mushaf" : "Buka mushaf"}{" "}
                <Icon name="arrow-right" size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DashboardPage;
