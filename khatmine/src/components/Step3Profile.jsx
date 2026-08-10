import { useEffect, useMemo } from "react";
import ProgressBar from "./ProgressBar";
import Icon from "./Icon";
import { PROFILES } from "../data/profiles";

export default function Step3Profile({ profileId, setProfileId, customSlots, setCustomSlots, pagesPerDay, onNext, onBack, t }) {
  useEffect(() => {
    if (profileId === "custom" && (!customSlots || customSlots.length === 0)) {
      const basePagesPerSlot = Math.round(pagesPerDay * 0.20);
      const baseSlots = PROFILES.find(p => p.id === "merata").slots.map(s => ({ ...s, pages: basePagesPerSlot }));
      setCustomSlots(baseSlots);
    }
  }, [customSlots, pagesPerDay, profileId, setCustomSlots]);

  const saldo = useMemo(() => {
    if (profileId === "custom" && customSlots && customSlots.length > 0) {
      const totalAllocated = customSlots.reduce((a, s) => a + s.pages, 0);
      return Math.round(pagesPerDay) - totalAllocated;
    }
    return 0;
  }, [customSlots, profileId, pagesPerDay]);

  const adjustSlot = (index, delta) => {
    if (!customSlots) return;
    const newSlots = [...customSlots];
    const newPages = newSlots[index].pages + delta;
    if (newPages < 0) return;
    if (delta > 0 && saldo <= 0) return;
    newSlots[index] = { ...newSlots[index], pages: newPages };
    setCustomSlots(newSlots);
  };

  const isCustom = profileId === "custom";
  const canProceed = isCustom ? saldo === 0 : true;

  return (
    <div className="card" style={{ padding: 24 }}>
      <div style={s.cardTitle}><Icon name="Clock" size={22} color="var(--text-accent)" /><span>{t("s3_title")}</span></div>
      <div style={s.cardDesc}>{t("s3_desc")}</div>

      <div style={s.profileGrid}>
        {PROFILES.map(p => (
          <div key={p.id} onClick={() => setProfileId(p.id)} style={{
            ...s.profileCard,
            borderColor: profileId === p.id ? "var(--text-primary)" : "var(--border-color)",
            background: profileId === p.id ? "var(--bg-tertiary)" : "var(--bg-secondary)",
          }}>
            <Icon name={p.icon} size={24} color={profileId === p.id ? "var(--text-primary)" : "var(--text-muted)"} style={{ marginBottom: 8 }} />
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>{p.label}</div>
            <div style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 6, lineHeight: 1.4 }}>{p.desc}</div>
            {profileId === p.id && !isCustom && (
              <div style={{ marginTop: 14 }}>
                {p.slots.map(sl => (
                  <div key={sl.name} style={s.miniSlot}>
                    <Icon name={sl.icon} size={14} color="var(--text-muted)" />
                    <span style={{ flex: 1, fontSize: 11, color: "var(--text-secondary)" }}>{sl.name}</span>
                    <div style={{ width: 40 }}><ProgressBar value={sl.pct} max={1} color="var(--text-primary)" /></div>
                    <span style={{ fontSize: 10, color: "var(--text-primary)", width: 28, textAlign: "right", fontWeight: 700 }}>{Math.round(sl.pct * 100)}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {isCustom && customSlots && (
        <div style={s.customEditor}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 6 }}>
              <Icon name="SlidersHorizontal" size={14} /> {t("s3_customize")}
            </div>
            <div style={{
              fontSize: 13, fontWeight: 700, padding: "4px 12px", borderRadius: 8,
              background: saldo === 0 ? "var(--success-bg)" : "var(--accent-secondary)",
              color: saldo === 0 ? "var(--success-color)" : "var(--text-accent)",
              border: `1px solid ${saldo === 0 ? "var(--success-color)" : "var(--border-accent)"}`
            }}>
              {t("s3_saldo")}: {saldo} {t("s3_hal")}
            </div>
          </div>
          {customSlots.map((sl, i) => (
            <div key={sl.name} style={s.customSlotRow}>
              <Icon name={sl.icon} size={18} color="var(--text-secondary)" />
              <span style={{ flex: 1, fontSize: 14, fontWeight: 500, color: "var(--text-primary)" }}>{sl.name}</span>
              <button onClick={() => adjustSlot(i, -1)} style={s.adjustBtn} disabled={sl.pages <= 0}><Icon name="Minus" size={14} /></button>
              <span style={{ fontSize: 16, fontWeight: 700, color: "var(--text-accent)", minWidth: 32, textAlign: "center" }}>{sl.pages}</span>
              <button onClick={() => adjustSlot(i, 1)} style={s.adjustBtn} disabled={saldo <= 0}><Icon name="Plus" size={14} /></button>
            </div>
          ))}
          {saldo !== 0 && (
            <div style={{ fontSize: 12, color: "var(--text-accent)", textAlign: "center", marginTop: 8, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
              <Icon name="AlertCircle" size={14} />
              {saldo > 0 ? t("s3_allocate", { n: saldo }) : t("s3_reduce", { n: Math.abs(saldo) })}
            </div>
          )}
        </div>
      )}

      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        <button onClick={onBack} className="secondary-btn">
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Icon name="ArrowLeft" size={14} /> {t("s3_back")}</span>
        </button>
        <button onClick={onNext} disabled={!canProceed} className="primary-btn" style={{ flex: 1, opacity: canProceed ? 1 : 0.4 }}>
          <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <Icon name="Sparkles" size={16} /> {t("s3_create")}
          </span>
        </button>
      </div>
    </div>
  );
}

const s = {
  cardTitle: { fontSize: 20, fontWeight: 700, marginBottom: 6, color: "var(--text-accent)", display: "flex", alignItems: "center", gap: 10 },
  cardDesc: { fontSize: 13, color: "var(--text-secondary)", marginBottom: 24, lineHeight: 1.6 },
  profileGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  profileCard: { border: "1px solid", borderRadius: 12, padding: 16, cursor: "pointer", transition: "all 0.2s", textAlign: "center" },
  miniSlot: { display: "flex", alignItems: "center", gap: 6, marginBottom: 5, padding: "4px 0", borderBottom: "1px solid var(--border-color)" },
  customEditor: { marginTop: 20, padding: 16, background: "var(--bg-secondary)", borderRadius: 14, border: "1px solid var(--border-color)" },
  customSlotRow: { display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: "1px solid var(--border-color)" },
  adjustBtn: { width: 32, height: 32, borderRadius: 8, border: "1px solid var(--border-color)", background: "var(--bg-tertiary)", color: "var(--text-primary)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" },
};
