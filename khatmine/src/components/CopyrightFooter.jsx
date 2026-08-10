/* Shared copyright footer — subtle, minimal */
export default function CopyrightFooter() {
  const BIRTH_YEAR = 2026;
  const currentYear = new Date().getFullYear();
  const diff = currentYear - BIRTH_YEAR;
  const yearDisplay = diff > 5 ? `${BIRTH_YEAR}–${currentYear}` : `${currentYear}`;

  return (
    <footer style={s.footer}>
      <p style={s.copyright}>© {yearDisplay} Khatmine</p>
      <p style={s.tagline}>Plan Your Khatam, Anytime.</p>
      <div style={s.socialLinks}>
        <a href="https://tiktok.com/@khatmine.app" target="_blank" rel="noopener noreferrer" style={s.socialLink}>
          TikTok
        </a>
        <a href="https://instagram.com/khatmine.app" target="_blank" rel="noopener noreferrer" style={s.socialLink}>
          Instagram
        </a>
      </div>
    </footer>
  );
}

const s = {
  footer: {
    padding: "16px 24px 40px",
    textAlign: "center",
  },
  copyright: {
    fontSize: 11,
    color: "var(--text-muted)",
    fontWeight: 400,
    marginBottom: 3,
    marginTop: 0,
  },
  tagline: {
    fontSize: 10,
    color: "var(--text-muted)",
    opacity: 0.6,
    marginBottom: 10,
    marginTop: 0,
  },
  socialLinks: {
    display: "flex",
    justifyContent: "center",
    gap: 16,
  },
  socialLink: {
    fontSize: 11,
    color: "var(--text-muted)",
    opacity: 0.7,
    textDecoration: "none",
    fontWeight: 500,
  },
};
