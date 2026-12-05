import React, { useState, useEffect } from "react";
import { CheckCheck } from "lucide-preact";
import { Icon } from "../../shared/components/ui/Icon";

const PRAYERS = [
  { key: "fajr", label: "Subuh" },
  { key: "dhuhr", label: "Dzuhur" },
  { key: "asr", label: "Ashar" },
  { key: "maghrib", label: "Maghrib" },
  { key: "isha", label: "Isya" },
];

export interface PrayerTrackerCardProps {
  isEnglish: boolean;
}

export const PrayerTrackerCard: React.FC<PrayerTrackerCardProps> = ({ isEnglish }) => {
  const todayKey = new Date().toISOString().slice(0, 10);
  const storageKey = `khatmine-prayer-tracker-${todayKey}`;

  const [checkedPrayers, setCheckedPrayers] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(checkedPrayers));
    } catch {}
  }, [checkedPrayers, storageKey]);

  const togglePrayer = (key: string) => {
    setCheckedPrayers((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const completedCount = PRAYERS.filter((p) => checkedPrayers[p.key]).length;

  return (
    <div
      className="card prayer-tracker-card"
      style={{
        background: "var(--bg-panel)",
        borderRadius: "20px",
        padding: "16px 18px",
        margin: "16px 0",
        border: "1px solid var(--border)",
        boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
        <div>
          <h3 style={{ fontSize: "14px", fontWeight: 700, margin: 0, color: "var(--text)" }}>
            <CheckCheck aria-hidden="true" size={17} style={{verticalAlign:"middle",marginRight:7}} /> {isEnglish ? "Daily Prayer Checklist" : "Ceklis Salat 5 Waktu"}
          </h3>
          <small style={{ color: "var(--text-3)", fontSize: "11px" }}>
            {completedCount} / 5 {isEnglish ? "prayers completed today" : "waktu tertunaikan hari ini"}
          </small>
        </div>
        <span
          style={{
            padding: "4px 10px",
            borderRadius: "999px",
            background: completedCount === 5 ? "var(--accent)" : "var(--accent-soft)",
            color: completedCount === 5 ? "#FFF" : "var(--accent-text)",
            fontSize: "12px",
            fontWeight: 700,
          }}
        >
          {Math.round((completedCount / 5) * 100)}%
        </span>
      </div>

      {/* 5 Waktu Pills */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "6px" }}>
        {PRAYERS.map((p) => {
          const isDone = Boolean(checkedPrayers[p.key]);
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => togglePrayer(p.key)}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "4px",
                padding: "8px 4px",
                borderRadius: "12px",
                border: isDone ? "1.5px solid var(--accent)" : "1px solid var(--border)",
                background: isDone ? "var(--accent-soft)" : "transparent",
                color: isDone ? "var(--accent-text)" : "var(--text)",
                cursor: "pointer",
                fontWeight: isDone ? 700 : 500,
                fontSize: "11px",
              }}
            >
              <Icon name={isDone ? "check" : "clock"} size={14} />
              <span>{p.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
