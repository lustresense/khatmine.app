import Icon from "./Icon";

export default function Step1Config({ kitabName, setKitabName, totalPages, setTotalPages, currentPage, setCurrentPage, onNext, canNext, t }) {
  const remaining = Math.max(0, parseInt(totalPages || 604) - parseInt(currentPage || 0));

  return (
    <div className="card" style={{ padding: 24 }}>
      <div style={s.cardTitle}><Icon name="BookOpen" size={22} color="var(--text-accent)" /><span>{t("s1_title")}</span></div>
      <div style={s.cardDesc}>{t("s1_desc")}</div>
      <div style={s.field}>
        <label style={s.label}>{t("s1_kitab")}</label>
        <input className="styled-input" value={kitabName} onChange={e => setKitabName(e.target.value)} placeholder="Al-Qur'an" />
      </div>
      <div style={s.fieldRow}>
        <div style={{ ...s.field, flex: 1 }}>
          <label style={s.label}>{t("s1_total")}</label>
          <input className="styled-input" type="number" value={totalPages} onChange={e => setTotalPages(e.target.value)} placeholder="604" />
        </div>
        <div style={{ ...s.field, flex: 1 }}>
          <label style={s.label}>{t("s1_current")}</label>
          <input className="styled-input" type="number" value={currentPage} onChange={e => setCurrentPage(e.target.value)} placeholder="0" />
        </div>
      </div>
      {currentPage !== "" && totalPages !== "" && parseInt(currentPage) < parseInt(totalPages) && (
        <div style={s.infoBox}>
          <span style={{ color: "var(--text-accent)", fontWeight: 700, fontSize: 20 }}>{remaining}</span>
          <span style={{ color: "var(--text-secondary)", fontSize: 13, marginLeft: 8 }}>
            {t("s1_remaining")} · {(remaining / 20).toFixed(1)} {t("s1_juz")}
          </span>
        </div>
      )}
      <button onClick={onNext} disabled={!canNext} className="primary-btn" style={{ marginTop: 12, opacity: canNext ? 1 : 0.4, width: "100%" }}>
        <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>{t("s1_next")} <Icon name="ArrowRight" size={16} /></span>
      </button>
    </div>
  );
}

const s = {
  cardTitle: { fontSize: 20, fontWeight: 700, marginBottom: 6, color: "var(--text-accent)", display: "flex", alignItems: "center", gap: 10 },
  cardDesc: { fontSize: 13, color: "var(--text-secondary)", marginBottom: 20, lineHeight: 1.6 },
  field: { marginBottom: 16 },
  fieldRow: { display: "flex", gap: 12 },
  label: { display: "block", fontSize: 11, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 6, fontWeight: 600 },
  infoBox: { display: "flex", alignItems: "center", flexWrap: "wrap", background: "var(--accent-secondary)", border: "1px solid var(--border-accent)", borderRadius: 10, padding: "10px 14px", marginTop: 10, marginBottom: 16, gap: 4 },
};
