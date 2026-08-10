import Icon from "./Icon";
import HijriCalendarPicker from "./HijriCalendarPicker";

export default function Step2Target({ lang, targetMode, setTargetMode, targetDays, setTargetDays, dateRange, setDateRange, rangeStep, setRangeStep, remaining, onNext, canNext, onBack, t }) {
  const handleDateSelect = (gDate) => {
    if (rangeStep === "start") {
      setDateRange({ start: gDate, end: null });
      setRangeStep("end");
    } else {
      const startDate = new Date(dateRange.start);
      if (gDate <= startDate) {
        setDateRange({ start: gDate, end: null });
        setRangeStep("end");
      } else {
        setDateRange({ start: dateRange.start, end: gDate });
        setRangeStep("start");
      }
    }
  };

  const daysInRange = () => {
    if (!dateRange.start || !dateRange.end) return 0;
    return Math.round((new Date(dateRange.end) - new Date(dateRange.start)) / (1000 * 60 * 60 * 24)) + 1;
  };

  const fmt = (d) => d ? new Date(d).toLocaleDateString(lang === "en" ? "en-GB" : "id-ID", { day: "numeric", month: "short", year: "numeric" }) : t("s2_pick_date");

  return (
    <div className="card" style={{ padding: 24 }}>
      <div style={s.cardTitle}><Icon name="Target" size={22} color="var(--text-accent)" /><span>{t("s2_title")}</span></div>
      <div style={s.cardDesc}>{t("s2_desc")}</div>
      <div style={s.modeToggle}>
        <button onClick={() => setTargetMode("days")} style={{ ...s.modeBtn, ...(targetMode === "days" ? s.modeBtnActive : {}) }}>
          <Icon name="Clock" size={14} /> {t("s2_days_mode")}
        </button>
        <button onClick={() => setTargetMode("range")} style={{ ...s.modeBtn, ...(targetMode === "range" ? s.modeBtnActive : {}) }}>
          <Icon name="Calendar" size={14} /> {t("s2_range_mode")}
        </button>
      </div>

      {targetMode === "days" && (
        <div style={s.field}>
          <label style={s.label}>{t("s2_days_label")}</label>
          <input className="styled-input" style={{ fontSize: 28, textAlign: "center", fontWeight: 700, color: "var(--text-accent)" }} type="number" value={targetDays} onChange={e => setTargetDays(e.target.value)} placeholder="30" />
          {targetDays && parseInt(targetDays) > 0 && (
            <div style={s.infoBox}>
              <span style={{ color: "var(--text-accent)", fontWeight: 700 }}>{(remaining / parseInt(targetDays)).toFixed(1)}</span>
              <span style={{ color: "var(--text-secondary)", marginLeft: 8 }}>{t("s2_pages_day")}</span>
              <span style={{ color: "var(--border-color)", marginLeft: 8 }}>·</span>
              <span style={{ color: "var(--text-accent)", fontWeight: 700, marginLeft: 8 }}>{(remaining / parseInt(targetDays) / 20).toFixed(2)}</span>
              <span style={{ color: "var(--text-secondary)", marginLeft: 8 }}>{t("s2_juz_day")}</span>
            </div>
          )}
        </div>
      )}

      {targetMode === "range" && (
        <>
          <div style={s.rangeLabels}>
            <div style={{ ...s.rangeTag, borderColor: rangeStep === "start" ? "var(--border-accent)" : "var(--border-color)" }}>
              <div style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 2, display: "flex", alignItems: "center", gap: 4 }}>
                <Icon name="CalendarPlus" size={10} /> {t("s2_start")}
              </div>
              <div style={{ fontSize: 13, color: dateRange.start ? "var(--text-accent)" : "var(--text-muted)", fontWeight: dateRange.start ? 600 : 400 }}>{fmt(dateRange.start)}</div>
            </div>
            <div style={{ color: "var(--text-muted)", alignSelf: "center" }}><Icon name="ArrowRight" size={16} /></div>
            <div style={{ ...s.rangeTag, borderColor: rangeStep === "end" ? "var(--border-accent)" : "var(--border-color)" }}>
              <div style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 2, display: "flex", alignItems: "center", gap: 4 }}>
                <Icon name="CalendarCheck" size={10} /> {t("s2_end")}
              </div>
              <div style={{ fontSize: 13, color: dateRange.end ? "var(--text-accent)" : "var(--text-muted)", fontWeight: dateRange.end ? 600 : 400 }}>{fmt(dateRange.end)}</div>
            </div>
          </div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 12, textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <Icon name="MousePointerClick" size={14} />
            {rangeStep === "start" ? t("s2_click_start") : t("s2_click_end")}
          </div>
          <HijriCalendarPicker onSelect={handleDateSelect} selectedRange={dateRange} mode={rangeStep} t={t} />
          {dateRange.start && dateRange.end && (
            <div style={s.infoBox}>
              <span style={{ color: "var(--text-accent)", fontWeight: 700 }}>{daysInRange()}</span>
              <span style={{ color: "var(--text-secondary)", marginLeft: 8 }}>{t("s2_days")}</span>
              <span style={{ color: "var(--border-color)", marginLeft: 8 }}>·</span>
              <span style={{ color: "var(--text-accent)", fontWeight: 700, marginLeft: 8 }}>{(remaining / daysInRange()).toFixed(1)}</span>
              <span style={{ color: "var(--text-secondary)", marginLeft: 8 }}>{t("s2_pages_day_short")}</span>
            </div>
          )}
        </>
      )}

      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        <button onClick={onBack} className="secondary-btn">
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Icon name="ArrowLeft" size={14} /> {t("s2_back")}</span>
        </button>
        <button onClick={onNext} disabled={!canNext} className="primary-btn" style={{ flex: 1, opacity: canNext ? 1 : 0.4 }}>
          <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>{t("s2_next")} <Icon name="ArrowRight" size={16} /></span>
        </button>
      </div>
    </div>
  );
}

const s = {
  cardTitle: { fontSize: 20, fontWeight: 700, marginBottom: 6, color: "var(--text-accent)", display: "flex", alignItems: "center", gap: 10 },
  cardDesc: { fontSize: 13, color: "var(--text-secondary)", marginBottom: 20, lineHeight: 1.6 },
  field: { marginBottom: 16 },
  label: { display: "block", fontSize: 11, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 6, fontWeight: 600 },
  infoBox: { display: "flex", alignItems: "center", flexWrap: "wrap", background: "var(--accent-secondary)", border: "1px solid var(--border-accent)", borderRadius: 10, padding: "10px 14px", marginTop: 10, gap: 4 },
  modeToggle: { display: "flex", gap: 6, marginBottom: 20, background: "var(--bg-tertiary)", borderRadius: 12, padding: 4 },
  modeBtn: { flex: 1, padding: 10, border: "none", borderRadius: 8, cursor: "pointer", background: "transparent", color: "var(--text-secondary)", fontSize: 13, transition: "all 0.2s", fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 },
  modeBtnActive: { background: "var(--accent-secondary)", color: "var(--text-accent)", fontWeight: 700 },
  rangeLabels: { display: "flex", gap: 8, alignItems: "stretch", marginBottom: 8 },
  rangeTag: { flex: 1, padding: "10px 12px", background: "var(--bg-tertiary)", border: "1px solid", borderRadius: 10, transition: "border-color 0.2s", textAlign: "center" },
};
