import { useState, useEffect } from "react";
import Icon from "./Icon";
import { getCatalogWithCache } from "../hooks/useSyncEngine";

const COOLDOWN_KEY = "khatmine_affiliate_shown";
const COOLDOWN_HOURS = 24; // Show max once per 24 hours per session

/**
 * AffiliateModal — Native-style contextual product popup.
 * Appears when a reading session is completed.
 * 
 * Props:
 *   open    {boolean}   — controlled open state
 *   onClose {function}  — called when dismissed
 */
export default function AffiliateModal({ open, onClose }) {
  const [item, setItem] = useState(null);
  const [visible, setVisible] = useState(false);

  // Check cooldown before showing
  useEffect(() => {
    if (!open) return;
    if (!isCooldownExpired()) return; // Respect 24h cooldown

    // Pick a random active item from the catalog
    fetchRandomItem().then((picked) => {
      if (picked) {
        setItem(picked);
        setVisible(true);
        markShown();
      }
    });
  }, [open]);

  const handleClose = () => {
    setVisible(false);
    setTimeout(() => {
      setItem(null);
      onClose?.();
    }, 250); // Let fade-out animation finish
  };

  const handleBuy = () => {
    if (item?.affiliateUrl && item.affiliateUrl !== "#") {
      window.open(item.affiliateUrl, "_blank", "noopener,noreferrer");
    }
    handleClose();
  };

  if (!item) return null;

  return (
    <>
      <style>{`
        @keyframes affiliateSlideUp {
          from { transform: translateY(80px); opacity: 0; }
          to   { transform: translateY(0);   opacity: 1; }
        }
        @keyframes affiliateFadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>

      {/* Backdrop */}
      <div
        onClick={handleClose}
        style={{
          ...bs.backdrop,
          opacity: visible ? 1 : 0,
          transition: "opacity 0.25s ease",
          pointerEvents: visible ? "auto" : "none",
        }}
      />

      {/* Bottom Sheet */}
      <div
        style={{
          ...bs.sheet,
          transform: visible ? "translateY(0)" : "translateY(100%)",
          transition: "transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
        }}
      >
        {/* Drag handle */}
        <div style={bs.handle} />

        {/* Close */}
        <button onClick={handleClose} style={bs.closeBtn}>
          <Icon name="X" size={18} color="var(--text-secondary)" />
        </button>

        {/* Pill badge */}
        <div style={bs.badge}>
          <Icon name="Sparkles" size={12} color="var(--accent-primary)" />
          <span>Rekomen buat kamu</span>
        </div>

        {/* Product content */}
        <div style={bs.productRow}>
          {/* Image */}
          <div style={bs.imageWrap}>
            {item.imageUrl ? (
              <img src={item.imageUrl} alt={item.name} style={bs.image} loading="lazy" />
            ) : (
              <div style={bs.imagePlaceholder}>
                <Icon name="BookOpen" size={28} color="var(--text-muted)" />
              </div>
            )}
          </div>

          {/* Text */}
          <div style={bs.textWrap}>
            <div style={bs.productName}>{item.name}</div>
            {item.description && (
              <div style={bs.productDesc}>
                {item.description.length > 100
                  ? item.description.substring(0, 100) + "…"
                  : item.description}
              </div>
            )}
          </div>
        </div>

        {/* CTA Buttons */}
        <div style={bs.actions}>
          <button onClick={handleClose} style={bs.skipBtn}>
            Lewati
          </button>
          <button onClick={handleBuy} style={bs.buyBtn}>
            Lihat Produk
            <Icon name="ArrowRight" size={15} color="#fff" />
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────

function isCooldownExpired() {
  try {
    const raw = localStorage.getItem(COOLDOWN_KEY);
    if (!raw) return true;
    const lastShown = parseInt(raw);
    const hoursElapsed = (Date.now() - lastShown) / (1000 * 60 * 60);
    return hoursElapsed >= COOLDOWN_HOURS;
  } catch {
    return true;
  }
}

function markShown() {
  try {
    localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
  } catch {
    // ignore
  }
}

async function fetchRandomItem() {
  try {
    const catalog = await getCatalogWithCache();
    const active = catalog.filter(
      (item) =>
        item.isActive !== false &&
        item.isActive !== "false" &&
        (item.affiliateUrl || item.AffiliateURL) &&
        (item.affiliateUrl || item.AffiliateURL) !== "#"
    );
    if (active.length === 0) return null;
    const picked = active[Math.floor(Math.random() * active.length)];
    return {
      id: String(picked.id || picked.ID || ""),
      name: picked.name || picked.Name || "",
      description: picked.description || picked.Description || "",
      imageUrl: picked.imageUrl || picked.ImageURL || picked.image || "",
      affiliateUrl: picked.affiliateUrl || picked.AffiliateURL || picked.url || "#",
    };
  } catch {
    return null;
  }
}

// ─── Styles ──────────────────────────────────────────────────────

const bs = {
  backdrop: {
    position: "fixed",
    inset: 0,
    background: "rgba(0, 0, 0, 0.5)",
    zIndex: 900,
    backdropFilter: "blur(4px)",
    WebkitBackdropFilter: "blur(4px)",
  },
  sheet: {
    position: "fixed",
    bottom: 0,
    left: 0,
    right: 0,
    background: "var(--bg-primary)",
    borderRadius: "20px 20px 0 0",
    padding: "12px 20px 40px",
    zIndex: 901,
    boxShadow: "0 -8px 40px rgba(0, 0, 0, 0.2)",
    maxWidth: 520,
    margin: "0 auto",
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    background: "var(--border-color)",
    margin: "0 auto 16px",
  },
  closeBtn: {
    position: "absolute",
    top: 16,
    right: 16,
    background: "transparent",
    border: "none",
    cursor: "pointer",
    padding: 6,
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "4px 10px",
    borderRadius: 999,
    background: "var(--accent-secondary)",
    border: "1px solid var(--accent-primary)",
    fontSize: 11,
    fontWeight: 700,
    color: "var(--accent-primary)",
    marginBottom: 16,
  },
  productRow: {
    display: "flex",
    gap: 14,
    alignItems: "flex-start",
    marginBottom: 20,
  },
  imageWrap: {
    width: 80,
    height: 80,
    borderRadius: 12,
    background: "var(--bg-tertiary)",
    border: "1px solid var(--border-color)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    flexShrink: 0,
  },
  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  imagePlaceholder: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.4,
  },
  textWrap: {
    flex: 1,
  },
  productName: {
    fontSize: 15,
    fontWeight: 700,
    color: "var(--text-primary)",
    marginBottom: 6,
    lineHeight: 1.3,
  },
  productDesc: {
    fontSize: 12,
    color: "var(--text-secondary)",
    lineHeight: 1.5,
  },
  actions: {
    display: "flex",
    gap: 10,
  },
  skipBtn: {
    flex: 1,
    padding: "13px 0",
    background: "transparent",
    border: "1px solid var(--border-color)",
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 600,
    color: "var(--text-secondary)",
    cursor: "pointer",
    fontFamily: "inherit",
  },
  buyBtn: {
    flex: 2,
    padding: "13px 16px",
    background: "var(--accent-primary)",
    border: "none",
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 700,
    color: "#fff",
    cursor: "pointer",
    fontFamily: "inherit",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
};
