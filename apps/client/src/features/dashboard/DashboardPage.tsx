import React from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "../../shared/components/ui/Icon";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { calculateProgress, getTodayIndex } from "../onboarding";
import { calculatePrayerTimes } from "@khatmine/domain";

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

  const targetCount = dayData.pages;
  const completedToday = (dayData.sessions || []).reduce((acc: number, s: any, sIdx: number) => {
    return state.checked[`${todayIdx}-${sIdx}`] ? acc + s.pages : acc;
  }, 0);
  const remainingToday = Math.max(0, targetCount - completedToday);
  const complete = remainingToday === 0;

  const displayName = state.name ? state.name.trim() : "Ujang";
  const initial = displayName.charAt(0).toUpperCase() || "U";
  const readerPage = (state as any).readerPage || 1;
  const city = state.demoCity || "Jakarta";

  // Calculate real prayer time
  const today = new Date();
  const prayerTimes = calculatePrayerTimes(today, city);
  const prayerList = [
    { id: "fajr", name: isEnglish ? "Fajr" : "Subuh", time: prayerTimes.fajr },
    { id: "sunrise", name: isEnglish ? "Sunrise" : "Terbit", time: prayerTimes.sunrise },
    { id: "dhuha", name: "Dhuha", time: prayerTimes.dhuha },
    { id: "dhuhr", name: isEnglish ? "Dhuhr" : "Zuhur", time: prayerTimes.dhuhr },
    { id: "asr", name: isEnglish ? "Asr" : "Asar", time: prayerTimes.asr },
    { id: "maghrib", name: "Magrib", time: prayerTimes.maghrib },
    { id: "isha", name: isEnglish ? "Isha" : "Isya", time: prayerTimes.isha },
  ];

  // Find next prayer
  const nowMins = today.getHours() * 60 + today.getMinutes();
  const parseMins = (tStr: string) => {
    const [h, m] = tStr.split(":").map(Number);
    return h * 60 + m;
  };
  let nextPrayer = prayerList.find((pr) => parseMins(pr.time) > nowMins) || prayerList[0];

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
      return state.checked[`${dIdx}-${sIdx}`] ? acc + s.pages : acc;
    }, 0);
  };

  const getDayStatus = (dIdx: number) => {
    const d = r.schedule[dIdx];
    if (!d) return "";
    const prog = getDayProgress(dIdx);
    if (prog >= d.pages) return "complete";
    if (dIdx < todayIdx) return "overdue";
    if (prog > 0) return "progress";
    return "";
  };

  const totalCompletedPages = Object.keys(state.checked).reduce((acc, k) => {
    if (!state.checked[k]) return acc;
    const [dStr, sStr] = k.split("-");
    const d = r.schedule[Number(dStr)];
    const s = d?.sessions?.[Number(sStr)];
    return s ? acc + s.pages : acc;
  }, 0);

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
            className="icon-btn"
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("khatmine:openSidebar"))}
            aria-label={isEnglish ? "Open menu" : "Buka menu"}
          >
            <Icon name="menu" size={19} />
          </button>
          <button
            className="avatar"
            type="button"
            onClick={() => navigate("/account")}
            aria-label={isEnglish ? "Profile and settings" : "Profil dan pengaturan"}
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
                {isEnglish ? "Pages" : "Halaman"} {dayData.startPage}–{dayData.endPage}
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
            <div className="hero-actions">
              <button
                className="btn"
                type="button"
                onClick={() => {
                  updateState({ readerPage: dayData.startPage } as any);
                  navigate("/reader");
                }}
              >
                <Icon name="book" size={15} />
                {isEnglish ? "Continue reading" : "Lanjut membaca"}
              </button>
              <button
                className="btn ghost"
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
              <b>
                {nextPrayer.name} · {isEnglish ? "next" : "berikutnya"}
              </b>
              <small>
                <Icon name="pin" size={12} />
                {city}, Indonesia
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
                  aria-label={`${isEnglish ? "Day" : "Hari"} ${t + 1}`}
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

          <div className="card week-card">
            <div className="between">
              <h3>{isEnglish ? "7-day reading activity" : "Aktivitas 7 hari"}</h3>
              <button
                className="plain-button"
                type="button"
                onClick={() => navigate("/schedule")}
                aria-label={isEnglish ? "Open schedule" : "Buka jadwal"}
              >
                <Icon name="arrow-right" size={17} />
              </button>
            </div>
            <p className="muted">
              {isEnglish
                ? "Completed pages each day, not session counts."
                : "Halaman yang tercatat selesai per hari, bukan jumlah sesi."}
            </p>
            <div className="week-cells">
              {sevenDays.map((t) => {
                const dData = r.schedule[t];
                const dDate = new Date(dData ? dData.date : today);
                return (
                  <button
                    key={t}
                    type="button"
                    className={`week-cell ${getDayStatus(t) === "complete" ? "has-progress" : ""}`}
                    onClick={() => {
                      updateState({ selectedDay: t } as any);
                      navigate("/schedule");
                    }}
                    aria-label={`${isEnglish ? "Day" : "Hari"} ${t + 1}: ${getDayProgress(t)} ${isEnglish ? "pages" : "halaman"}`}
                  >
                    <span>{dDate.getDate()}</span>
                    <b>{getDayProgress(t)}</b>
                    <i></i>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DashboardPage;
