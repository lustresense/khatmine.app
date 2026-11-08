import React from "react";
import { Link, useLocation } from "react-router-dom";
import { TAB_ROUTES } from "../../routes";
import { Icon } from "./Icon";

export interface BottomTabBarProps {
  t: (key: string) => string;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({ t }) => {
  const pathname = useLocation().pathname;
  if (pathname.startsWith("/reader")) return null;

  const tabs = [
    { id: "home", href: "/dashboard", label: "nav.home", icon: "home" },
    { id: "schedule", href: "/schedule", label: "nav.schedule", icon: "cal" },
    { id: "books", href: "/quran", label: "nav.books", icon: "book" },
    { id: "prayer", href: "/prayer", label: "nav.prayer", icon: "kaaba" },
  ];

  return (
    <nav className="tabbar" aria-label={t("nav")}>
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          to={tab.href}
          aria-current={pathname === tab.href || pathname.startsWith(tab.href + "/") ? "true" : undefined}
        >
          <Icon name={tab.icon} size={24} className="ic" />
          <span>{t(tab.label)}</span>
        </Link>
      ))}
    </nav>
  );
};