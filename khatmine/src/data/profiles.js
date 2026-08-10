// ─── SCHEDULE PROFILES ───────────────────────────────────────────────────────
export const PROFILES = [
  {
    id: "santri",
    label: "Santri / Mahasiswa",
    desc: "Siang kuliah, malam all-in",
    icon: "GraduationCap",
    color: "var(--color-session-subuh)",
    slots: [
      { name: "Subuh",   pct: 0.12, icon: "Moon" },
      { name: "Dhuha",   pct: 0.10, icon: "Sunrise" },
      { name: "Dhuhr",   pct: 0.08, icon: "Sun" },
      { name: "Ashar",   pct: 0.10, icon: "CloudSun" },
      { name: "Maghrib", pct: 0.25, icon: "Sunset" },
      { name: "Isya",    pct: 0.35, icon: "MoonStar" },
    ]
  },
  {
    id: "pekerja",
    label: "Pekerja / Profesional",
    desc: "Pagi semangat, siang fleksibel",
    icon: "Briefcase",
    color: "var(--success-color)",
    slots: [
      { name: "Subuh",   pct: 0.30, icon: "Moon" },
      { name: "Dhuha",   pct: 0.12, icon: "Sunrise" },
      { name: "Dhuhr",   pct: 0.10, icon: "Sun" },
      { name: "Ashar",   pct: 0.08, icon: "CloudSun" },
      { name: "Maghrib", pct: 0.20, icon: "Sunset" },
      { name: "Isya",    pct: 0.20, icon: "MoonStar" },
    ]
  },
  {
    id: "nightowl",
    label: "Night Reader",
    desc: "Semuanya di malam hari",
    icon: "Moon",
    color: "var(--color-session-isya)",
    slots: [
      { name: "Subuh",    pct: 0.08, icon: "Moon" },
      { name: "Dhuhr",    pct: 0.07, icon: "Sun" },
      { name: "Ashar",    pct: 0.05, icon: "CloudSun" },
      { name: "Maghrib",  pct: 0.30, icon: "Sunset" },
      { name: "Isya",     pct: 0.30, icon: "MoonStar" },
      { name: "Tahajjud", pct: 0.20, icon: "Sparkles" },
    ]
  },
  {
    id: "merata",
    label: "Merata Semua Waktu",
    desc: "Konsisten tiap sholat",
    icon: "Scale",
    color: "var(--accent-primary)",
    slots: [
      { name: "Subuh",   pct: 0.20, icon: "Moon" },
      { name: "Dhuhr",   pct: 0.20, icon: "Sun" },
      { name: "Ashar",   pct: 0.20, icon: "CloudSun" },
      { name: "Maghrib", pct: 0.20, icon: "Sunset" },
      { name: "Isya",    pct: 0.20, icon: "MoonStar" },
    ]
  },
  {
    id: "custom",
    label: "Custom",
    desc: "Atur sendiri distribusimu",
    icon: "SlidersHorizontal",
    color: "var(--accent-primary)",
    slots: [
      { name: "Subuh",   pct: 0.20, icon: "Moon" },
      { name: "Dhuhr",   pct: 0.20, icon: "Sun" },
      { name: "Ashar",   pct: 0.20, icon: "CloudSun" },
      { name: "Maghrib", pct: 0.20, icon: "Sunset" },
      { name: "Isya",    pct: 0.20, icon: "MoonStar" },
    ]
  },
];
