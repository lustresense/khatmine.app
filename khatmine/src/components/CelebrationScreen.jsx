import Icon from "./Icon";

export default function CelebrationScreen({ onClose, t }) {
  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.card} onClick={e => e.stopPropagation()}>
        <div style={s.stars}>
          {[...Array(12)].map((_, i) => (
            <div key={i} style={{ ...s.star, animationDelay: `${i * 0.15}s`, left: `${8 + Math.random() * 84}%`, top: `${5 + Math.random() * 30}%` }}>
              <Icon name="Star" size={14 + Math.random() * 10} color="var(--color-session-dhuhr)" />
            </div>
          ))}
        </div>
        <div style={s.icon}>
          <Icon name="Trophy" size={48} color="var(--color-session-dhuhr)" />
        </div>
        <div style={s.arabic}>ٱلْحَمْدُ لِلَّٰهِ</div>
        <div style={s.title}>{t("celebrate_title")}</div>
        <div style={s.desc}>{t("celebrate_desc")}</div>
        <button onClick={onClose} className="primary-btn" style={{ width: "100%", marginTop: 20 }}>
          {t("celebrate_close")}
        </button>
      </div>
    </div>
  );
}

const s = {
  overlay: {
    position: "fixed", inset: 0, zIndex: 9000,
    background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)",
    display: "flex", alignItems: "center", justifyContent: "center",
    padding: 24, animation: "fadeIn 0.3s ease",
  },
  card: {
    background: "var(--bg-secondary)", borderRadius: 24, padding: "40px 28px",
    maxWidth: 360, width: "100%", textAlign: "center",
    border: "1px solid var(--border-color)",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
    position: "relative", overflow: "hidden",
  },
  stars: { position: "absolute", inset: 0, pointerEvents: "none" },
  star: { position: "absolute", animation: "twinkle 1.5s ease-in-out infinite" },
  icon: { marginBottom: 16 },
  arabic: { fontSize: 24, color: "var(--text-accent)", fontFamily: "serif", marginBottom: 12, letterSpacing: 2 },
  title: { fontSize: 28, fontWeight: 800, color: "var(--text-primary)", marginBottom: 8 },
  desc: { fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.8 },
};
