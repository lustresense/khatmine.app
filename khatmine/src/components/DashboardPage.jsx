import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "./Icon";
import { getCatalogWithCache } from "../hooks/useSyncEngine";
import { useAuth } from "../context/AuthContext";

/**
 * DashboardPage - overview hub after login.
 * Shows greeting, plan summary, quick actions, and reset button.
 */
export default function DashboardPage({ appState, checkedSessions, t, lang, onReset }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const result = appState?.result;
  const [storeItems, setStoreItems] = useState([]);
  const [storeIndex, setStoreIndex] = useState(0);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 11) return t("dash_morning");
    if (hour < 15) return t("dash_afternoon");
    if (hour < 19) return t("dash_evening");
    return t("dash_night");
  }, [t]);

  useEffect(() => {
    let cancelled = false;

    async function loadStorePreview() {
      try {
        const catalog = await getCatalogWithCache();
        const normalized = normalizeStoreItems(catalog);
        if (!cancelled) {
          setStoreItems(normalized.length > 0 ? normalized : normalizeStoreItems(getStoreFallbackItems()));
        }
      } catch {
        if (!cancelled) {
          setStoreItems(normalizeStoreItems(getStoreFallbackItems()));
        }
      }
    }

    loadStorePreview();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (storeItems.length <= 1) return undefined;

    const timer = setInterval(() => {
      setStoreIndex((prev) => (prev + 1) % storeItems.length);
    }, 3500);

    return () => clearInterval(timer);
  }, [storeItems.length]);

  useEffect(() => {
    if (storeIndex >= storeItems.length) {
      setStoreIndex(0);
    }
  }, [storeItems.length, storeIndex]);

  if (!result) {
    return (
      <div style={s.page}>
        <div style={s.empty}>
          <Icon name="BookOpen" size={48} color="var(--text-muted)" />
          <h2 style={s.emptyTitle}>{t("dash_no_plan_title")}</h2>
          <p style={s.emptyDesc}>{t("dash_no_plan_desc")}</p>
          <button className="primary-btn" onClick={() => navigate("/posisi")} style={{ marginTop: 24 }}>
            {t("dash_no_plan_btn")}
          </button>
        </div>
      </div>
    );
  }

  const schedule = result.schedule || [];
  const totalPages = schedule.reduce((acc, day) => acc + day.sessions.reduce((b, ss) => b + ss.pages, 0), 0);
  const completedPages = schedule.reduce((acc, day, dayIdx) => {
    return (
      acc +
      day.sessions.reduce((b, ss) => {
        const key = `${dayIdx}_${ss.name}`;
        return b + (checkedSessions?.[key] ? ss.pages : 0);
      }, 0)
    );
  }, 0);
  const progressPct = totalPages > 0 ? Math.round((completedPages / totalPages) * 100) : 0;

  const today = new Date().toISOString().split("T")[0];
  const todayEntry = schedule.find((d) => d.date.split("T")[0] === today);
  const todayPages = todayEntry ? todayEntry.dayPages : Math.round(result.pagesPerDay);
  const planStart = new Date(result.startDate).toLocaleDateString(lang === "en" ? "en-GB" : "id-ID", {
    day: "numeric",
    month: "long",
  });
  const planEnd = new Date(result.endDate).toLocaleDateString(lang === "en" ? "en-GB" : "id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const todaySessions = todayEntry?.sessions || [];
  const todoToday = todaySessions.filter((ss) => ss.pages > 0).map((ss) => `${ss.name} • ${ss.pages} ${t("dash_pages_short")}`);
  const highlightedStoreItem = storeItems[storeIndex];

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white" style={s.greetingTitle}>
            Assalamualaikum, {user?.displayName || 'User'}!
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 mt-1" style={s.greetingDesc}>
            Selamat {greeting}, udah siap buat lanjutin?
          </p>
        </div>
        <button onClick={onReset} className="secondary-btn" style={s.resetBtn}>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Icon name="RotateCcw" size={14} /> {t("s4_reset")}
          </span>
        </button>
      </div>

      <div style={s.mainGrid}>
        <div style={s.summaryCard}>
          <div style={s.summaryTop}>
            <div>
              <div style={s.summaryLabel}>{t("dash_plan_range")}</div>
              <div style={s.summaryRange}>{planStart} — {planEnd}</div>
              <div style={s.summaryToday}>{t("dash_target_today")}: <strong>{todayPages} {t("dash_pages")}</strong></div>
            </div>
            <div style={s.progressRing}>
              <svg width="74" height="74" viewBox="0 0 74 74">
                <circle cx="37" cy="37" r="32" fill="none" stroke="var(--border-color)" strokeWidth="6" />
                <circle
                  cx="37"
                  cy="37"
                  r="32"
                  fill="none"
                  stroke="var(--accent-primary)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 32}
                  strokeDashoffset={2 * Math.PI * 32 * (1 - progressPct / 100)}
                  transform="rotate(-90 37 37)"
                  style={{ transition: "stroke-dashoffset 0.5s ease" }}
                />
              </svg>
              <span style={s.progressPct}>{progressPct}%</span>
            </div>
          </div>

          <div style={s.statGrid}>
            <StatCard icon="FileText" value={result.rem} label={t("s4_halaman")} />
            <StatCard icon="CalendarDays" value={result.days} label={t("s4_hari")} />
            <StatCard icon="Bookmark" value={result.pagesPerDay.toFixed(1)} label={t("s4_hal_day")} />
            <StatCard icon="BookOpen" value={result.juzPerDay.toFixed(2)} label={t("s4_juz_day")} />
          </div>

          <button className="primary-btn" onClick={() => navigate("/schedule")} style={s.primaryCta}>
            {t("dash_view_schedule")}
          </button>
        </div>

        <div style={s.sideColumn}>
          <div style={s.todoCard}>
            <div style={s.todoTitle}>
              <Icon name="CheckCircle2" size={16} color="var(--text-accent)" />
              {t("dash_todo_today")}
            </div>
            {todoToday.length === 0 ? (
              <p style={s.todoEmpty}>{t("dash_todo_empty")}</p>
            ) : (
              <ul style={s.todoList}>
                {todoToday.slice(0, 5).map((item) => (
                  <li key={item} style={s.todoItem}>{item}</li>
                ))}
              </ul>
            )}

            <button style={s.todoActionBtn} onClick={() => navigate("/schedule")}>
              {t("dash_view_schedule")}
            </button>
          </div>

          <div style={s.storeCard}>
            <div style={s.todoTitle}>
              <Icon name="ShoppingBag" size={16} color="var(--text-accent)" />
              {t("dash_store_highlight")}
            </div>

            {highlightedStoreItem ? (
              <>
                <div style={s.storePreviewSurface}>
                  {highlightedStoreItem.image ? (
                    <img src={highlightedStoreItem.image} alt={highlightedStoreItem.name} style={s.storeImage} />
                  ) : (
                    <Icon name="BookOpen" size={30} color="var(--text-muted)" />
                  )}
                </div>

                <div style={s.storeName}>{highlightedStoreItem.name}</div>
                <p style={s.storeDesc}>{truncateText(highlightedStoreItem.desc, 110)}</p>

                <div style={s.carouselDots}>
                  {storeItems.map((item, idx) => (
                    <button
                      key={`${item.id}_${idx}`}
                      onClick={() => setStoreIndex(idx)}
                      style={s.carouselDot(idx === storeIndex)}
                      aria-label={`${t("dash_store_view")} ${idx + 1}`}
                    />
                  ))}
                </div>

                <div style={s.storeActions}>
                  <button style={s.quickBtn} onClick={() => navigate("/store")}>
                    <Icon name="Store" size={16} color="var(--text-accent)" />
                    {t("dash_store_open")}
                  </button>
                  <button
                    style={s.storeDetailBtn}
                    onClick={() => window.open(highlightedStoreItem.url, "_blank", "noopener,noreferrer")}
                  >
                    {t("dash_store_view")}
                  </button>
                </div>
              </>
            ) : (
              <p style={s.todoEmpty}>{t("dash_store_empty")}</p>
            )}
          </div>

          <div style={s.quoteCard}>
            <p style={s.quoteText}>{t("dash_quote")}</p>
            <cite style={s.quoteSource}>— {t("dash_quote_source")}</cite>
          </div>
        </div>
      </div>
    </div>
  );
}

