import React, { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "preact/compat";
import { useNavigate } from "react-router-dom";
import { Icon } from "../shared/components/ui/Icon";
import { useKhatmine } from "../shared/context/KhatmineContext";
import "./quick-settings.css";

const NOTIFICATIONS_KEY = "khatmine-prayer-notifications";

const renderPortal = (children: React.ReactNode) => {
  if (typeof document !== "undefined" && document.body) {
    return createPortal(children, document.body);
  }
  return children;
};

export function QuickSettingsDrawer({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const { state, theme, setTheme, lang, setLang } = useKhatmine();
  const isEnglish = lang === "en";
  const displayName = state.name?.trim() || "Udin";
  const panelRef = useRef<HTMLElement>(null);
  const [notifications, setNotifications] = useState(() => {
    try { return localStorage.getItem(NOTIFICATIONS_KEY) === "true"; }
    catch { return false; }
  });

  useLayoutEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    const background = Array.from(document.querySelectorAll<HTMLElement>("#app, .bottom-nav"));
    const previousInert = background.map(element => element.inert);
    background.forEach(element => { element.inert = true; });
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); onClose(); return; }
      if (event.key !== "Tab") return;
      const buttons = Array.from(panelRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled), a:not(:disabled)") || []);
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
      background.forEach((element, index) => { element.inert = previousInert[index]; });
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [onClose]);

  const toggleNotifications = () => {
    const next = !notifications;
    setNotifications(next);
    try { localStorage.setItem(NOTIFICATIONS_KEY, String(next)); } catch { /* Session-only */ }
  };

  return renderPortal(
    <div className="quick-settings-backdrop" onClick={onClose}>
      <aside ref={panelRef} className="quick-settings-panel" role="dialog" aria-modal="true" aria-labelledby="quickSettingsTitle" onClick={(event) => event.stopPropagation()}>
        <header className="between quick-settings-header">
          <h2 id="quickSettingsTitle">{isEnglish ? "Quick Settings" : "Pengaturan Cepat"}</h2>
          <button className="icon-btn" type="button" onClick={onClose} aria-label={isEnglish ? "Close quick settings" : "Tutup pengaturan cepat"}>
            <Icon name="x" size={20} />
          </button>
        </header>

        {/* Avatar drawer ke /account sesuai spec USER.md */}
        <button
          type="button"
          className="quick-settings-profile"
          onClick={() => { onClose(); navigate("/account"); }}
          aria-label={isEnglish ? "Open profile & settings" : "Buka profil & pengaturan"}
        >
          <span className="avatar" aria-hidden="true">{displayName.charAt(0).toUpperCase()}</span>
          <div className="profile-info">
            <strong>{displayName}</strong>
            <small>{isEnglish ? "Demo / Guest account \u00b7 Settings \u2192" : "Akun Demo / Tamu \u00b7 Pengaturan \u2192"}</small>
          </div>
        </button>

        <section className="quick-settings-section" aria-labelledby="quickThemeLabel">
          <h3 id="quickThemeLabel">{isEnglish ? "Display mode" : "Mode Tampilan"}</h3>
          <div className="segmented" role="group" aria-labelledby="quickThemeLabel">
            {(["auto", "light", "dark"] as const).map((mode, index) => (
              <button
                key={mode}
                type="button"
                className={theme === mode ? "active" : ""}
                aria-pressed={theme === mode}
                onClick={() => setTheme(mode)}
              >
                {(isEnglish ? ["Auto", "Light", "Dark"] : ["Otomatis", "Terang", "Gelap"])[index]}
              </button>
            ))}
          </div>
        </section>

        <section className="quick-settings-section" aria-labelledby="quickLanguageLabel">
          <h3 id="quickLanguageLabel">{isEnglish ? "Language" : "Bahasa"}</h3>
          <div className="segmented" role="group" aria-labelledby="quickLanguageLabel">
            {(["id", "en"] as const).map(language => (
              <button
                key={language}
                type="button"
                className={lang === language ? "active" : ""}
                aria-pressed={lang === language}
                onClick={() => setLang(language)}
              >
                {language.toUpperCase()}
              </button>
            ))}
          </div>
        </section>

        <section className="quick-settings-section">
          <div className="between">
            <h3 id="quickNotificationsLabel">{isEnglish ? "Prayer notifications" : "Notifikasi Salat"}</h3>
            <button
              type="button"
              className="quick-settings-switch"
              role="switch"
              aria-checked={notifications}
              aria-labelledby="quickNotificationsLabel"
              aria-describedby="quickNotificationsNote"
              onClick={toggleNotifications}
            >
              <span />
            </button>
          </div>
          <p id="quickNotificationsNote" className="quick-settings-note">
            {isEnglish ? "Preference saved on this device. Demo mode does not send alerts." : "Preferensi disimpan di perangkat ini. Mode demo tidak mengirim notifikasi."}
          </p>
        </section>

        <footer className="quick-settings-footer">
          {/* Item 8: Tombol Sedekah kolak tepat di atas Pengaturan lebih lanjut */}
          <a
            href="https://trakteer.id/khatmine/tip"
            target="_blank"
            rel="noopener noreferrer"
            className="support-btn"
            aria-label={isEnglish ? "Buy us a kolak" : "Sedekah kolak"}
          >
            <Icon name="coffee" size={18} />
            <span>{isEnglish ? "Buy us a kolak" : "Sedekah kolak"}</span>
          </a>
          <button
            type="button"
            className="btn-more"
            onClick={() => { onClose(); navigate("/account"); }}
          >
            <span>{isEnglish ? "More settings" : "Pengaturan lebih lanjut"}</span>
            <Icon name="arrow-right" size={18} />
          </button>
        </footer>
      </aside>
    </div>
  );
}
