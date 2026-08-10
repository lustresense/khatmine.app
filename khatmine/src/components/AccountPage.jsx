import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Icon from "./Icon";

/**
 * AccountPage - profile and settings.
 * Theme/language/logout are intentionally centralized here.
 */
export default function AccountPage({ theme, setTheme, lang, setLang, t }) {
  const { user, signUserOut } = useAuth();
  const navigate = useNavigate();

  const toggleTheme = () => setTheme((prev) => (prev === "light" ? "dark" : "light"));
  const toggleLang = () => setLang((prev) => (prev === "id" ? "en" : "id"));

  const handleLogout = async () => {
    await signUserOut();
    navigate("/", { replace: true });
  };

  return (
    <div style={s.page}>
      <h1 style={s.title}>{t("nav_account_settings")}</h1>

      {user && (
        <div style={s.profileCard}>
          <div style={s.profileHeader}>
            <div style={s.avatar}>{user.email?.charAt(0).toUpperCase() || "U"}</div>
            <div>
              <h2 style={s.profileName}>{user.displayName || "User"}</h2>
              <p style={s.profileEmail}>{user.email}</p>
            </div>
          </div>
        </div>
      )}

      <div style={s.settingsCard}>
        <div style={s.settingRow}>
          <div style={s.settingLeft}>
            <div style={s.settingIcon}>
              <Icon name={theme === "dark" ? "Moon" : "Sun"} size={20} color="var(--text-muted)" />
            </div>
            <span style={s.settingLabel}>{t("account_theme")}</span>
          </div>
          <button
            onClick={toggleTheme}
            style={{
              ...s.toggle,
              background: theme === "dark" ? "var(--accent-primary)" : "var(--bg-tertiary)",
            }}
          >
            <div
              style={{
                ...s.toggleKnob,
                transform: theme === "dark" ? "translateX(22px)" : "translateX(0)",
                background: theme === "dark" ? "#fff" : "var(--text-muted)",
              }}
            />
          </button>
        </div>

        <div style={s.settingRow}>
          <div style={s.settingLeft}>
            <div style={s.settingIcon}>
              <Icon name="Languages" size={20} color="var(--text-muted)" />
            </div>
            <span style={s.settingLabel}>{t("account_lang")}</span>
          </div>
          <button onClick={toggleLang} style={s.langBtn}>
            {lang === "id" ? "Indonesia" : "English"}
          </button>
        </div>

        <a
          href="https://trakteer.id/khatmine/tip"
          target="_blank"
          rel="noopener noreferrer"
          style={s.supportLink}
        >
          <div style={s.settingLeft}>
            <div style={s.settingIcon}>
              <Icon name="Coffee" size={20} color="var(--text-muted)" />
            </div>
            <span style={s.settingLabel}>{t("account_support")}</span>
          </div>
          <Icon name="ExternalLink" size={16} color="var(--text-muted)" />
        </a>
      </div>

      <div style={s.settingsCard}>
        <a href="https://tiktok.com/@khatmine.app" target="_blank" rel="noopener noreferrer" style={s.socialRow}>
          <Icon name="Video" size={18} color="var(--text-muted)" />
          <span style={s.socialLabel}>TikTok</span>
        </a>
        <a href="https://instagram.com/khatmine.app" target="_blank" rel="noopener noreferrer" style={s.socialRow}>
          <Icon name="Instagram" size={18} color="var(--text-muted)" />
          <span style={s.socialLabel}>Instagram</span>
        </a>
      </div>

      <button onClick={handleLogout} style={s.logoutBtn}>
        <Icon name="LogOut" size={20} color="var(--color-session-maghrib)" />
        {t("account_logout")}
      </button>
    </div>
  );
}

const s = {
  page: {
    width: "100%",
    maxWidth: 620,
    margin: "0 auto",
    padding: "8px 0 100px",
  },
  title: {
    fontSize: 24,
    fontWeight: 800,
    color: "var(--text-primary)",
    marginBottom: 20,
    marginTop: 0,
  },
  profileCard: {
    background: "var(--bg-secondary)",
    border: "1px solid var(--border-color)",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  profileHeader: {
    display: "flex",
    alignItems: "center",
    gap: 16,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: "50%",
    background: "var(--accent-primary)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 20,
    fontWeight: 700,
    flexShrink: 0,
  },
  profileName: {
    fontSize: 16,
    fontWeight: 700,
    color: "var(--text-primary)",
    marginBottom: 2,
    marginTop: 0,
  },
  profileEmail: {
    fontSize: 13,
    color: "var(--text-muted)",
    margin: 0,
  },
  settingsCard: {
    background: "var(--bg-secondary)",
    border: "1px solid var(--border-color)",
    borderRadius: 16,
    marginBottom: 14,
    overflow: "hidden",
  },
  settingRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 20px",
    borderBottom: "1px solid var(--border-color)",
  },
  settingLeft: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: "50%",
    background: "var(--bg-tertiary)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  toggle: {
    width: 44,
    height: 24,
    borderRadius: 12,
    padding: 2,
    cursor: "pointer",
    border: "none",
    transition: "all 0.2s",
    flexShrink: 0,
    position: "relative",
  },
  toggleKnob: {
    width: 20,
    height: 20,
    borderRadius: "50%",
    transition: "all 0.2s",
  },
  langBtn: {
    padding: "8px 14px",
    borderRadius: 10,
    border: "1px solid var(--border-color)",
    background: "var(--bg-tertiary)",
    color: "var(--text-primary)",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "inherit",
  },
  supportLink: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 20px",
    textDecoration: "none",
    color: "inherit",
  },
  socialRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "14px 20px",
    borderBottom: "1px solid var(--border-color)",
    textDecoration: "none",
    color: "inherit",
  },
  socialLabel: {
    fontSize: 14,
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  logoutBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    width: "100%",
    padding: "16px 20px",
    background: "rgba(229, 62, 62, 0.08)",
    border: "1px solid rgba(229, 62, 62, 0.2)",
    borderRadius: 14,
    color: "var(--color-session-maghrib)",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
    fontFamily: "inherit",
    marginTop: 8,
  },
};
