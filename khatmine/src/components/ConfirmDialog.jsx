import Icon from "./Icon";

export default function ConfirmDialog({ title, description, confirmLabel, cancelLabel, onConfirm, onCancel }) {
  return (
    <div style={s.overlay} onClick={onCancel}>
      <div style={s.dialog} onClick={e => e.stopPropagation()}>
        <div style={s.iconWrap}>
          <Icon name="AlertTriangle" size={32} color="var(--color-session-maghrib)" />
        </div>
        <div style={s.title}>{title}</div>
        <div style={s.desc}>{description}</div>
        <div style={s.actions}>
          <button onClick={onCancel} className="secondary-btn" style={{ flex: 1 }}>{cancelLabel}</button>
          <button onClick={onConfirm} className="primary-btn" style={{ flex: 1, background: "var(--color-session-maghrib)" }}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

const s = {
  overlay: {
    position: "fixed", inset: 0, zIndex: 8000,
    background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)",
    display: "flex", alignItems: "center", justifyContent: "center",
    padding: 20, animation: "fadeIn 0.2s ease",
  },
  dialog: {
    background: "var(--bg-secondary)", borderRadius: 20, padding: 28,
    maxWidth: 360, width: "100%", textAlign: "center",
    border: "1px solid var(--border-color)",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
  },
  iconWrap: { marginBottom: 16 },
  title: { fontSize: 18, fontWeight: 700, color: "var(--text-primary)", marginBottom: 8 },
  desc: { fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 20 },
  actions: { display: "flex", gap: 10 },
};
