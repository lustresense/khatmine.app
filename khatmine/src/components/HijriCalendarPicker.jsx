import { useState } from "react";
import Icon from "./Icon";
import { HIJRI_MONTHS, MASEHI_MONTHS, DAYS_SHORT, gToH, hToG, hijriMonthDays, gregorianMonthDays } from "../utils/hijri";

export default function HijriCalendarPicker({ onSelect, selectedRange, t }) {
  const todayG = new Date();
  const todayH = gToH(todayG.getFullYear(), todayG.getMonth() + 1, todayG.getDate());
  const [viewYear, setViewYear] = useState(todayH.year);
  const [viewMonth, setViewMonth] = useState(todayH.month);
  const [calMode, setCalMode] = useState("hijri");

  const handleModeSwitch = (newMode) => {
    if (newMode === calMode) return;
    if (newMode === "hijri") {
      const h = gToH(viewYear, viewMonth, 15);
      setViewYear(h.year);
      setViewMonth(h.month);
    } else {
      const g = hToG(viewYear, viewMonth, 15);
      setViewYear(g.year);
      setViewMonth(g.month);
    }
    setCalMode(newMode);
  };


  const prevMonth = () => {
    if (calMode === "hijri") { if (viewMonth === 1) { setViewMonth(12); setViewYear(y => y - 1); } else setViewMonth(m => m - 1); }
    else { const d = new Date(viewYear, viewMonth - 2, 1); setViewYear(d.getFullYear()); setViewMonth(d.getMonth() + 1); }
  };
  const nextMonth = () => {
    if (calMode === "hijri") { if (viewMonth === 12) { setViewMonth(1); setViewYear(y => y + 1); } else setViewMonth(m => m + 1); }
    else { const d = new Date(viewYear, viewMonth, 1); setViewYear(d.getFullYear()); setViewMonth(d.getMonth() + 1); }
  };

  const getDays = () => {
    if (calMode === "hijri") {
      const total = hijriMonthDays(viewYear, viewMonth);
      const firstG = hToG(viewYear, viewMonth, 1);
      const firstDow = new Date(firstG.year, firstG.month - 1, firstG.day).getDay();
      return { total, offset: firstDow, label: `${HIJRI_MONTHS[viewMonth - 1]} ${viewYear} H` };
    } else {
      const total = gregorianMonthDays(viewYear, viewMonth);
      const firstDow = new Date(viewYear, viewMonth - 1, 1).getDay();
      return { total, offset: firstDow, label: `${MASEHI_MONTHS[viewMonth - 1]} ${viewYear}` };
    }
  };

  const getDayData = (dayNum) => {
    if (calMode === "hijri") {
      const g = hToG(viewYear, viewMonth, dayNum);
      return { gDate: new Date(g.year, g.month - 1, g.day), display: dayNum, sub: `${g.day}/${g.month}` };
    } else {
      const g = new Date(viewYear, viewMonth - 1, dayNum);
      const h = gToH(viewYear, viewMonth, dayNum);
      return { gDate: g, display: dayNum, sub: `${h.day} ${HIJRI_MONTHS[h.month - 1].slice(0, 3)}` };
    }
  };

  const isStart = (gDate) => selectedRange?.start && gDate.toDateString() === new Date(selectedRange.start).toDateString();
  const isEnd = (gDate) => selectedRange?.end && gDate.toDateString() === new Date(selectedRange.end).toDateString();
  const isSelected = (gDate) => isStart(gDate) || isEnd(gDate);
  const isInRange = (gDate) => {
    if (!selectedRange?.start || !selectedRange?.end) return false;
    return gDate > new Date(selectedRange.start) && gDate < new Date(selectedRange.end);
  };
  const isPast = (gDate) => gDate < new Date(new Date().setHours(0, 0, 0, 0));
  const isToday = (gDate) => gDate.toDateString() === todayG.toDateString();

  const { total, offset, label } = getDays();

  return (
    <div style={c.wrap} className="card">
      <div style={c.modeSwitcher}>
        <button onClick={() => handleModeSwitch("hijri")} style={{ ...c.modeBtn, ...(calMode === "hijri" ? c.modeBtnActive : {}) }}>{t("cal_hijri")}</button>
        <button onClick={() => handleModeSwitch("masehi")} style={{ ...c.modeBtn, ...(calMode === "masehi" ? c.modeBtnActive : {}) }}>{t("cal_masehi")}</button>
      </div>
      <div style={c.nav}>
        <button onClick={prevMonth} style={c.navBtn}><Icon name="ChevronLeft" size={18} /></button>
        <span style={c.navLabel}>{label}</span>
        <button onClick={nextMonth} style={c.navBtn}><Icon name="ChevronRight" size={18} /></button>
      </div>
      <div style={c.grid}>
        {DAYS_SHORT.map((d, idx) => <div key={`${d}-${idx}`} style={c.dayHead}>{d}</div>)}
        {Array.from({ length: offset }).map((_, i) => <div key={`e${i}`} />)}
        {Array.from({ length: total }).map((_, i) => {
          const dd = getDayData(i + 1);
          const sel = isSelected(dd.gDate); const inRange = isInRange(dd.gDate);
          const past = isPast(dd.gDate); const today = isToday(dd.gDate);
          const startSel = isStart(dd.gDate); const endSel = isEnd(dd.gDate);
          return (
            <div key={i} onClick={() => !past && onSelect(dd.gDate)} style={{
              ...c.dayCell, background: sel ? "var(--accent-primary)" : inRange ? "var(--accent-secondary)" : "transparent",
              color: sel ? "#fff" : past ? "var(--text-muted)" : "var(--text-primary)",
              cursor: past ? "not-allowed" : "pointer", fontWeight: sel ? 700 : today ? 600 : 400,
              borderRadius: startSel ? "8px 0 0 8px" : endSel ? "0 8px 8px 0" : inRange ? 0 : 6,
              outline: today && !sel ? "2px solid var(--border-accent)" : "none", outlineOffset: -2, opacity: past ? 0.4 : 1,
            }}>
              <span style={{ fontSize: 13 }}>{dd.display}</span>
              <span style={{ fontSize: 9, color: sel ? "rgba(255,255,255,0.8)" : "var(--text-muted)", marginTop: 1 }}>{dd.sub}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const c = {
  wrap: { padding: 16 },
  modeSwitcher: { display: "flex", gap: 4, marginBottom: 12, background: "var(--bg-tertiary)", borderRadius: 8, padding: 3 },
  modeBtn: { flex: 1, padding: 6, border: "none", borderRadius: 6, cursor: "pointer", background: "transparent", color: "var(--text-secondary)", fontSize: 12, transition: "all 0.2s" },
  modeBtnActive: { background: "var(--accent-secondary)", color: "var(--text-accent)", fontWeight: 700 },
  nav: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  navBtn: { background: "var(--bg-tertiary)", border: "1px solid var(--border-color)", borderRadius: 6, color: "var(--text-primary)", width: 28, height: 28, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" },
  navLabel: { fontSize: 13, fontWeight: 600, color: "var(--text-accent)" },
  grid: { display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2 },
  dayHead: { fontSize: 10, color: "var(--text-secondary)", textAlign: "center", padding: "4px 0", fontWeight: 600 },
  dayCell: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "6px 2px", minHeight: 40, transition: "all 0.15s" },
};
