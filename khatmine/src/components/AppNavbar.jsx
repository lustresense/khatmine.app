import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Icon from "./Icon";
import Logo from "./Logo";
import { useAuth } from "../context/AuthContext";

export default function AppNavbar({ t, theme, toggleTheme, lang, setLang }) {
  const { user, signUserOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false);
        setShowSettings(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setShowSettings(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await signUserOut();
    navigate("/", { replace: true });
  };

  const navItems = [
    { path: "/dashboard", icon: "LayoutDashboard", label: t("nav_dashboard") },
    { path: "/schedule", icon: "Calendar", label: t("nav_schedule") },
    { path: "/store", icon: "ShoppingBag", label: t("nav_store") },
  ];

  if (!user) return null;

  const handleNav = (path) => {
    navigate(path);
    setIsOpen(false);
    setShowSettings(false);
  };

  const SettingsMenu = () => (
    <div className="navbar-settings-menu" style={s.settingsMenu}>
      <div style={s.settingRow}>
        <span style={s.settingLabel}><Icon name="Palette" size={14} color="var(--text-muted)" /> THEME</span>
        <div style={s.toggleGroup}>
          <button onClick={() => { if (theme !== "light") toggleTheme(); }} style={{ ...s.toggleBtn, ...(theme === "light" ? s.toggleBtnActive : {}) }}>
            <Icon name="Sun" size={14} /> Light
          </button>
          <button onClick={() => { if (theme !== "dark") toggleTheme(); }} style={{ ...s.toggleBtn, ...(theme === "dark" ? s.toggleBtnActive : {}) }}>
            <Icon name="Moon" size={14} /> Dark
          </button>
        </div>
      </div>

      <div style={s.settingRow}>
        <span style={s.settingLabel}><Icon name="Languages" size={14} color="var(--text-muted)" /> LANG</span>
        <div style={s.toggleGroup}>
          <button onClick={() => { if (lang !== "id") setLang("id"); }} style={{ ...s.toggleBtn, ...(lang === "id" ? s.toggleBtnActive : {}) }}>ID</button>
          <button onClick={() => { if (lang !== "en") setLang("en"); }} style={{ ...s.toggleBtn, ...(lang === "en" ? s.toggleBtnActive : {}) }}>EN</button>
        </div>
      </div>

      <div style={s.divider} />
      
      <a href="https://trakteer.id/khatmine/tip" target="_blank" rel="noopener noreferrer" style={s.supportBtn}>
        <Icon name="Coffee" size={16} /> Support
      </a>

      <button onClick={handleLogout} style={s.logoutBtn}>
        <Icon name="LogOut" size={16} /> Logout
      </button>
    </div>
  );

  return (
    <>
      <style>{`
        .navbar-desktop {
          position: fixed;
          top: 0; left: 0; right: 0;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 40px;
          background: var(--bg-secondary);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border-color);
          z-index: 200;
        }
        .navbar-logo {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
        }
        .navbar-logo img, .navbar-logo svg { height: 20px; width: auto; }
        .navbar-logo span { font-size: 16px; font-weight: 700; letter-spacing: -0.2px; color: var(--text-primary); }
        
        .navbar-links {
          display: flex;
          align-items: center;
          gap: 32px;
        }
        .navbar-link {
          font-size: 14px;
          font-weight: 600;
          color: var(--text-muted);
          transition: color 0.2s;
          text-decoration: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .navbar-link:hover { color: var(--text-primary); }
        .navbar-link.active { color: var(--text-primary); }
      `}</style>

      {!isMobile && (
        <header className="navbar-desktop" ref={menuRef}>
          <div className="navbar-logo" onClick={() => handleNav("/dashboard")} style={{ color: "var(--text-primary)" }}>
            <Logo size={20} />
            <span>Khatmine</span>
          </div>
          <nav className="navbar-links">
            {navItems.map((item) => (
              <div 
                key={item.path}
                className={`navbar-link ${location.pathname === item.path ? 'active' : ''}`}
                onClick={() => handleNav(item.path)}
              >
                {item.label}
              </div>
            ))}
            <div style={{ position: "relative" }}>
              <div 
                className={`navbar-link ${location.pathname === "/account" || showSettings ? 'active' : ''}`}
                onClick={() => setShowSettings(!showSettings)}
              >
                {t("nav_account_settings")} <Icon name="ChevronDown" size={14} />
              </div>
              {showSettings && (
                <div style={{ position: "absolute", top: "100%", right: 0, marginTop: 24, ...s.panel, transform: "scale(1)", opacity: 1, pointerEvents: "auto" }}>
                  <SettingsMenu />
                </div>
              )}
            </div>
          </nav>
        </header>
      )}

      {isMobile && (
        <>
          <header style={{ ...s.mobileHeader }}>
            <div className="navbar-logo" onClick={() => handleNav("/dashboard")} style={{ color: "var(--text-primary)" }}>
              <Logo size={20} />
              <span style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)", marginLeft: 10 }}>Khatmine</span>
            </div>
          </header>

          <div style={s.wrap} ref={menuRef}>
            <div
              style={{
                ...s.panel,
                transform: isOpen ? "scale(1)" : "scale(0.92)",
                opacity: isOpen ? 1 : 0,
                pointerEvents: isOpen ? "auto" : "none",
                bottom: 72,
              }}
            >
              <div style={s.panelInner}>
                {navItems.map(item => (
                  <button key={item.path} style={s.mobileNavBtn} onClick={() => handleNav(item.path)}>
                    <Icon name={item.icon} size={16} color={location.pathname === item.path ? "var(--text-primary)" : "var(--text-muted)"} />
                    <span style={{ color: location.pathname === item.path ? "var(--text-primary)" : "var(--text-secondary)" }}>{item.label}</span>
                  </button>
                ))}
                
                <div style={s.divider} />
                
                <button style={s.mobileNavBtn} onClick={() => setShowSettings(!showSettings)}>
                  <Icon name="User" size={16} color="var(--text-muted)" />
                  <span style={{ color: "var(--text-secondary)", flex: 1, textAlign: "left" }}>{t("nav_account_settings")}</span>
                  <Icon name={showSettings ? "ChevronUp" : "ChevronDown"} size={16} color="var(--text-muted)" />
                </button>

                {showSettings && (
                  <div style={{ background: "var(--bg-primary)", padding: "12px 0" }}>
                     <SettingsMenu />
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={() => { setIsOpen(!isOpen); if (isOpen) setShowSettings(false); }}
              style={{ ...s.fab, transform: isOpen ? "rotate(90deg)" : "rotate(0deg)" }}
            >
              <Icon name={isOpen ? "X" : "Menu"} size={22} color="var(--bg-primary)" />
            </button>
          </div>
        </>
      )}
    </>
  );
}

const s = {
  wrap: {
    position: "fixed",
    bottom: 24,
    right: 24,
    zIndex: 320,
  },
  mobileHeader: {
    padding: "16px 24px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  panel: {
    position: "absolute",
    right: 0,
    width: 280,
    background: "var(--bg-secondary)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    border: "1px solid var(--border-color)",
    borderRadius: 16,
    boxShadow: "var(--card-shadow)",
    transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
    overflow: "hidden",
    zIndex: 330,
    transformOrigin: "bottom right",
  },
  panelInner: {
    padding: "12px 0",
  },
  mobileNavBtn: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    width: "100%",
    padding: "12px 20px",
    fontSize: 14,
    fontWeight: 600,
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontFamily: "inherit",
    textAlign: "left",
  },
  divider: {
    height: 1,
    background: "var(--border-color)",
    margin: "8px 0",
  },
  settingsMenu: {
    padding: "0 8px",
  },
  settingRow: {
    padding: "10px 12px",
  },
  settingLabel: {
    display: "flex",
    alignItems: "center",
    gap: 8,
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
    padding: "8px",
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
    gap: 6,
  },
  toggleBtnActive: {
    background: "var(--accent-primary)",
    color: "var(--bg-primary)",
    borderColor: "var(--accent-primary)",
  },
  supportBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    margin: "8px 12px 0",
    padding: "12px",
    fontSize: 13,
    fontWeight: 700,
    borderRadius: 8,
    border: "1px solid var(--border-color)",
    background: "var(--bg-secondary)",
    color: "var(--text-primary)",
    cursor: "pointer",
    textDecoration: "none",
  },
  logoutBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    margin: "8px 12px 12px",
    padding: "12px",
    fontSize: 13,
    fontWeight: 700,
    borderRadius: 8,
    border: "none",
    background: "rgba(220, 38, 38, 0.1)",
    color: "#dc2626",
    cursor: "pointer",
    width: "calc(100% - 24px)",
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: "50%",
    background: "var(--accent-primary)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    border: "none",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.15)",
    transition: "transform 0.25s ease",
    zIndex: 331,
  },
};
