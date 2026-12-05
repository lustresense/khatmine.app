import React, { useState, useEffect } from "react";
import { Moon } from "lucide-preact";

export interface FastingTrackerCardProps {
  isEnglish: boolean;
}

export const FastingTrackerCard: React.FC<FastingTrackerCardProps> = ({ isEnglish }) => {
  const todayKey = new Date().toISOString().slice(0, 10);
  const storageKey = `khatmine-fasting-status-${todayKey}`;

  const [status, setStatus] = useState<string>(() => {
    try {
      return localStorage.getItem(storageKey) || "none";
    } catch {
      return "none";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, status);
    } catch {}
  }, [status, storageKey]);

  return (
    <div
      className="card fasting-tracker-card"
      style={{
        background: "var(--bg-panel)",
        borderRadius: "20px",
        padding: "16px 18px",
        marginBottom: "16px",
        border: "1px solid var(--border)",
        boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
        <h3 style={{ fontSize: "14px", fontWeight: 700, margin: 0, color: "var(--text)" }}>
          <Moon aria-hidden="true" size={17} style={{verticalAlign:"middle",marginRight:7}} /> {isEnglish ? "Fasting Today?" : "Puasa Hari Ini?"}
        </h3>
        <small style={{ color: "var(--text-3)", fontSize: "11px" }}>
          {status === "wajib" ? (isEnglish ? "Obligatory / Ramadan" : "Wajib / Ramadan") :
           status === "sunnah" ? (isEnglish ? "Sunnah Fasting" : "Puasa Sunnah") :
           status === "qadha" ? (isEnglish ? "Qadha Fasting" : "Puasa Qadha") :
           (isEnglish ? "Not Fasting" : "Tidak Berpuasa")}
        </small>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "6px" }}>
        {[
          { key: "wajib", label: isEnglish ? "Yes" : "Wajib" },
          { key: "sunnah", label: "Sunnah" },
          { key: "qadha", label: "Qadha" },
          { key: "none", label: isEnglish ? "No" : "Tidak" },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setStatus(item.key)}
            style={{
              padding: "7px 4px",
              borderRadius: "999px",
              border: status === item.key ? "1.5px solid var(--accent)" : "1px solid var(--border)",
              background: status === item.key ? "var(--accent-soft)" : "transparent",
              color: status === item.key ? "var(--accent-text)" : "var(--text)",
              fontSize: "11px",
              fontWeight: status === item.key ? 700 : 500,
              cursor: "pointer",
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
};
