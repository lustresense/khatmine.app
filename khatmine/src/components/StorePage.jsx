import { useState, useEffect } from "react";
import Icon from "./Icon";
import { getCatalogWithCache } from "../hooks/useSyncEngine";

/**
 * StorePage — Dynamic store catalog from Apps Script StoreCatalog sheet.
 * Max 8 slots, positioned by ID from the spreadsheet.
 * NO dummy fallbacks — if backend is empty, shows empty state.
 */
export default function StorePage({ t }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const catalog = await getCatalogWithCache();
        if (!cancelled) {
          setItems(normalizeAndSlot(catalog));
        }
      } catch {
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div style={s.loading}>
        <div className="loading-spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }

  return (
    <div style={s.page}>
      {/* Header */}
      <div style={s.header}>
        <h1 style={s.title}>{t("store_title")}</h1>
        <p style={s.desc}>{t("store_desc")}</p>
      </div>

      {/* Grid — always 8 slots, empty slots show placeholder */}
      {items.length === 0 ? (
        <div style={s.emptyState}>
          <Icon name="ShoppingBag" size={48} color="var(--text-muted)" />
          <p style={{ color: "var(--text-muted)", marginTop: 16, fontSize: 14 }}>
            {t("store_empty") || "Produk akan segera hadir."}
          </p>
        </div>
      ) : (
        <div style={s.grid}>
          {items.map((item) => (
            <StoreCard key={item.id} item={item} t={t} />
          ))}
        </div>
      )}
    </div>
  );
}

function StoreCard({ item, t }) {
  const name = item.name || "Item";
  const desc = item.description || "";
  const url = item.affiliateUrl || "#";
  const image = item.imageUrl || "";

  const handleBuy = (e) => {
    e.preventDefault();
    if (url && url !== "#") {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div style={s.card}>
      {/* Image */}
      <div style={s.imageWrap}>
        {image ? (
          <img src={image} alt={name} style={s.image} loading="lazy" />
        ) : (
          <div style={s.imagePlaceholder}>
            <Icon name="BookOpen" size={32} color="var(--text-muted)" />
          </div>
        )}
      </div>

      {/* Content */}
      <div style={s.content}>
        <h3 style={s.name}>{name}</h3>
        {desc && (
          <p style={s.descText}>
            {desc.length > 90 ? desc.substring(0, 90) + "…" : desc}
          </p>
        )}
        <button onClick={handleBuy} style={s.buyBtn}>
          {t("store_buy") || "Beli"}
        </button>
      </div>
    </div>
  );
}

/**
 * Normalizes backend items to a consistent shape.
 * Backend returns: { id, name, description, imageUrl, affiliateUrl }
 * Filters isActive if present, sorts by numeric ID, limits to 8.
 */
function normalizeAndSlot(catalogItems = []) {
  return catalogItems
    .filter((item) => {
      // Accept active items (backend already filters, but be defensive)
      const active = item.isActive !== false && item.isActive !== "false" && item.isActive !== "FALSE";
      return active;
    })
    .map((item) => ({
      id: String(item.id || item.ID || ""),
      name: item.name || item.Name || "",
      description: item.description || item.Description || "",
      imageUrl: item.imageUrl || item.ImageURL || item.image || "",
      affiliateUrl: item.affiliateUrl || item.AffiliateURL || item.url || "#",
    }))
    .sort((a, b) => {
      // Sort by numeric ID so slot 1 = top-left, slot 8 = bottom-right
      const idA = parseInt(a.id) || 999;
      const idB = parseInt(b.id) || 999;
      return idA - idB;
    })
    .slice(0, 8); // Hard cap at 8 slots
}

const s = {
  page: {
    maxWidth: 1160,
    margin: "0 auto",
    padding: "8px 0 100px",
  },
  loading: {
    minHeight: "60vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: {
    textAlign: "center",
    padding: "60px 24px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  header: {
    textAlign: "center",
    marginBottom: 28,
  },
  title: {
    fontSize: 24,
    fontWeight: 800,
    color: "var(--text-primary)",
    marginBottom: 4,
    marginTop: 0,
  },
  desc: {
    fontSize: 14,
    color: "var(--text-secondary)",
    margin: 0,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    gap: 16,
  },
  card: {
    background: "var(--bg-secondary)",
    border: "1px solid var(--border-color)",
    borderRadius: 16,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    backdropFilter: "blur(8px)",
    WebkitBackdropFilter: "blur(8px)",
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
  },
  imageWrap: {
    width: "100%",
    aspectRatio: "4/3",
    background: "var(--bg-tertiary)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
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
  content: {
    padding: "12px 14px 14px",
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  name: {
    fontSize: 13,
    fontWeight: 700,
    color: "var(--text-primary)",
    marginBottom: 4,
    marginTop: 0,
    lineHeight: 1.35,
  },
  descText: {
    fontSize: 11,
    color: "var(--text-secondary)",
    lineHeight: 1.5,
    marginBottom: 12,
    marginTop: 0,
    flex: 1,
  },
  buyBtn: {
    width: "100%",
    padding: "10px 0",
    background: "var(--accent-primary)",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
    fontFamily: "inherit",
    letterSpacing: "0.3px",
    transition: "opacity 0.2s",
  },
};
