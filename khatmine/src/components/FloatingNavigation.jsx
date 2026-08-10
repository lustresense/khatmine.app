import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Icon from "./Icon";
import { useAuth } from "../context/AuthContext";

/**
 * FloatingNavigation - bottom-right hamburger menu.
 * Opens upward panel with nav links + settings.
 */
export default function FloatingNavigation({ t, theme, toggleTheme, lang, setLang }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  if (!user) return null;

  return (
    <div style={s.wrap} ref={menuRef}>
      {/* Panel - opens upward */}
      <div
        style={{
          ...s.panel,
          transform: isOpen ? "scale(1)" : "scale(0.92)",
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? "auto" : "none",
        }}
      >
        <div style={s.panelInner}>
          {/* About link */}
          <button style={s.aboutBtn} onClick={() => { navigate("/about"); setIsOpen(false); }}>
            <Icon name="Info" size={16} color="var(--text-muted)" />
            {t("nav_about")}
          </button>

          <div style={s.divider} />

          {/* Theme */}
          <div style={s.settingRow}>
            <span style={s.settingLabel}>
              <Icon name="Palette" size={14} color="var(--text-muted)" /> TAMPILAN
            </span>
            <div style={s.toggleGroup}>
              <button
                onClick={() => { if (theme !== "light") toggleTheme(); }}
                style={{ ...s.toggleBtn, ...(theme === "light" ? s.toggleBtnActive : {}) }}
              >
                <Icon name="Sun" size={14} /> Mode Terang
              </button>
              <button
                onClick={() => { if (theme !== "dark") toggleTheme(); }}
                style={{ ...s.toggleBtn, ...(theme === "dark" ? s.toggleBtnActive : {}) }}
              >
                <Icon name="Moon" size={14} /> Mode Gelap
              </button>
            </div>
          </div>

          {/* Language */}
          <div style={s.settingRow}>
            <span style={s.settingLabel}>
              <Icon name="Languages" size={14} color="var(--text-muted)" /> BAHASA
            </span>
            <div style={s.toggleGroup}>
              <button
                onClick={() => { if (lang !== "id") setLang("id"); }}
                style={{ ...s.toggleBtn, ...(lang === "id" ? s.toggleBtnActive : {}) }}
              >
                ID Indonesia
              </button>
              <button
                onClick={() => { if (lang !== "en") setLang("en"); }}
                style={{ ...s.toggleBtn, ...(lang === "en" ? s.toggleBtnActive : {}) }}
              >
                EN English
              </button>
            </div>
          </div>

          {/* Support */}
          <a
            href="https://sociabuzz.com"
            target="_blank"
            rel="noopener noreferrer"
            style={s.supportBtn}
          >
            <Icon name="Coffee" size={16} /> Support (Beliin Kolak)
          </a>
        </div>
      </div>

      {/* Floating hamburger button */}
      <button
        onClick={() => setIsOpen((open) => !open)}
        style={{
          ...s.fab,
          transform: isOpen ? "rotate(90deg)" : "rotate(0deg)",
        }}
        aria-label="Menu"
      >
        <Icon name={isOpen ? "X" : "Menu"} size={24} color="#fff" />
      </button>
    </div>
  );
}

const s = {
  wrap: {
    position: "fixed",
    bottom: 28,
    right: 28,
    zIndex: 320,
  },
  panel: {
    position: "absolute",
    bottom: 64,
    right: 0,
    width: 280,
    background: "var(--bg-secondary)",
    border: "1px solid var(--border-color)",
    borderRadius: 20,
    boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
    transition: "all 0.25s ease",
    overflow: "hidden",
    zIndex: 330,
    transformOrigin: "bottom right",
  },
  panelInner: {
    padding: "12px 0",
  },
  aboutBtn: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    width: "100%",
    padding: "12px 16px",
    fontSize: 14,
    fontWeight: 600,
    border: "none",
    background: "var(--accent-secondary)",
    color: "var(--text-primary)",
    cursor: "pointer",
    fontFamily: "inherit",
    textAlign: "left",
    borderRadius: 0,
  },
  divider: {
    height: 1,
    background: "var(--border-color)",
    margin: "4px 0",
  },
  settingRow: {
    padding: "10px 16px",
  },
  settingLabel: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontSize: 10,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 1,
    color: "var(--text-muted)",
    marginBottom: 8,
  },
  toggleGroup: {
    display: "flex",
    gap: 6,
  },
  toggleBtn: {
    flex: 1,
    padding: "8px 6px",
    fontSize: 12,
    fontWeight: 600,
    border: "1px solid var(--border-color)",
    borderRadius: 8,
    background: "var(--bg-tertiary)",
    color: "var(--text-muted)",
    cursor: "pointer",
    fontFamily: "inherit",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  toggleBtnActive: {
    background: "var(--accent-primary)",
    color: "#fff",
    borderColor: "var(--accent-primary)",
  },
  supportBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    margin: "8px 16px 0",
    padding: "12px",
    fontSize: 13,
    fontWeight: 700,
    borderRadius: 10,
    border: "none",
    background: "#ff9f43",
    color: "#fff",
    cursor: "pointer",
    fontFamily: "inherit",
    textDecoration: "none",
  },
  fab: {
    width: 52,
    height: 52,
    borderRadius: "50%",
    background: "var(--accent-primary)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    border: "none",
    boxShadow: "0 4px 20px rgba(0, 86, 179, 0.35)",
    transition: "transform 0.25s ease",
    zIndex: 331,
  },
};
