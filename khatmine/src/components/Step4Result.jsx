import ProgressBar from "./ProgressBar";
import Icon from "./Icon";
import { HIJRI_MONTHS, gToH } from "../utils/hijri";

export default function Step4Result({
  lang,
  result,
  kitabName,
  onReset,
  checkedSessions,
  toggleSession,
  t,
  scheduleOpen,
  setScheduleOpen,
  showReset = true,
}) {
  const viewSchedule = scheduleOpen;

  if (!result) return null;

  const { rem, days, pagesPerDay, juzPerDay, profile, schedule, startDate, endDate } = result;
  const parsedStart = new Date(startDate);
  const parsedEnd = new Date(endDate);
  const startH = gToH(parsedStart.getFullYear(), parsedStart.getMonth() + 1, parsedStart.getDate());
  const endH = gToH(parsedEnd.getFullYear(), parsedEnd.getMonth() + 1, parsedEnd.getDate());

  // Helper: check if a session is done (auto for 0-page, or manually checked)
  const isChecked = (key, pages) => pages === 0 || !!checkedSessions?.[key];

  // WEIGHTED overall progress: sum of completed pages / total pages
  const totalPages = schedule.reduce((a, d) => a + d.sessions.reduce((b, ss) => b + ss.pages, 0), 0);
  const completedPages = schedule.reduce((a, d, i) => {
    return a + d.sessions.reduce((b, ss) => {
      const key = `${i}_${ss.name}`;
      return b + (isChecked(key, ss.pages) ? ss.pages : 0);
    }, 0);
  }, 0);
  const overallProgress = totalPages > 0 ? Math.round((completedPages / totalPages) * 100) : 0;

  // Count sessions for display text
  const totalSessions = schedule.reduce((a, d) => a + d.sessions.length, 0);
  const completedSessions = schedule.reduce((a, d, i) => {
    return a + d.sessions.filter(ss => isChecked(`${i}_${ss.name}`, ss.pages)).length;
  }, 0);

  return (
    <>
      {showReset && (
        <button onClick={onReset} className="secondary-btn" style={{ marginBottom: 16, fontSize: 13 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Icon name="RotateCcw" size={14} /> {t("s4_reset")}
          </span>
        </button>
      )}

      <div style={s.resultHero}>
        <div style={s.arabicHero}>بِإِذْنِ اللّهِ</div>
        <div style={s.resultTitle}>{t("s4_plan_title")}</div>
        <div style={s.resultKitab}>{kitabName}</div>
        <div style={s.resultDateRange}>
          {parsedStart.toLocaleDateString(lang === "en" ? "en-GB" : "id-ID", { day: "numeric", month: "long" })} — {parsedEnd.toLocaleDateString(lang === "en" ? "en-GB" : "id-ID", { day: "numeric", month: "long", year: "numeric" })}
          <br /><span style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4, display: "inline-block" }}>
            {startH.day} {HIJRI_MONTHS[startH.month - 1]} — {endH.day} {HIJRI_MONTHS[endH.month - 1]} {endH.year} H
          </span>
        </div>
      </div>

      {/* Overall Progress */}
      <div id="tut-progress" className="card" style={{ padding: 16, marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 6 }}>
            <Icon name="TrendingUp" size={16} color="var(--text-accent)" /> {t("s4_overall")}
          </span>
          <span style={{ fontSize: 14, fontWeight: 700, color: overallProgress === 100 ? "var(--success-color)" : "#f6c244" }}>{overallProgress}%</span>
        </div>
        <ProgressBar value={overallProgress} max={100} color={overallProgress === 100 ? "var(--success-color)" : "#f6c244"} />
        <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 6 }}>
          {t("s4_sessions_done", { done: completedSessions, total: totalSessions })}
        </div>
      </div>

      <div id="tut-stats" style={s.statsGrid}>
        {[
          { icon: "FileText", val: rem, sub: t("s4_halaman") },
          { icon: "CalendarDays", val: days, sub: t("s4_hari") },
          { icon: "Bookmark", val: pagesPerDay.toFixed(1), sub: t("s4_hal_day") },
          { icon: "BookOpen", val: juzPerDay.toFixed(2), sub: t("s4_juz_day") },
        ].map((st, i) => (
          <div key={i} style={s.statCard}>
            <Icon name={st.icon} size={18} color="var(--text-accent)" style={{ marginBottom: 4 }} />
            <div style={s.statBig}>{st.val}</div>
            <div style={s.statSub}>{st.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ ...s.profileChip, borderColor: profile.color }}>
        <Icon name={profile.icon} size={24} color={profile.color} />
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: profile.color }}>{profile.label}</div>
          <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 2 }}>{profile.slots.length} {t("s4_sessions_per_day")}</div>
        </div>
      </div>

      <div style={s.sectionLabel}><Icon name="BarChart3" size={14} /> {t("s4_avg_dist")}</div>
      <div className="card" style={{ padding: 16, marginBottom: 20 }}>
        {profile.slots.map(sl => (
          <div key={sl.name} style={s.slotRow}>
            <Icon name={sl.icon} size={18} color="var(--text-secondary)" />
            <span style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>{sl.name}</span>
            <div style={{ width: 80 }}><ProgressBar value={sl.pct} max={1} color={profile.color} /></div>
            <span style={{ fontSize: 14, fontWeight: 700, color: profile.color, minWidth: 48, textAlign: "right" }}>{Math.round(sl.pct * pagesPerDay)} {t("s3_hal")}</span>
          </div>
        ))}
      </div>

      <button id="tut-schedule" onClick={() => setScheduleOpen(v => !v)} style={{ ...s.schedBtn, borderColor: profile.color, color: profile.color }}>
        <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <Icon name={viewSchedule ? "ChevronUp" : "ChevronDown"} size={16} />
          {viewSchedule ? t("s4_hide_schedule") : t("s4_show_schedule")} ({days} {t("s4_hari")})
        </span>
      </button>

      {viewSchedule && (
        <div style={s.schedList}>
          {schedule.map((day, i) => {
            const parsedDay = new Date(day.date);
            const dayTotalPages = day.sessions.reduce((a, ss) => a + ss.pages, 0);
            const dayCompletedPages = day.sessions.reduce((a, ss) => {
              const key = `${i}_${ss.name}`;
              return a + (isChecked(key, ss.pages) ? ss.pages : 0);
            }, 0);
            const dayPct = dayTotalPages > 0 ? Math.round((dayCompletedPages / dayTotalPages) * 100) : 100;

            return (
              <div key={i} className="card" style={{ padding: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>Hal. {day.pageStart} – {day.pageEnd}</div>
                    <div style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 2, display: "flex", gap: 6 }}>
                      <span>H+{i + 1}</span>
                      <span style={{ color: "var(--text-accent)", fontWeight: 600 }}>{day.hDate.day} {HIJRI_MONTHS[day.hDate.month - 1].slice(0, 3)}</span>
                      <span>{parsedDay.toLocaleDateString(lang === "en" ? "en-GB" : "id-ID", { day: "numeric", month: "short" })}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right", minWidth: 60 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: dayPct === 100 ? "var(--success-color)" : "#f6c244" }}>{dayPct}%</div>
                    <div style={{ width: 60, marginTop: 4 }}>
                      <ProgressBar value={dayPct} max={100} color={dayPct === 100 ? "var(--success-color)" : "#f6c244"} />
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 8 }}>{day.dayPages} {t("s4_halaman_full")} · {(day.dayPages / 20).toFixed(1)} {t("s4_juz")}</div>
                <div {...(i === 0 ? { id: "tut-checklist" } : {})} style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {day.sessions.map(ss => {
                    const key = `${i}_${ss.name}`;
                    const done = isChecked(key, ss.pages);
                    const isAuto = ss.pages === 0;
                    return (
                      <button key={ss.name} onClick={() => !isAuto && toggleSession(key)} disabled={isAuto} style={{
                        ...s.sessionChip,
                        background: done ? "var(--accent-secondary)" : "var(--bg-tertiary)",
                        borderColor: done ? "var(--border-accent)" : "var(--border-color)",
                        color: done ? "var(--text-accent)" : "var(--text-secondary)",
                        opacity: isAuto ? 0.5 : 1,
                      }}>
                        {done ? <Icon name="CheckCircle" size={12} /> : <Icon name="Circle" size={12} />}
                        <Icon name={ss.icon} size={12} />
                        <span>{ss.pages}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="card" style={{ textAlign: "center", padding: 24, marginTop: 8 }}>
        <Icon name="HandHeart" size={24} color="var(--text-accent)" style={{ marginBottom: 8 }} />
        <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.8, fontStyle: "italic" }}>{t("s4_hadith")}</div>
        <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 6, fontWeight: 600 }}>{t("s4_hadith_source")}</div>
      </div>
    </>
  );
}

const s = {
  resultHero: { textAlign: "center", marginBottom: 20, padding: "28px 20px", background: "var(--accent-secondary)", borderRadius: 20, border: "1px solid var(--border-accent)" },
  arabicHero: { fontSize: 20, color: "var(--text-accent)", marginBottom: 8, letterSpacing: 2, fontFamily: "serif", opacity: 0.7 },
  resultTitle: { fontSize: 12, color: "var(--text-secondary)", letterSpacing: 3, marginBottom: 4, fontWeight: 600 },
  resultKitab: { fontSize: 32, fontWeight: 800, color: "var(--text-primary)", marginBottom: 8 },
  resultDateRange: { fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.5, fontWeight: 500 },
  statsGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 20 },
  statCard: { background: "var(--bg-secondary)", border: "1px solid var(--border-color)", borderRadius: 12, padding: "14px 6px", textAlign: "center" },
  statBig: { fontSize: 18, fontWeight: 700, color: "var(--text-accent)" },
  statSub: { fontSize: 10, color: "var(--text-secondary)", marginTop: 2, textTransform: "uppercase" },
  profileChip: { display: "flex", alignItems: "center", gap: 16, padding: 16, border: "2px solid", borderRadius: 16, marginBottom: 24, background: "var(--bg-secondary)" },
  sectionLabel: { fontSize: 12, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 },
  slotRow: { display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: "1px solid var(--border-color)" },
  schedBtn: { width: "100%", padding: 14, background: "transparent", border: "2px solid", borderRadius: 12, cursor: "pointer", fontSize: 14, fontWeight: 600, transition: "all 0.2s", marginBottom: 12 },
  schedList: { display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 },
  sessionChip: { display: "flex", alignItems: "center", gap: 4, padding: "6px 10px", borderRadius: 99, border: "1px solid", cursor: "pointer", fontSize: 12, fontWeight: 600, transition: "all 0.15s", background: "transparent" },
};