function normalizeStoreItems(items = []) {
  return items
    .map((item, index) => {
      const isActive = item.IsActive !== false && item.IsActive !== "false";
      return {
        id: item.id || item.ID || item.Name || item.name || `store-${index}`,
        name: item.Name || item.name || "Item",
        desc: item.Description || item.description || "",
        image: item.ImageURL || item.imageUrl || item.image || "",
        url: item.AffiliateURL || item.affiliateUrl || item.url || "#",
        isActive,
      };
    })
    .filter((item) => item.isActive)
    .slice(0, 8);
}

function getStoreFallbackItems() {
  return [
    { id: "s1", Name: "Mushaf Al-Qur'an Madinah", Description: "Cetakan standar Madinah dengan kertas premium", ImageURL: "", AffiliateURL: "#", IsActive: true },
    { id: "s2", Name: "Mushaf Tajwid Warna", Description: "Al-Qur'an dengan kode warna tajwid untuk pemula", ImageURL: "", AffiliateURL: "#", IsActive: true },
    { id: "s3", Name: "Mushaf Riset Tafsir", Description: "Dilengkapi catatan tafsir ringkas per ayat", ImageURL: "", AffiliateURL: "#", IsActive: true },
    { id: "s4", Name: "Al-Qur'an Digital Pocket", Description: "Al-Qur'an digital portable dengan audio murottal", ImageURL: "", AffiliateURL: "#", IsActive: true },
  ];
}

