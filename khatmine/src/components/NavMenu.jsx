import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "./Icon";

export default function NavMenu({ theme, toggleTheme, lang, setLang, t }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={menuRef} style={{ position: "relative" }}>
      <button onClick={() => setOpen(o => !o)} style={s.btn} aria-label="Menu">
        <Icon name={open ? "X" : "Menu"} size={20} color="var(--text-primary)" />
      </button>

      {open && (
        <div style={s.panel}>
          {/* Pages */}
          <div style={s.section}>
            <button
              onClick={() => {
                navigate("/about");
                setOpen(false);
              }}
              style={s.aboutBtn}
            >
              <Icon name="Info" size={16} /> {t("nav_about")}
            </button>
          </div>

          {/* Appearance */}
          <div style={s.section}>
            <div style={s.sectionLabel}>
              <Icon name="Palette" size={14} color="var(--text-muted)" />
              {t("nav_appearance")}
            </div>
            <div style={s.toggleRow}>
              <button
                onClick={() => toggleTheme()}
                style={{ ...s.toggleBtn, ...(theme === "light" ? s.toggleActive : {}) }}
              >
                <Icon name="Sun" size={14} /> {t("nav_light")}
              </button>
              <button
                onClick={() => toggleTheme()}
                style={{ ...s.toggleBtn, ...(theme === "dark" ? s.toggleActive : {}) }}
              >
                <Icon name="Moon" size={14} /> {t("nav_dark")}
              </button>
            </div>
          </div>

          {/* Language */}
          <div style={s.section}>
            <div style={s.sectionLabel}>
              <Icon name="Globe" size={14} color="var(--text-muted)" />
              {t("nav_language")}
            </div>
            <div style={s.toggleRow}>
              <button
                onClick={() => { setLang("id"); setOpen(false); }}
                style={{ ...s.toggleBtn, ...(lang === "id" ? s.toggleActive : {}) }}
              >
                🇮🇩 {t("nav_lang_id")}
              </button>
              <button
                 onClick={() => { setLang("en"); setOpen(false); }}
                style={{ ...s.toggleBtn, ...(lang === "en" ? s.toggleActive : {}) }}
              >
                🇬🇧 {t("nav_lang_en") || "English"}
              </button>
            </div>
          </div>

          {/* Support */}
          <div style={s.section}>
            <button
              onClick={() => {
                window.open("https://trakteer.id/khatmine/tip", "_blank");
                setOpen(false);
              }}
              style={s.supportBtn}
            >
              <Icon name="Coffee" size={16} /> Support (Beliin Kolak)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  btn: {
    width: 40, height: 40, borderRadius: "50%",
    background: "var(--bg-tertiary)", border: "1px solid var(--border-color)",
    display: "flex", alignItems: "center", justifyContent: "center",
    cursor: "pointer", transition: "all 0.2s",
  },
  panel: {
    position: "absolute", top: 48, right: 0, width: 240,
    background: "var(--bg-secondary)", border: "1px solid var(--border-color)",
    borderRadius: 16, padding: 16, zIndex: 100,
    boxShadow: "0 12px 40px rgba(0,0,0,0.15)",
  },
  section: { marginBottom: 14, "&:last-child": { marginBottom: 0 } },
  sectionLabel: {
    fontSize: 11, fontWeight: 600, color: "var(--text-muted)",
    textTransform: "uppercase", letterSpacing: 1, marginBottom: 8,
    display: "flex", alignItems: "center", gap: 6,
  },
  toggleRow: { display: "flex", gap: 6 },
  toggleBtn: {
    flex: 1, padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-color)",
    background: "var(--bg-tertiary)", color: "var(--text-secondary)",
    fontSize: 12, fontWeight: 500, cursor: "pointer", transition: "all 0.2s",
    display: "flex", alignItems: "center", justifyContent: "center", gap: 4,
  },
  toggleActive: {
    background: "var(--accent-secondary)", borderColor: "var(--border-accent)",
    color: "var(--text-accent)", fontWeight: 700,
  },
  aboutBtn: {
    width: "100%", padding: "10px", borderRadius: 8, border: "1px solid var(--border-color)",
    background: "var(--bg-tertiary)", color: "var(--text-primary)",
    fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all 0.2s",
    display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
    marginBottom: 14,
  },
  supportBtn: {
    width: "100%", padding: "10px", borderRadius: 8, border: "none",
    background: "linear-gradient(135deg, #ffcba4, #ffb382)", color: "#8a4f22",
    fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s",
    display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
    marginTop: 14,
  },
};
