import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "./Icon";
import Logo from "./Logo";

export default function LandingPage({ t }) {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState(0);

  const sectionIds = useMemo(() => ["hero", "reframe", "shift", "product", "features", "hadith", "cta"], []);

  useEffect(() => {
    const handleScroll = () => {
      const sections = document.querySelectorAll("[data-landing-section]");
      let current = 0;
      sections.forEach((section, i) => {
        const rect = section.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.55) {
          current = i;
        }
      });
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (index) => {
    const target = document.getElementById(sectionIds[index]);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const scrollToNextSection = () => {
    const nextIndex = Math.min(activeSection + 1, sectionIds.length - 1);
    scrollToSection(nextIndex);
  };

  const handleCTA = () => {
    navigate("/posisi");
  };

  const canScrollDown = activeSection < sectionIds.length - 1;

  return (
    <div style={s.root}>
      {/* HEADER - centered logo + name, like reference site */}
      <header style={s.header}>
        <div style={s.headerInner}>
          <Logo size={20} style={s.headerLogo} />
          <div style={s.headerDivider} />
          <span style={s.headerName}>Khatmine</span>
        </div>
      </header>

      {/* HERO - massive bold text like reference */}
      <section id="hero" data-landing-section style={s.heroSection}>
        <div style={s.heroInner}>
          <p style={s.heroLead}>{t("lp_hero_lead_1")}</p>
          <h1 style={s.heroQuoteLine}>{t("lp_hero_lead_2")}</h1>
          <p style={s.heroStory}>{t("lp_hero_story")}</p>
        </div>
        {/* Scroll pill at bottom center */}
        {canScrollDown && activeSection === 0 && (
          <div style={s.scrollPillWrapper}>
            <button onClick={scrollToNextSection} style={s.scrollPill}>
              <span>{t("lp_nav_scroll_hint")}</span>
              <Icon name="ChevronDown" size={16} color="var(--text-muted)" />
            </button>
          </div>
        )}
      </section>

      {/* REFRAME (Problem) */}
      <section id="reframe" data-landing-section style={s.sectionAlt}>
        <div style={s.inner}>
          <SectionLabel>{t("lp_reframe_label")}</SectionLabel>
          <h2 style={s.sectionTitle}>{t("lp_reframe_title")}</h2>
          <p style={s.bodyText}>{t("lp_reframe_p1")}</p>
          <p style={s.bodyText}>{t("lp_reframe_p2")}</p>
          <p style={s.bodyText}>{t("lp_reframe_p3")}</p>
        </div>
      </section>

      {/* IDEOLOGICAL SHIFT */}
      <section id="shift" data-landing-section style={s.section}>
        <div style={s.inner}>
          <SectionLabel>{t("lp_shift_label")}</SectionLabel>
          <h2 style={s.sectionTitle}>{t("lp_shift_title")}</h2>
          <p style={s.bodyText}>{t("lp_shift_p1")}</p>
          <p style={s.highlightText}>{t("lp_shift_highlight")}</p>
        </div>
      </section>

      {/* PRODUCT */}
      <section id="product" data-landing-section style={s.sectionAlt}>
        <div style={s.inner}>
          <SectionLabel>{t("lp_product_label")}</SectionLabel>
          <h2 style={s.productTitle}>{t("lp_product_title")}</h2>
          <p style={s.productSubtitle}>{t("lp_product_subtitle")}</p>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" data-landing-section style={s.section}>
        <div style={s.inner}>
          <SectionLabel>{t("lp_feat_label")}</SectionLabel>

          <div style={s.featureGrid}>
            <FeatureCard icon="BookOpen" title={t("lp_f1_title")} desc={t("lp_f1_desc")} />
            <FeatureCard icon="Settings2" title={t("lp_f2_title")} desc={t("lp_f2_desc")} />
            <FeatureCard icon="Hash" title={t("lp_f3_title")} desc={t("lp_f3_desc")} />
            <FeatureCard icon="CheckCircle2" title={t("lp_f4_title")} desc={t("lp_f4_desc")} />
          </div>
        </div>
      </section>

      {/* HADITH */}
      <section id="hadith" data-landing-section style={s.hadithSection}>
        <div style={s.hadithInner}>
          <p style={s.hadithText}>{t("lp_hadith_text")}</p>
          <cite style={s.hadithSource}>{t("lp_hadith_source")}</cite>
        </div>
      </section>

      {/* CTA */}
      <section id="cta" data-landing-section style={s.ctaSection}>
        <div style={s.inner}>
          <p style={s.ctaQuoteText}>{t("lp_cta_quote")}</p>

          <button onClick={handleCTA} style={s.ctaButton}>
            {t("lp_cta_btn")}
            <Icon name="ArrowRight" size={20} color="#fff" />
          </button>

          <p style={s.ctaNote}>{t("lp_cta_note")}</p>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={s.footer}>
        <p style={s.footerText}>© {new Date().getFullYear()} Khatmine</p>
        <p style={s.footerSub}>{t("subtitle")}</p>
        <div style={s.footerLinks}>
          <a href="https://tiktok.com/@khatmine.app" target="_blank" rel="noopener noreferrer" style={s.footerLink}>TikTok</a>
          <a href="https://instagram.com/khatmine.app" target="_blank" rel="noopener noreferrer" style={s.footerLink}>Instagram</a>
        </div>
      </footer>
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <div style={s.sectionLabel}>
      <span style={s.sectionLabelLine} />
      <span style={s.sectionLabelText}>{children}</span>
    </div>
  );
}

function FeatureCard({ icon, title, desc }) {
  return (
    <div style={s.featureCard}>
      <div style={s.featureIconWrap}>
        <Icon name={icon} size={20} color="var(--accent-primary)" />
      </div>
      <h4 style={s.featureCardTitle}>{title}</h4>
      <p style={s.featureCardDesc}>{desc}</p>
    </div>
  );
}

const s = {
  root: {
    minHeight: "100vh",
    background: "var(--bg-primary)",
    color: "var(--text-primary)",
    overflowX: "hidden",
  },

  // HEADER - centered logo + name, subtle but visible
  header: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    display: "flex",
    justifyContent: "center",
    padding: "14px 24px",
    backdropFilter: "blur(8px)",
    WebkitBackdropFilter: "blur(8px)",
  },
  headerInner: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  headerLogo: {
    opacity: 1, /* removed opacity drain so accent color pops vividly */
    color: "var(--accent-primary)",
  },
  headerDivider: {
    width: 1,
    height: 16,
    background: "var(--text-muted)",
    opacity: 0.3,
  },
  headerName: {
    fontSize: 16,
    fontWeight: 800,
    color: "var(--text-primary)", 
    letterSpacing: -0.2,
  },

  // HERO - massive bold text, full viewport
  heroSection: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "clamp(100px, 12vh, 160px) 24px 100px",
    position: "relative",
    // Gradient from top edge
    background: "linear-gradient(180deg, var(--accent-secondary) 0%, var(--accent-secondary) 15%, var(--bg-primary) 60%, var(--bg-secondary) 100%)",
  },
  heroInner: {
    maxWidth: 700,
    width: "100%",
    margin: "0 auto",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 12,
  },
  heroLead: {
    margin: 0,
    fontSize: "clamp(18px, 2.5vw, 24px)",
    color: "var(--text-secondary)",
    lineHeight: 1.5,
    fontWeight: 500,
  },
  heroQuoteLine: {
    margin: 0,
    fontSize: "clamp(40px, 8vw, 96px)",
    fontWeight: 900,
    color: "var(--text-primary)",
    lineHeight: 0.95,
    letterSpacing: -2,
  },
  heroStory: {
    margin: 0,
    marginTop: 16,
    whiteSpace: "pre-line",
    fontSize: "clamp(16px, 2vw, 22px)",
    color: "var(--text-secondary)",
    lineHeight: 1.7,
    maxWidth: 560,
    fontWeight: 400,
  },

  // Scroll pill - like reference site
  scrollPillWrapper: {
    position: "absolute",
    bottom: 32,
    left: 0,
    right: 0,
    display: "flex",
    justifyContent: "center",
    pointerEvents: "none",
  },
  scrollPill: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    padding: "12px 24px",
    borderRadius: 999,
    border: "1px solid var(--border-color)",
    background: "var(--bg-secondary)",
    color: "var(--text-secondary)",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "0 2px 12px rgba(0, 0, 0, 0.08)",
    animation: "scrollNudge 1.65s ease-in-out infinite",
    pointerEvents: "auto",
  },

  // Regular sections
  section: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "100px 24px 120px",
    background: "var(--bg-primary)",
  },
  sectionAlt: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "100px 24px 120px",
    background: "var(--bg-secondary)",
  },
  inner: {
    maxWidth: 680,
    width: "100%",
    margin: "0 auto",
  },
  sectionLabel: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
  },
  sectionLabelLine: {
    width: 32,
    height: 2,
    background: "var(--accent-primary)",
    borderRadius: 1,
    flexShrink: 0,
  },
  sectionLabelText: {
    fontSize: 11,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "2px",
    color: "var(--accent-primary)",
  },
  sectionTitle: {
    fontSize: "clamp(32px, 5vw, 64px)",
    fontWeight: 900,
    lineHeight: 1.05,
    marginBottom: 28,
    marginTop: 0,
    letterSpacing: -1.5,
  },
  bodyText: {
    fontSize: "clamp(16px, 2.2vw, 22px)",
    lineHeight: 1.7,
    color: "var(--text-secondary)",
    marginBottom: 16,
    marginTop: 0,
    whiteSpace: "pre-line",
  },
  highlightText: {
    fontSize: "clamp(18px, 2.5vw, 26px)",
    lineHeight: 1.6,
    color: "var(--accent-primary)",
    fontWeight: 700,
    whiteSpace: "pre-line",
    marginTop: 28,
    marginBottom: 0,
  },

  // Product section
  productTitle: {
    fontSize: "clamp(32px, 5vw, 64px)",
    fontWeight: 900,
    lineHeight: 1.1,
    marginBottom: 24,
    marginTop: 0,
    letterSpacing: -1.5,
    whiteSpace: "pre-line",
  },
  productSubtitle: {
    fontSize: "clamp(18px, 2.5vw, 26px)",
    lineHeight: 1.6,
    color: "var(--text-muted)",
    fontStyle: "italic",
    whiteSpace: "pre-line",
    marginBottom: 0,
    marginTop: 0,
  },

  // Features
  featureGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: 20,
    marginTop: 12,
  },
  featureCard: {
    background: "var(--bg-secondary)",
    border: "1px solid var(--border-color)",
    borderRadius: 20,
    padding: "28px 22px",
  },
  featureIconWrap: {
    width: 44,
    height: 44,
    borderRadius: "50%",
    border: "2px solid var(--accent-primary)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    background: "var(--bg-primary)",
  },
  featureCardTitle: {
    fontSize: 14,
    fontWeight: 800,
    marginTop: 0,
    marginBottom: 10,
    lineHeight: 1.3,
    letterSpacing: -0.2,
  },
  featureCardDesc: {
    fontSize: 14,
    color: "var(--text-secondary)",
    lineHeight: 1.6,
    margin: 0,
    whiteSpace: "pre-line",
  },

  // Hadith section
  hadithSection: {
    minHeight: "50vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "80px 24px",
    background: "var(--bg-secondary)",
  },
  hadithInner: {
    maxWidth: 600,
    textAlign: "center",
  },
  hadithText: {
    fontSize: "clamp(22px, 3.5vw, 36px)",
    lineHeight: 1.5,
    color: "var(--text-primary)",
    fontWeight: 700,
    fontStyle: "italic",
    whiteSpace: "pre-line",
    marginBottom: 18,
    marginTop: 0,
    letterSpacing: -0.5,
  },
  hadithSource: {
    fontSize: 15,
    color: "var(--text-muted)",
    fontWeight: 600,
    fontStyle: "normal",
  },

  // CTA section
  ctaSection: {
    textAlign: "center",
    padding: "100px 24px 80px",
    background: "linear-gradient(180deg, var(--bg-secondary) 0%, var(--accent-secondary) 30%, var(--bg-primary) 100%)",
  },
  ctaQuoteText: {
    fontSize: "clamp(20px, 3vw, 30px)",
    lineHeight: 1.6,
    color: "var(--text-secondary)",
    marginBottom: 40,
    marginTop: 0,
    whiteSpace: "pre-line",
    fontWeight: 500,
  },
  ctaButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: "18px 40px",
    background: "var(--accent-primary)",
    color: "#fff",
    fontSize: 17,
    fontWeight: 700,
    borderRadius: 14,
    border: "none",
    cursor: "pointer",
    fontFamily: "inherit",
    boxShadow: "0 4px 24px rgba(0, 86, 179, 0.3)",
  },
  ctaNote: {
    fontSize: 14,
    color: "var(--text-muted)",
    marginTop: 24,
    marginBottom: 0,
    whiteSpace: "pre-line",
  },

  // Footer - subtle
  footer: {
    padding: "20px 24px 48px",
    textAlign: "center",
    background: "var(--bg-primary)",
  },
  footerText: {
    fontSize: 12,
    color: "var(--text-muted)",
    fontWeight: 500,
    marginBottom: 4,
    marginTop: 0,
  },
  footerSub: {
    fontSize: 11,
    color: "var(--text-muted)",
    opacity: 0.6,
    marginBottom: 12,
    marginTop: 0,
  },
  footerLinks: {
    display: "flex",
    justifyContent: "center",
    gap: 18,
  },
  footerLink: {
    fontSize: 12,
    color: "var(--text-muted)",
    opacity: 0.7,
    textDecoration: "none",
    fontWeight: 600,
  },
};