function truncateText(text, maxLength) {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 3)}...`;
}

function StatCard({ icon, value, label }) {
  return (
    <div style={s.statCard}>
      <Icon name={icon} size={16} color="var(--text-accent)" />
      <div style={s.statValue}>{value}</div>
      <div style={s.statLabel}>{label}</div>
    </div>
  );
}

const s = {
  page: {
    width: "100%",
    maxWidth: 1080,
    margin: "0 auto",
    padding: "24px 0 100px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 16,
    marginBottom: 20,
    flexWrap: "wrap",
  },
  greetingTitle: {
    fontSize: "clamp(22px, 4vw, 30px)",
    fontWeight: 800,
    color: "var(--text-primary)",
    margin: 0,
    lineHeight: 1.2,
  },
  greetingDesc: {
    fontSize: 14,
    color: "var(--text-secondary)",
    marginTop: 8,
    marginBottom: 0,
  },
  resetBtn: {
    minWidth: 150,
    padding: "12px 14px",
  },
  mainGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: 16,
  },
  summaryCard: {
    background: "var(--bg-secondary)",
    border: "1px solid var(--border-color)",
    borderRadius: 20,
    padding: 20,
  },
  summaryTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    flexWrap: "wrap",
  },
  summaryLabel: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
    fontWeight: 700,
    color: "var(--text-muted)",
    marginBottom: 6,
  },
  summaryRange: {
    fontSize: 18,
    fontWeight: 700,
    color: "var(--text-primary)",
    marginBottom: 6,
  },
  summaryToday: {
    fontSize: 14,
    color: "var(--text-secondary)",
  },
  progressRing: {
    position: "relative",
    width: 74,
    height: 74,
    flexShrink: 0,
  },
  progressPct: {
    position: "absolute",
    inset: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 14,
    fontWeight: 800,
    color: "var(--text-accent)",
  },
  statGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))",
    gap: 10,
    marginTop: 18,
  },
  statCard: {
    background: "var(--bg-tertiary)",
    border: "1px solid var(--border-color)",
    borderRadius: 12,
    padding: "12px 8px",
    textAlign: "center",
  },
  statValue: {
    fontSize: 17,
    fontWeight: 700,
    color: "var(--text-primary)",
    marginTop: 4,
    lineHeight: 1.2,
  },
  statLabel: {
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: "var(--text-muted)",
    marginTop: 3,
  },
  primaryCta: {
    width: "100%",
    marginTop: 16,
  },
  sideColumn: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  todoCard: {
    background: "var(--bg-secondary)",
    border: "1px solid var(--border-color)",
    borderRadius: 16,
    padding: 16,
  },
  todoTitle: {
    fontSize: 13,
    fontWeight: 700,
    color: "var(--text-primary)",
    display: "flex",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  todoList: {
    margin: 0,
    paddingLeft: 18,
    display: "flex",
    flexDirection: "column",
    gap: 6,
    color: "var(--text-secondary)",
    fontSize: 13,
  },
  todoItem: {
    lineHeight: 1.4,
  },
  todoEmpty: {
    margin: 0,
    fontSize: 13,
    color: "var(--text-muted)",
  },
  todoActionBtn: {
    marginTop: 14,
    width: "100%",
    padding: "12px 14px",
    borderRadius: 10,
    border: "none",
    background: "var(--accent-primary)",
    color: "#fff",
    fontSize: 13,
    fontWeight: 700,
  },
  storeCard: {
    background: "var(--bg-secondary)",
    border: "1px solid var(--border-color)",
    borderRadius: 16,
    padding: 14,
  },
  storePreviewSurface: {
    width: "100%",
    minHeight: 112,
    borderRadius: 12,
    border: "1px solid var(--border-color)",
    background: "var(--bg-tertiary)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    marginBottom: 10,
  },
  storeImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  storeName: {
    fontSize: 14,
    fontWeight: 700,
    color: "var(--text-primary)",
    marginBottom: 4,
  },
  storeDesc: {
    margin: 0,
    fontSize: 12,
    color: "var(--text-secondary)",
    lineHeight: 1.55,
  },
  carouselDots: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 12,
    marginBottom: 10,
  },
  carouselDot: (active) => ({
    width: active ? 16 : 7,
    height: 7,
    borderRadius: 999,
    border: "none",
    background: active ? "var(--accent-primary)" : "var(--border-color)",
    transition: "all 0.2s ease",
    cursor: "pointer",
    padding: 0,
  }),
  storeActions: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  quickBtn: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "12px 10px",
    borderRadius: 10,
    border: "1px solid var(--border-color)",
    background: "var(--bg-tertiary)",
    color: "var(--text-primary)",
    fontWeight: 600,
    fontSize: 13,
    textAlign: "left",
  },
  storeDetailBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "10px",
    borderRadius: 10,
    border: "1px solid var(--border-color)",
    background: "var(--bg-tertiary)",
    color: "var(--text-secondary)",
    fontWeight: 700,
    fontSize: 12,
  },
  quoteCard: {
    background: "var(--bg-secondary)",
    border: "1px solid var(--border-color)",
    borderRadius: 16,
    padding: "18px 16px",
  },
  quoteText: {
    fontSize: 13,
    lineHeight: 1.7,
    color: "var(--text-secondary)",
    fontStyle: "italic",
    marginTop: 0,
    marginBottom: 8,
  },
  quoteSource: {
    fontSize: 11,
    fontWeight: 600,
    color: "var(--text-muted)",
    fontStyle: "normal",
  },
  empty: {
    textAlign: "center",
    padding: "80px 24px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 700,
    color: "var(--text-primary)",
    margin: 0,
  },
  emptyDesc: {
    fontSize: 14,
    color: "var(--text-secondary)",
    margin: 0,
  },
};
