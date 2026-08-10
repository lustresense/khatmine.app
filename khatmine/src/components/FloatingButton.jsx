import { useState, useEffect } from "react";
import Icon from "./Icon";

/**
 * FloatingButton — bottom-right navigation for post-login pages.
 * Opens a radial/vertical menu with: Dashboard, Jadwal, Toko, Akun.
 */
export default function FloatingButton({ currentRoute, navigate }) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { path: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
    { path: "/jadwal", label: "Jadwal", icon: "CalendarDays" },
    { path: "/store", label: "Toko", icon: "ShoppingBag" },
    { path: "/account", label: "Akun", icon: "User" },
  ];

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    const handler = () => setIsOpen(false);
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [isOpen]);

  const handleNavigate = (path) => {
    setIsOpen(false);
    navigate(path);
  };

  return (
    <div style={s.wrap} onClick={(e) => e.stopPropagation()}>
      {/* Menu list */}
      <div style={{
        ...s.menuList,
        transform: isOpen ? "scale(1) translateY(0)" : "scale(0.8) translateY(16px)",
        opacity: isOpen ? 1 : 0,
        pointerEvents: isOpen ? "auto" : "none",
      }}>
        {menuItems.map((item) => {
          const isActive = currentRoute === item.path;
          return (
            <button
              key={item.path}
              onClick={() => handleNavigate(item.path)}
              style={{
                ...s.menuItem,
                color: isActive ? "var(--accent-primary)" : "var(--text-primary)",
                fontWeight: isActive ? 700 : 500,
              }}
            >
              <Icon name={item.icon} size={18} color={isActive ? "var(--accent-primary)" : "var(--text-muted)"} />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* FAB */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          ...s.fab,
          transform: isOpen ? "rotate(45deg)" : "rotate(0)",
          background: isOpen ? "var(--bg-tertiary)" : "var(--accent-primary)",
          boxShadow: isOpen ? "none" : "0 4px 20px rgba(0, 86, 179, 0.35)",
        }}
        aria-label="Open menu"
      >
        <Icon name="Plus" size={24} color={isOpen ? "var(--text-primary)" : "#fff"} />
      </button>
    </div>
  );
}

const s = {
  wrap: {
    position: "fixed",
    bottom: 28,
    right: 28,
    zIndex: 200,
    display: "flex",
    flexDirection: "column-reverse",
    alignItems: "center",
    gap: 12,
  },
  fab: {
    width: 52,
    height: 52,
    borderRadius: "50%",
    border: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    transition: "all 0.3s ease",
  },
  menuList: {
    position: "absolute",
    bottom: 64,
    right: 0,
    background: "var(--bg-secondary)",
    border: "1px solid var(--border-color)",
    borderRadius: 16,
    padding: "8px 0",
    minWidth: 180,
    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
    transition: "all 0.25s ease",
    transformOrigin: "bottom right",
  },
  menuItem: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    width: "100%",
    padding: "12px 20px",
    background: "none",
    border: "none",
    fontSize: 14,
    fontFamily: "inherit",
    cursor: "pointer",
    transition: "background 0.15s",
    textAlign: "left",
  },
};
