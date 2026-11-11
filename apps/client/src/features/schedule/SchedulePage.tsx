import React, { useState } from "react";
import { createPortal } from "preact/compat";
import { useNavigate } from "react-router-dom";
import { Icon } from "../../shared/components/ui/Icon";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { getTodayIndex, isSessionChecked } from "../onboarding";
import "./schedule-nav.css";

const renderPortal = (children: React.ReactNode) => {
  if (typeof document !== "undefined" && document.body) {
    return createPortal(children, document.body);
  }
  return children;
};

export const SchedulePage: React.FC = () => {
  const navigate = useNavigate();
  const { state, updateState, lang, toggleSession } = useKhatmine();
  const isEnglish = lang === "en";

  if (!state.result) {
    navigate("/posisi", { replace: true });
    return null;
  }

  const r = state.result;
  const totalDays = r.schedule.length;
  const todayIdx = Math.min(totalDays - 1, Math.max(0, getTodayIndex(r)));
  const selectedDay = Math.min(totalDays - 1, Math.max(0, (Number.isFinite(Number((state as any).selectedDay)) ? Math.trunc(Number((state as any).selectedDay)) : 0)));
  const dayData = r.schedule[selectedDay] || r.schedule[0];

  const [expandedSession, setExpandedSession] = useState<number | null>(0);
  const [readCount, setReadCount] = useState<number>(0);
  const [showCalendar, setShowCalendar] = useState(false);

  // 4-day strip centered on selected day
  const stripStart = Math.max(0, Math.min(selectedDay - 1, totalDays - 4));
  const available = Array.from(
    { length: Math.min(4, totalDays - stripStart) },
    (_, i) => stripStart + i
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

  const completedToday = getDayProgress(selectedDay);
  const sessionNames = isEnglish
    ? ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"]
    : ["Subuh", "Zuhur", "Asar", "Magrib", "Isya"];

  const dayDate = new Date(dayData.date);
  const dayInfo = new Intl.DateTimeFormat(isEnglish ? "en-US" : "id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(dayDate);

  const hijriDayInfo = new Intl.DateTimeFormat("id-ID-u-ca-islamic-umalqura", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(dayDate);

  const handleApplyReadCount = () => {
    if (!Number.isFinite(readCount) || !Number.isInteger(readCount) || readCount <= 0 || readCount > dayData.dp) return;
    let accumulated = 0;
    const newChecked = { ...state.checked };
    (dayData.sessions || []).forEach((s: any, idx: number) => {
      accumulated += s.pages;
      if (readCount >= accumulated) {
        newChecked[`${selectedDay}-${idx}`] = true;
      }
    });
    updateState({ checked: newChecked } as any);
  };

  return (
    <section className="page schedule-page">
      {/* 1. Header Jadwal */}
      <div className="title-row schedule-title">
        <div>
          <h1>{isEnglish ? "Schedule" : "Jadwal"}</h1>
          <p>
            {isEnglish
              ? "Read and track progress by page target."
              : "Baca dan catat progres sesuai target halaman."}
          </p>
        </div>
        <div className="title-actions">
          <button
            className="icon-btn"
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("khatmine:openSidebar"))}
            aria-label={isEnglish ? "Open menu" : "Buka menu"}
          >
            <Icon name="menu" size={19} />
          </button>
        </div>
      </div>

      {/* 2. 4-Day Horizontal Strip */}
      <div className="day-scroll brief-days" aria-label={isEnglish ? "Choose a day" : "Pilih hari"}>
        {available.map((i) => {
          const dObj = r.schedule[i];
          const dDate = new Date(dObj ? dObj.date : Date.now());
          const isPressed = selectedDay === i;
          return (
            <button
              key={i}
              type="button"
              className={`day-choice ${getDayStatus(i)}`}
              aria-pressed={isPressed}
              onClick={() => updateState({ selectedDay: i } as any)}
            >
              <span className="dn">
                {i === todayIdx
                  ? isEnglish
                    ? "Today"
                    : "Hari ini"
                  : `${isEnglish ? "Day" : "Hari"} ${i + 1}`}
              </span>
              <span className="dy">{dDate.getDate()}</span>
              <small>
                {new Intl.DateTimeFormat(isEnglish ? "en-US" : "id-ID", {
                  month: "short",
                }).format(dDate)}
              </small>
              <i className="day-state"></i>
            </button>
          );
        })}
        <button
          className="day-choice see-all"
          type="button"
          onClick={() => setShowCalendar(true)}
          aria-label={isEnglish ? "Open calendar" : "Buka kalender"}
        >
          <Icon name="cal" size={21} />
          <span className="dn">{isEnglish ? "See all" : "Lihat semua"}</span>
        </button>
      </div>

      {/* 3. Detail Jadwal Card */}
      <div className="card schedule-detail">
        <div className="day-header">
          <div>
            <h2>
              {isEnglish ? "Pages" : "Halaman"} {dayData.ps}–{dayData.pe}
            </h2>
            <p>
              {dayInfo} · {hijriDayInfo}
            </p>
          </div>
          <span className="pill">
            {completedToday}/{dayData.dp}
          </span>
        </div>

        <div
          className="meter mt16"
          role="progressbar"
          aria-valuenow={completedToday}
          aria-valuemin={0}
          aria-valuemax={dayData.dp}
        >
          <i
            style={{
              width: `${Math.min(100, Math.round((completedToday * 100) / Math.max(1, dayData.dp)))}%`,
            }}
          ></i>
        </div>

        {/* Quick Complete: Selesai berapa halaman? */}
        <div className="quick-complete">
          <div>
            <b>{isEnglish ? "How many pages completed?" : "Selesai berapa halaman?"}</b>
            <small>
              {isEnglish
                ? "Counted from the start of today’s page range."
                : "Diisi sebagai jumlah halaman sejak awal target hari ini."}
            </small>
          </div>
          <div className="quick-complete-controls">
            <input
              id="readCountInput"
              className="input"
              type="number"
              inputMode="numeric"
              min="0"
              max={dayData.dp}
              value={readCount || ""}
              placeholder={String(completedToday)}
              onChange={(e) => setReadCount(Number(e.currentTarget.value))}
              aria-label={isEnglish ? "Completed page count" : "Jumlah halaman selesai"}
            />
            <button
              className="btn dark"
              type="button"
              onClick={handleApplyReadCount}
            >
              {isEnglish ? "Save" : "Catat"}
            </button>
          </div>
        </div>

        {/* Sesi Sholat Accordion Vertikal */}
        <div className="sessions-list">
          {(dayData.sessions || []).map((s: any, idx: number) => {
            const startPage=dayData.ps+dayData.sessions.slice(0,idx).reduce((sum,item)=>sum+item.pages,0);
            const endPage=startPage+s.pages-1;
            const isDone = isSessionChecked(state.checked, `${selectedDay}-${idx}`, s.pages, `${selectedDay}_${s.name}`);
            const isExpanded = expandedSession === idx;
            return (
              <article
                key={idx}
                className={`session-row ${isDone ? "is-done" : ""} ${!isDone && expandedSession === idx ? "next-focus" : ""}`}
              >
                <button
                  type="button"
                  className="session-collapse"
                  onClick={() => setExpandedSession(isExpanded ? null : idx)}
                  aria-expanded={isExpanded}
                >
                  <span className="session-name">
                    {sessionNames[idx]} {isDone && <Icon name="check" size={15} />}
                  </span>
                  <span className="session-summary">
                    <strong>
                      {s.pages} {isEnglish ? "pages" : "halaman"}
                    </strong>
                    {!isDone && (
                      <small>
                        {isEnglish ? "P." : "Hal."} {startPage}–{endPage}
                      </small>
                    )}
                  </span>
                  {isDone && !isExpanded && (
                    <span
                      role="button"
                      tabIndex={0}
                      className="session-undo-icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSession(`${selectedDay}-${idx}`);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.stopPropagation();
                          toggleSession(`${selectedDay}-${idx}`);
                        }
                      }}
                      title={isEnglish ? "Undo" : "Urungkan"}
                      aria-label={`${isEnglish ? "Undo session" : "Urungkan sesi"} ${sessionNames[idx]}`}
                    >
                      <Icon name="rotate" size={16} />
                    </span>
                  )}
                  <Icon name={isExpanded ? "chev-up" : "chev-down"} size={17} />
                </button>

                {isExpanded && (
                  <div className="session-details">
                    <p>
                      {isEnglish ? "Target pages" : "Target halaman"} {startPage}–{endPage}
                    </p>
                    <div className="session-actions">
                      <button
                        className="btn sm"
                        type="button"
                        onClick={() => {
                          updateState({ readerPage: startPage } as any);
                          navigate("/reader");
                        }}
                      >
                        <Icon name="book" size={15} />
                        {isEnglish ? "Read" : "Baca"}
                      </button>
                      <button
                        className="btn sm dark"
                        type="button"
                        onClick={() => toggleSession(`${selectedDay}-${idx}`)}
                      >
                        <Icon name="check" size={15} />
                        {isDone
                          ? isEnglish
                            ? "Undo"
                            : "Batalkan"
                          : isEnglish
                          ? "Mark complete"
                          : "Tandai selesai"}
                      </button>
                    </div>
                  </div>
                )}


              </article>
            );
          })}
        </div>

        {/* Day Navigation */}
        <nav className="schedule-pagination" aria-label={isEnglish ? "Schedule navigation" : "Navigasi jadwal"}>
          <button className="schedule-page-arrow" type="button" disabled={selectedDay === 0} onClick={() => updateState({ selectedDay: selectedDay - 1 } as any)} aria-label={isEnglish ? "Previous day" : "Hari sebelumnya"}>
            <Icon name="chev-left" size={18} />
          </button>
          <button className="schedule-page-current" type="button" onClick={() => setShowCalendar(true)} aria-label={isEnglish ? `Choose day, ${dayInfo}` : `Pilih hari, ${dayInfo}`}>
            <Icon name="cal" size={16} />
            <span>{isEnglish ? `Day ${selectedDay + 1} of ${totalDays}` : `Hari ${selectedDay + 1} dari ${totalDays}`}</span>
          </button>
          <button className="schedule-page-arrow" type="button" disabled={selectedDay >= totalDays - 1} onClick={() => updateState({ selectedDay: selectedDay + 1 } as any)} aria-label={isEnglish ? "Next day" : "Hari berikutnya"}>
            <Icon name="chev-right" size={18} />
          </button>
        </nav>
      </div>

      {/* Calendar Modal */}
      {showCalendar && renderPortal(
        <div className="backdrop" onClick={() => setShowCalendar(false)}>
          <div
            className="sheet calendar-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={isEnglish ? "Reading calendar" : "Kalender jadwal"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sheet-head">
              <h2>{isEnglish ? "Reading calendar" : "Kalender jadwal"}</h2>
              <button
                className="icon-btn"
                type="button"
                onClick={() => setShowCalendar(false)}
                aria-label={isEnglish ? "Close" : "Tutup"}
              >
                <Icon name="x" size={18} />
              </button>
            </div>
            <p className="muted">
              {isEnglish
                ? "Small numbers are calculated Hijri dates. Official dates may vary."
                : "Angka kecil adalah tanggal Hijriah kalkulatif. Tanggal resmi dapat berbeda."}
            </p>
            <div className="calendar-grid">
              {r.schedule.map((dItem: any, idx: number) => {
                const cDate = new Date(dItem.date);
                const isSelected = selectedDay === idx;
                const status = getDayStatus(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`calendar-cell ${status} ${idx === todayIdx ? "is-today" : ""}`}
                    style={isSelected ? { outline: "2px solid var(--accent)" } : undefined}
                    onClick={() => {
                      updateState({ selectedDay: idx } as any);
                      setShowCalendar(false);
                    }}
                  >
                    <b>{cDate.getDate()}</b>
                    <small>H-{idx + 1}</small>
                    <i></i>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default SchedulePage;