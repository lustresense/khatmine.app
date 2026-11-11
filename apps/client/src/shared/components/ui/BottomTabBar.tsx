import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Icon } from "./Icon";
import { useKhatmine } from "../../context/KhatmineContext";
import styles from "./BottomTabBar.module.css";

export interface BottomTabBarProps {
  t?: (key: string) => string;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = () => {
  const { pathname } = useLocation();
  const { lang } = useKhatmine();
  const isEnglish = lang === "en";

  const tabs = [
    {
      id: "overview",
      path: "/dashboard",
      icon: "home" as const,
      label: isEnglish ? "Home" : "Beranda",
      isActive: pathname === "/dashboard",
    },
    {
      id: "schedule",
      path: "/schedule",
      icon: "cal" as const,
      label: isEnglish ? "Schedule" : "Jadwal",
      isActive: pathname === "/schedule",
    },
    {
      id: "books",
      path: "/reader",
      icon: "book" as const,
      label: isEnglish ? "Books" : "Kitab",
      isActive: pathname === "/quran" || pathname.startsWith("/reader"),
    },
    {
      id: "prayer",
      path: "/prayer",
      icon: "clock" as const,
      label: isEnglish ? "Prayer" : "Salat",
      isActive: pathname === "/prayer",
    },
  ];

  return (
    <nav id="bottomNav" className={styles.bottomNav} aria-label={isEnglish ? "Main navigation" : "Navigasi utama"}>
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          to={tab.path}
          className={styles.navItem}
          aria-current={tab.isActive ? "page" : undefined}
          aria-label={tab.label}
        >
          <Icon name={tab.icon} size={20} />
          <span>{tab.label}</span>
        </Link>
      ))}
    </nav>
  );
};

export default BottomTabBar;
