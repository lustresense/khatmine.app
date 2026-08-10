import React from "react";
import Icon from "./Icon";
import CopyrightFooter from "./CopyrightFooter";
import { useNavigate } from "react-router-dom";

export default function AboutPage({ t }) {
  const navigate = useNavigate();

  return (
    <div style={s.page}>
      <button onClick={() => navigate(-1)} style={s.backBtn}>
        <Icon name="ArrowLeft" size={20} />
      </button>

      {/* Hero header */}
      <header style={s.header}>
        <h1 style={s.title}>{t("about_title")}</h1>
        <p style={s.subtitle}>{t("about_subtitle")}</p>
      </header>

      {/* ─── Background ─── */}
      <section style={s.section}>
        <div style={s.sectionLabel}>
          <span style={s.sectionLabelLine} />
          <span style={s.sectionLabelText}>{t("about_bg_title")}</span>
        </div>

        <h3 style={s.heading3}>{t("about_bg_1_title")}</h3>
        <p style={s.text} dangerouslySetInnerHTML={{ __html: t("about_bg_1_p1") }} />
        <p style={s.text}>{t("about_bg_1_p2")}</p>
        <p style={s.text}>{t("about_bg_1_p3")}</p>
        <p style={s.highlight}>{t("about_bg_1_bold")}</p>

        <div style={s.spacer} />

        <h3 style={s.heading3}>{t("about_bg_2_title")}</h3>
        <blockquote style={s.quote}>
          <p style={s.quoteText}>{t("about_bg_2_quote")}</p>
          <cite style={s.quoteCite}>{t("about_bg_2_source")}</cite>
        </blockquote>
        <p style={s.text}>{t("about_bg_2_p1")}</p>
      </section>

      {/* ─── Features ─── */}
      <section style={s.section}>
        <div style={s.sectionLabel}>
          <span style={s.sectionLabelLine} />
          <span style={s.sectionLabelText}>{t("about_feat_title")}</span>
        </div>
        <p style={s.text}>{t("about_feat_desc")}</p>

        <div style={s.featureList}>
          <FeatureItem
            icon="BookOpen"
            title={t("about_feat_1_title")}
            desc={t("about_feat_1_desc")}
          />
          <FeatureItem
            icon="Target"
            title={t("about_feat_2_title")}
            desc={t("about_feat_2_desc")}
          />
          <FeatureItem
            icon="User"
            title={t("about_feat_3_title")}
            desc={t("about_feat_3_desc")}
          >
            <ul style={s.profileList}>
              {[
                { icon: "GraduationCap", name: t("about_f3_s1"), desc: t("about_f3_s1_desc") },
                { icon: "Briefcase", name: t("about_f3_s2"), desc: t("about_f3_s2_desc") },
                { icon: "Moon", name: t("about_f3_s3"), desc: t("about_f3_s3_desc") },
                { icon: "Scale", name: t("about_f3_s4"), desc: t("about_f3_s4_desc") },
                { icon: "Settings", name: t("about_f3_s5"), desc: t("about_f3_s5_desc") },
              ].map((item, i) => (
                <li key={i} style={s.profileItem}>
                  <span style={s.profileDash}>
                    <Icon name={item.icon} size={14} color="var(--accent-primary)" />
                  </span>
                  <span>
                    <b style={s.profileName}>{item.name}</b>
                    <span style={s.profileDesc}>{item.desc}</span>
                  </span>
                </li>
              ))}
            </ul>
          </FeatureItem>
          <FeatureItem
            icon="CheckSquare"
            title={t("about_feat_4_title")}
            desc={t("about_feat_4_desc")}
          />
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section style={s.section}>
        <div style={s.sectionLabel}>
          <span style={s.sectionLabelLine} />
          <span style={s.sectionLabelText}>{t("about_work_title")}</span>
        </div>
        <p style={s.text}>{t("about_work_desc")}</p>

        <div style={s.timeline}>
          <div style={s.timelineLine} />
          {[
            { title: t("about_w1_title"), desc: t("about_w1_desc") },
            { title: t("about_w2_title"), desc: t("about_w2_desc") },
            { title: t("about_w3_title"), desc: t("about_w3_desc") },
          ].map((step, i) => (
            <div key={i} style={s.timelineItem}>
              <div style={s.timelineDot}>{i + 1}</div>
              <div style={s.timelineContent}>
                <b style={s.timelineTitle}>{step.title}</b>
                <span style={s.timelineDesc}>{step.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Conclusion ─── */}
      <section style={s.conclusion}>
        <blockquote style={s.quote}>
          <p style={s.quoteText}>{t("about_conc_quote")}</p>
          <cite style={s.quoteCite}>{t("about_conc_source")}</cite>
        </blockquote>

        <p style={s.conclusionText}>{t("about_conc_p1")}</p>
        <p style={s.conclusionText}>{t("about_conc_p2")}</p>

        <div style={s.finalHighlight}>
          {t("about_conc_high")}
        </div>
      </section>

      {/* ─── Contact ─── */}
      <footer style={s.contactSection}>
        <h3 style={s.contactTitle}>{t("about_contact_title")}</h3>
        <p style={s.contactDesc}>{t("about_contact_desc")}</p>
        <div style={s.socialRow}>
          <a href="https://tiktok.com/@khatmine.app" target="_blank" rel="noopener noreferrer" style={s.socialBtn}>
            <Icon name="Video" size={18} /> TikTok
          </a>
          <a href="https://instagram.com/khatmine.app" target="_blank" rel="noopener noreferrer" style={s.socialBtn}>
            <Icon name="Instagram" size={18} /> Instagram
          </a>
        </div>
      </footer>
    </div>
  );
}

/* Feature item — clean typographic row with accent line */
function FeatureItem({ icon, title, desc, children }) {
  return (
    <div style={s.featureItem}>
      <div style={s.featureAccent}>
        <div style={s.featureIconWrap}>
          <Icon name={icon} size={18} color="var(--accent-primary)" />
        </div>
        <div style={s.featureVertLine} />
      </div>
      <div style={s.featureBody}>
        <h4 style={s.featureTitle}>{title}</h4>
        <p style={s.featureText}>{desc}</p>
        {children}
      </div>
    </div>
  );
}



/* ─── Styles ─── */
const s = {
  page: {
    padding: "0 0 40px",
    color: "var(--text-primary)",
  },
  backBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 40,
    height: 40,
    borderRadius: "50%",
    background: "var(--bg-tertiary)",
    border: "1px solid var(--border-color)",
    color: "var(--text-primary)",
    cursor: "pointer",
    marginBottom: 32,
    transition: "all 0.2s",
  },

  /* Hero */
  header: {
    marginBottom: 56,
  },
  title: {
    fontSize: 36,
    fontWeight: 800,
    letterSpacing: "-0.5px",
    marginBottom: 14,
    color: "var(--text-primary)",
    lineHeight: 1.15,
  },
  subtitle: {
    fontSize: 17,
    color: "var(--text-secondary)",
    maxWidth: 600,
    lineHeight: 1.7,
    margin: 0,
  },

  /* Section label with line */
  section: {
    marginBottom: 56,
  },
  sectionLabel: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    marginBottom: 28,
  },
  sectionLabelLine: {
    width: 32,
    height: 2,
    background: "var(--accent-primary)",
    borderRadius: 1,
    flexShrink: 0,
  },
  sectionLabelText: {
    fontSize: 13,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "2px",
    color: "var(--accent-primary)",
  },

  heading3: {
    fontSize: 20,
    fontWeight: 700,
    color: "var(--text-primary)",
    marginBottom: 16,
    marginTop: 0,
  },

  text: {
    fontSize: 15,
    lineHeight: 1.8,
    color: "var(--text-secondary)",
    marginBottom: 16,
    marginTop: 0,
  },

  highlight: {
    fontSize: 16,
    fontWeight: 600,
    color: "var(--text-primary)",
    marginTop: 8,
    marginBottom: 0,
    fontStyle: "italic",
  },

  spacer: {
    height: 40,
  },

  /* Quote — editorial left border, no background */
  quote: {
    borderLeft: "3px solid var(--accent-primary)",
    paddingLeft: 20,
    margin: "24px 0",
    fontStyle: "italic",
  },
  quoteText: {
    fontSize: 16,
    fontWeight: 500,
    color: "var(--text-primary)",
    marginBottom: 6,
    marginTop: 0,
    lineHeight: 1.7,
  },
  quoteCite: {
    fontSize: 13,
    color: "var(--text-muted)",
    fontWeight: 600,
    fontStyle: "normal",
  },

  /* Feature list — vertical accent line design */
  featureList: {
    display: "flex",
    flexDirection: "column",
    gap: 0,
    marginTop: 24,
  },
  featureItem: {
    display: "flex",
    gap: 20,
    minHeight: 80,
  },
  featureAccent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    flexShrink: 0,
    width: 36,
  },
  featureIconWrap: {
    width: 36,
    height: 36,
    borderRadius: "50%",
    border: "2px solid var(--accent-primary)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    background: "var(--bg-primary)",
  },
  featureVertLine: {
    width: 2,
    flex: 1,
    background: "var(--border-color)",
    borderRadius: 1,
    minHeight: 20,
  },
  featureBody: {
    paddingBottom: 32,
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: "var(--text-primary)",
    marginBottom: 6,
    marginTop: 6,
  },
  featureText: {
    fontSize: 14,
    color: "var(--text-secondary)",
    lineHeight: 1.7,
    marginBottom: 8,
    marginTop: 0,
  },

  /* Profile sub-list — elegant dash markers */
  profileList: {
    listStyleType: "none",
    padding: 0,
    margin: "8px 0 0 0",
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  profileItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
    fontSize: 14,
    lineHeight: 1.6,
    color: "var(--text-secondary)",
  },
  profileDash: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 22,
    height: 22,
    flexShrink: 0,
    marginTop: 1,
  },
  profileName: {
    color: "var(--text-primary)",
    fontWeight: 600,
  },
  profileDesc: {
    color: "var(--text-secondary)",
  },

  /* Timeline — vertical line + numbered dots */
  timeline: {
    position: "relative",
    paddingLeft: 48,
    marginTop: 24,
  },
  timelineLine: {
    position: "absolute",
    left: 17,
    top: 4,
    bottom: 4,
    width: 2,
    background: "var(--border-color)",
    borderRadius: 1,
  },
  timelineItem: {
    position: "relative",
    display: "flex",
    alignItems: "flex-start",
    marginBottom: 28,
  },
  timelineDot: {
    position: "absolute",
    left: -48,
    top: 0,
    width: 36,
    height: 36,
    borderRadius: "50%",
    background: "var(--accent-primary)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    fontSize: 14,
    zIndex: 1,
  },
  timelineContent: {
    paddingTop: 6,
  },
  timelineTitle: {
    fontSize: 16,
    color: "var(--text-primary)",
    fontWeight: 700,
  },
  timelineDesc: {
    fontSize: 14,
    color: "var(--text-secondary)",
    lineHeight: 1.6,
  },

  /* Conclusion */
  conclusion: {
    textAlign: "center",
    marginBottom: 56,
    paddingTop: 8,
  },
  conclusionText: {
    fontSize: 16,
    fontWeight: 500,
    color: "var(--text-primary)",
    marginBottom: 8,
    marginTop: 0,
  },
  finalHighlight: {
    background: "linear-gradient(135deg, var(--accent-primary), var(--accent-hover))",
    color: "#fff",
    padding: "24px 28px",
    borderRadius: 16,
    fontSize: 16,
    fontWeight: 600,
    marginTop: 28,
    lineHeight: 1.65,
  },

  /* Contact */
  contactSection: {
    borderTop: "1px solid var(--border-color)",
    paddingTop: 40,
    textAlign: "center",
  },
  contactTitle: {
    fontSize: 20,
    fontWeight: 700,
    color: "var(--text-primary)",
    marginBottom: 8,
    marginTop: 0,
  },
  contactDesc: {
    fontSize: 14,
    color: "var(--text-secondary)",
    marginBottom: 24,
    marginTop: 0,
  },
  socialRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    flexWrap: "wrap",
  },
  socialBtn: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "12px 24px",
    background: "transparent",
    border: "1px solid var(--border-color)",
    borderRadius: 12,
    color: "var(--text-primary)",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: 14,
    transition: "all 0.2s",
  },
};
