import { useState, useEffect, useCallback } from "react";
import Icon from "./Icon";

const STEPS = [
  { targetId: "tut-progress", icon: "TrendingUp", position: "below" },
  { targetId: "tut-stats", icon: "BarChart3", position: "below" },
  { targetId: "tut-schedule", icon: "CalendarDays", position: "above" },
  { targetId: "tut-checklist", icon: "CheckCircle", position: "above", needsScheduleOpen: true },
  { targetId: null, icon: "Sparkles", position: "center" }, // Final: no element, centered card
];

export default function TutorialOverlay({ onFinish, t, onExpandSchedule }) {
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState(null);
  const [ready, setReady] = useState(false);

  const current = STEPS[step];
  const tKey = `tut_${step + 1}`;
  const isFinalStep = current.targetId === null;

  const measure = useCallback(() => {
    if (isFinalStep) {
      setRect(null);
      setReady(true);
      return;
    }

    const el = document.getElementById(current.targetId);
    if (!el) {
      setRect(null);
      setReady(true);
      return;
    }

    // Scroll element into view first
    el.scrollIntoView({ behavior: "smooth", block: "center" });

    // Poll until scroll stabilizes
    let lastY = -999;
    const waitForScroll = () => {
      const r = el.getBoundingClientRect();
      if (Math.abs(r.top - lastY) < 1) {
        const pad = 10;
        setRect({
          top: r.top - pad + window.scrollY,
          left: r.left - pad,
          width: r.width + pad * 2,
          height: r.height + pad * 2,
          screenTop: r.top - pad,
          screenBottom: r.bottom + pad,
        });
        setReady(true);
      } else {
        lastY = r.top;
        requestAnimationFrame(waitForScroll);
      }
    };
    setTimeout(() => requestAnimationFrame(waitForScroll), 200);
  }, [current, isFinalStep]);

  useEffect(() => {
    setReady(false);
    setRect(null);

    if (current.needsScheduleOpen && onExpandSchedule) {
      onExpandSchedule();
      setTimeout(measure, 500);
    } else {
      setTimeout(measure, 150);
    }

    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [step, measure, current, onExpandSchedule]);

  const goNext = () => {
    if (step < STEPS.length - 1) setStep(s => s + 1);
    else onFinish();
  };

  // Cutout position for the SVG mask
  const cutout = rect ? {
    x: rect.left, y: rect.screenTop, w: rect.width, h: rect.height,
  } : { x: 0, y: 0, w: 0, h: 0 };

  // Tooltip positioning
  const getTooltipStyle = () => {
    if (isFinalStep) {
      // Centered card
      const w = Math.min(320, window.innerWidth - 32);
      return {
        position: "fixed",
        top: "50%", left: "50%",
        transform: ready ? "translate(-50%, -50%)" : "translate(-50%, -45%)",
        width: w, opacity: ready ? 1 : 0,
      };
    }
    if (!rect) return { opacity: 0 };
    const tooltipW = Math.min(300, window.innerWidth - 32);
    const tooltipL = Math.max(16, Math.min(rect.left, window.innerWidth - tooltipW - 16));

    if (current.position === "below") {
      return {
        position: "fixed",
        top: Math.min(rect.screenBottom + 12, window.innerHeight - 160),
        left: tooltipL, width: tooltipW,
        opacity: ready ? 1 : 0,
        transform: ready ? "translateY(0)" : "translateY(8px)",
      };
    } else {
      return {
        position: "fixed",
        bottom: Math.max(12, window.innerHeight - rect.screenTop + 12),
        left: tooltipL, width: tooltipW,
        opacity: ready ? 1 : 0,
        transform: ready ? "translateY(0)" : "translateY(-8px)",
      };
    }
  };

  return (
    <div style={s.overlay}>
      {/* SVG dark overlay with cutout */}
      <svg style={s.svg}>
        <defs>
          <mask id="tut-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {!isFinalStep && (
              <rect
                x={cutout.x} y={cutout.y} width={cutout.w} height={cutout.h}
                rx="12" fill="black"
                style={{ transition: "all 0.35s cubic-bezier(0.4,0,0.2,1)" }}
              />
            )}
          </mask>
        </defs>
        <rect x="0" y="0" width="100%" height="100%"
          fill={isFinalStep ? "rgba(0,0,0,0.8)" : "rgba(0,0,0,0.72)"}
          mask="url(#tut-mask)"
        />
      </svg>

      {/* Glow border */}
      {rect && !isFinalStep && (
        <div style={{
          ...s.glow,
          position: "fixed",
          top: cutout.y, left: cutout.x, width: cutout.w, height: cutout.h,
          opacity: ready ? 1 : 0,
        }} />
      )}

      {/* Tooltip */}
      <div style={{ ...s.tooltip, ...getTooltipStyle(), transition: "all 0.35s cubic-bezier(0.4,0,0.2,1)" }}>
        {/* Step dots */}
        <div style={s.dots}>
          {STEPS.map((_, i) => (
            <div key={i} style={{ ...s.dot, background: i === step ? "#f6c244" : "rgba(255,255,255,0.25)" }} />
          ))}
        </div>

        {isFinalStep ? (
          // Final centered congratulatory message
          <div style={{ textAlign: "center", padding: "8px 0" }}>
            <div style={{ marginBottom: 12, display: "flex", justifyContent: "center" }}>
              <div style={{ ...s.iconBox, width: 48, height: 48, borderRadius: 12 }}>
                <Icon name="Sparkles" size={24} color="#f6c244" />
              </div>
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginBottom: 6 }}>{t("tut_final_title")}</div>
            <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 16 }}>{t("tut_final_desc")}</div>
            <button onClick={onFinish} style={{ ...s.nextBtn, padding: "10px 24px", fontSize: 14 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {t("tut_final_btn")} <Icon name="ArrowRight" size={14} />
              </span>
            </button>
          </div>
        ) : (
          // Normal tooltip with icon + text
          <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <div style={s.iconBox}>
              <Icon name={current.icon} size={18} color="#f6c244" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={s.text}>{t(tKey)}</div>
              <div style={s.btns}>
                <button onClick={onFinish} style={s.skipBtn}>{t("tut_skip")}</button>
                <button onClick={goNext} style={s.nextBtn}>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    {t("tut_next")} <Icon name="ArrowRight" size={13} />
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const s = {
  overlay: { position: "fixed", inset: 0, zIndex: 7000 },
  svg: { position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 7001, pointerEvents: "none" },
  glow: {
    borderRadius: 12, border: "2px solid rgba(246,194,68,0.5)",
    boxShadow: "0 0 20px rgba(246,194,68,0.25)",
    pointerEvents: "none", zIndex: 7002,
    transition: "all 0.35s cubic-bezier(0.4,0,0.2,1)",
  },
  tooltip: {
    zIndex: 7003, padding: 14, background: "var(--bg-secondary)", borderRadius: 14,
    border: "1px solid var(--border-color)", boxShadow: "0 10px 36px rgba(0,0,0,0.3)",
  },
  dots: { display: "flex", gap: 5, marginBottom: 10, justifyContent: "center" },
  dot: { width: 6, height: 6, borderRadius: "50%", transition: "background 0.3s" },
  iconBox: {
    width: 36, height: 36, borderRadius: 8, flexShrink: 0,
    background: "var(--accent-secondary)", border: "1px solid var(--border-accent)",
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  text: { fontSize: 13, color: "var(--text-primary)", lineHeight: 1.6, marginBottom: 10, fontWeight: 500 },
  btns: { display: "flex", gap: 8, alignItems: "center" },
  skipBtn: { background: "none", border: "none", color: "var(--text-muted)", fontSize: 12, cursor: "pointer", padding: "5px 6px" },
  nextBtn: {
    padding: "7px 14px", background: "var(--accent-primary)", border: "none",
    borderRadius: 8, color: "white", fontSize: 13, fontWeight: 600, cursor: "pointer",
  },
};
