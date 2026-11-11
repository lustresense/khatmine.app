import React, { useState } from "react";
import { createPortal } from "preact/compat";
import { Icon } from "../../shared/components/ui/Icon";

const renderPortal = (children: React.ReactNode) => {
  if (typeof document !== "undefined" && document.body) {
    return createPortal(children, document.body);
  }
  return children;
};

const DZIKIR_STEPS = [
  { label: "Subhanallah", arabic: "\u0633\u064f\u0628\u0652\u062d\u064e\u0627\u0646\u064e \u0671\u0644\u0644\u0651\u064e\u0647\u0650", target: 33 },
  { label: "Alhamdulillah", arabic: "\u0671\u0644\u0652\u062d\u064e\u0645\u0652\u062f\u064f \u0644\u0650\u0644\u0651\u064e\u0647\u0650", target: 33 },
  { label: "Allahu Akbar", arabic: "\u0671\u0644\u0644\u0651\u064e\u0647\u064f \u0623\u064e\u0643\u0652\u0628\u064e\u0631\u064f", target: 33 },
  { label: "Tahlil Penutup", arabic: "\u0644\u064e\u0627 \u0625\u0650\u0644\u064e\u0670\u0647\u064e \u0625\u0650\u0644\u0651\u064e\u0627 \u0671\u0644\u0644\u0651\u064e\u0647\u064f \u0648\u064e\u062d\u0652\u062f\u064e\u0647\u064f \u0644\u064e\u0627 \u0634\u064e\u0631\u0650\u064a\u0643\u064e \u0644\u064e\u0647\u064f", target: 1 },
];

export interface DzikirCounterModalProps {
  isEnglish: boolean;
  onClose: () => void;
}

export const DzikirCounterModal: React.FC<DzikirCounterModalProps> = ({ isEnglish, onClose }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [count, setCount] = useState(0);

  const currentStep = DZIKIR_STEPS[stepIndex] || DZIKIR_STEPS[0];

  const handleTap = () => {
    try { navigator.vibrate?.(15); } catch {}
    const next = count + 1;
    if (next >= currentStep.target) {
      if (stepIndex < DZIKIR_STEPS.length - 1) {
        setStepIndex(stepIndex + 1);
        setCount(0);
        try { navigator.vibrate?.([30, 50, 30]); } catch {}
      } else {
        setCount(currentStep.target);
        try { navigator.vibrate?.([50, 80, 50, 80, 50]); } catch {}
      }
    } else {
      setCount(next);
    }
  };

  const handleReset = () => {
    setCount(0);
    setStepIndex(0);
  };

  const isCompleted = stepIndex === DZIKIR_STEPS.length - 1 && count >= currentStep.target;

  return renderPortal(
    <div className="backdrop" onClick={onClose} style={{ zIndex: 110 }}>
      <div
        className="sheet dzikir-modal"
        role="dialog"
        aria-modal="true"
        aria-label={isEnglish ? "Post-Prayer Dhikr" : "Dzikir Ba\u2019da Salat"}
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: "440px", textAlign: "center" }}
      >
        <div className="sheet-head">
          <h2>{isEnglish ? "Post-Prayer Dhikr" : "Dzikir Ba\u2019da Salat"}</h2>
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Close">
            <Icon name="x" size={18} />
          </button>
        </div>

        <p style={{ color: "var(--text-3)", fontSize: "12px", margin: "4px 0 16px" }}>
          {isEnglish ? "Tap the large circle anywhere to count. Auto-advances at 33x." : "Sentuh lingkaran besar untuk menghitung. Otomatis lanjut pada hitungan 33."}
        </p>

        {/* Step Indicator */}
        <div style={{ display: "flex", justifyContent: "center", gap: "8px", marginBottom: "16px" }}>
          {DZIKIR_STEPS.map((s, i) => (
            <span
              key={s.label}
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: i === stepIndex ? "var(--accent)" : i < stepIndex ? "var(--accent-soft)" : "var(--border)",
              }}
            />
          ))}
        </div>

        {/* Big Tap Area */}
        <button
          type="button"
          onClick={handleTap}
          disabled={isCompleted}
          style={{
            width: "220px",
            height: "220px",
            borderRadius: "50%",
            margin: "0 auto 20px",
            background: "var(--bg-panel)",
            border: "4px solid var(--accent)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
            WebkitTapHighlightColor: "transparent",
            outline: "none",
          }}
        >
          <div style={{ fontFamily: "serif", fontSize: "22px", direction: "rtl", color: "var(--text)", marginBottom: "8px" }}>
            {currentStep.arabic}
          </div>
          <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--accent-text)" }}>
            {currentStep.label}
          </div>
          <div style={{ fontSize: "36px", fontWeight: 800, color: "var(--text)", marginTop: "4px" }}>
            {count} <span style={{ fontSize: "16px", color: "var(--text-3)", fontWeight: 500 }}>/ {currentStep.target}</span>
          </div>
        </button>

        {isCompleted ? (
          <div style={{ color: "var(--accent-text)", fontWeight: 700, fontSize: "14px", marginBottom: "16px" }}>
            \u2728 {isEnglish ? "Dhikr completed! May Allah accept it." : "Dzikir selesai! Semoga Allah menerima ibadahmu."}
          </div>
        ) : null}

        <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
          <button
            type="button"
            className="btn ghost"
            onClick={handleReset}
            style={{ borderRadius: "999px", padding: "8px 18px", fontSize: "12px" }}
          >
            {isEnglish ? "Reset" : "Ulangi"}
          </button>
          <button
            type="button"
            className="btn dark"
            onClick={onClose}
            style={{ borderRadius: "999px", padding: "8px 24px", fontSize: "12px" }}
          >
            {isEnglish ? "Done" : "Tutup"}
          </button>
        </div>
      </div>
    </div>
  );
};
