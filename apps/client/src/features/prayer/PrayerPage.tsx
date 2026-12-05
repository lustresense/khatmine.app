import React, { useState, useEffect } from "react";
import { CircleDot, Moon, Compass } from "lucide-preact";
import { createPortal } from "preact/compat";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { ALL_CITIES, calculatePrayerTimes, type CityPreset } from "@khatmine/domain";
import { Icon } from "../../shared/components/ui/Icon";
import { useCompass } from "./hooks/useCompass";
import { PrayerTrackerCard } from "./PrayerTrackerCard";
import { FastingTrackerCard } from "./FastingTrackerCard";
import { DzikirCounterModal } from "./DzikirCounterModal";

const renderPortal = (children: React.ReactNode) => {
  if (typeof document !== "undefined" && document.body) {
    return createPortal(children, document.body);
  }
  return children;
};

export const PrayerPage: React.FC = () => {
  const { state, updateState, lang } = useKhatmine();
  const isEnglish = lang === "en";

  const [qiblaView, setQiblaView] = useState<"times" | "qibla">("times");
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showDzikirModal, setShowDzikirModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { heading: sensorHeading, displayHeading: heading, setManualHeading: setHeading, enableCompass, status } = useCompass({ initialManualHeading: 295 });
  const [notifyPrefs, setNotifyPrefs] = useState<Record<string, boolean>>({
    fajr: false,
    sunrise: false,
    duha: false,
    dhuhr: false,
    asr: false,
    maghrib: false,
    isha: false,
  });
  const [notifyLead, setNotifyLead] = useState<number>(0);
  const [clock, setClock] = useState(Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 10000);
    return () => window.clearInterval(timer);
  }, []);

  const selectedCityName = state.demoCity || (state as any).selectedCity || "Jakarta";
  const defaultCity =
    ALL_CITIES.find((c) => c.name.toLowerCase() === selectedCityName.toLowerCase()) ||
    ALL_CITIES[0];

  const now = new Date(clock);
  const prayerResult = calculatePrayerTimes(defaultCity, now);

  // Bearing Ka'bah dari koordinat kota
  const lat1 = (defaultCity.latitude * Math.PI) / 180;
  const lon1 = (defaultCity.longitude * Math.PI) / 180;
  const lat2 = (21.4225 * Math.PI) / 180; // Mekkah
  const lon2 = (39.8262 * Math.PI) / 180;
  const dLon = lon2 - lon1;
  const y = Math.sin(dLon);
  const x = Math.cos(lat1) * Math.tan(lat2) - Math.sin(lat1) * Math.cos(dLon);
  const qiblaBearing = Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360);

  const times = prayerResult.times;
  const prayerTimeline = [
    { id: "fajr", name: isEnglish ? "Fajr" : "Subuh", time: times.fajr, icon: "sun" as const },
    { id: "sunrise", name: isEnglish ? "Sunrise" : "Terbit", sub: isEnglish ? "Sunrise" : "Terbit matahari", time: times.sunrise, icon: "sun" as const },
    { id: "duha", name: "Dhuha", sub: isEnglish ? "Voluntary prayer" : "Salat sunah", time: times.dhuha || "", icon: "sun" as const },
    { id: "dhuhr", name: isEnglish ? "Dhuhr" : "Zuhur", time: times.dhuhr, icon: "clock" as const },
    { id: "asr", name: isEnglish ? "Asr" : "Asar", time: times.asr, icon: "clock" as const },
    { id: "maghrib", name: isEnglish ? "Maghrib" : "Magrib", time: times.maghrib, icon: "moon" as const },
    { id: "isha", name: isEnglish ? "Isha" : "Isya", time: times.isha, icon: "moon" as const },
  ];

  // Compare absolute instants, independent of device timezone.
  const nextName = prayerResult.nextPrayer.name;
  const id = nextName.startsWith('Subuh') ? 'fajr' : nextName === 'Dzuhur' ? 'dhuhr' : nextName === 'Ashar' ? 'asr' : nextName === 'Maghrib' ? 'maghrib' : 'isha';
  const nextPrayer = prayerTimeline.find(p => p.id === id)!;
  const nextPrayerLabel = nextPrayer.name + (nextName.includes("(Besok)")
    ? isEnglish ? " (Tomorrow)" : " (Besok)"
    : "");
  const nextInstant = Date.parse(prayerResult.nextPrayer.iso || prayerResult.rawDates[id as keyof typeof prayerResult.rawDates]);
  const diffMins = Number.isFinite(nextInstant) ? Math.max(0, Math.ceil((nextInstant - clock) / 60000)) : 0;
  const remHours = Math.floor(diffMins / 60), remMinutes = diffMins % 60;

  const notifyCount = Object.values(notifyPrefs).filter(Boolean).length;

  const handleToggleBell = (id: string) => {
    setNotifyPrefs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleAllBells = () => {
    const nextVal = notifyCount === 0;
    const nextPrefs: Record<string, boolean> = {};
    prayerTimeline.forEach((pr) => {
      nextPrefs[pr.id] = nextVal;
    });
    setNotifyPrefs(nextPrefs);
  };

  const handleSelectCity = (c: CityPreset) => {
    updateState({ demoCity: c.name, selectedCity: c.name } as any);
    setShowLocationModal(false);
  };

  const handleGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        let nearest = defaultCity;
        let minDist = 999999;
        ALL_CITIES.forEach((c) => {
          const d = Math.hypot(c.latitude - pos.coords.latitude, c.longitude - pos.coords.longitude);
          if (d < minDist) {
            minDist = d;
            nearest = c;
          }
        });
        handleSelectCity(nearest);
      },
      () => {},
      { timeout: 8000 }
    );
  };

  const filteredCities = ALL_CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.province.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const fullDateStr = new Intl.DateTimeFormat(isEnglish ? "en-US" : "id-ID", {
    timeZone: defaultCity.timezone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);

  const hijriStr = new Intl.DateTimeFormat(isEnglish ? "en-US-u-ca-islamic-umalqura" : "id-ID-u-ca-islamic-umalqura", {
    timeZone: defaultCity.timezone,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);

  return (
    <section className="page prayer-top">
      {/* 1. Header with inline location button (only shown in times view, Item 6) */}
      <div className="between prayer-top-row">
        <h1>
          {qiblaView === "times" ? (
            <>
              {isEnglish ? "Prayer times" : "Jadwal salat"}{" "}
              <button
                className="location-inline"
                type="button"
                onClick={() => {
                  setShowLocationModal(true);
                  setSearchQuery("");
                }}
                aria-label={isEnglish ? "Change prayer location" : "Ubah lokasi salat"}
              >
                {defaultCity.name} <Icon name="chev-down" size={18} />
              </button>
            </>
          ) : (
            isEnglish ? "Qibla direction" : "Arah kiblat"
          )}
        </h1>
        <button
          className="icon-btn"
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("khatmine:openSidebar"))}
          aria-label={isEnglish ? "Open menu" : "Buka menu"}
        >
          <Icon name="menu" size={19} />
        </button>
      </div>

      {/* 2. Toggle Tab Times vs Qibla (Item 6: pill geometry) */}
      <div className="prayer-toggle" role="group">
        <button
          type="button"
          data-prayer-tab="times"
          aria-pressed={qiblaView === "times"}
          onClick={() => setQiblaView("times")}
        >
          <Icon name="clock" size={17} />{" "}
          {isEnglish ? "Prayer times" : "Jadwal salat"}
        </button>
        <button
          type="button"
          data-prayer-tab="qibla"
          aria-pressed={qiblaView === "qibla"}
          onClick={() => setQiblaView("qibla")}
        >
          <Icon name="compass" size={17} />{" "}
          {isEnglish ? "Qibla" : "Arah kiblat"}
        </button>
      </div>

      {/* 3. View Times */}
      {qiblaView === "times" ? (
        <>
          <div className="prayer-countdown">
            <div>
              <small>
                {isEnglish ? "Next prayer" : "Salat berikutnya"} &middot;{" "}
                {defaultCity.name}
              </small>
              <h2>{nextPrayerLabel}</h2>
              <p>
                {isEnglish ? "In" : "Kurang"}{" "}
                <b>
                  {remHours} {isEnglish ? "hours" : "jam"} {remMinutes}{" "}
                  {isEnglish ? "min" : "menit"}
                </b>{" "}
                {isEnglish ? "remaining" : "lagi"}
              </p>
            </div>
            <div className="countdown-clock">
              <Icon name="clock" size={32} />
            </div>
          </div>

          <div className="prayer-date-trigger">
            <Icon name="cal" size={17} />
            <span>
              {fullDateStr}
              <small>
                {hijriStr} &middot;{" "}
                {isEnglish ? "Calculated Hijri" : "Hijriah kalkulatif"}
              </small>
            </span>
          </div>

          {/* Item 12: Prayer Tracker Ceklis 5 Waktu */}
          <PrayerTrackerCard isEnglish={isEnglish} />

          {/* Item 12: Fasting Tracker Puasa Hari Ini */}
          <FastingTrackerCard isEnglish={isEnglish} />

          {/* Item 13: Tombol Buka Dzikir Ba'da Salat */}
          <div style={{ margin: "14px 0" }}>
            <button
              type="button"
              className="btn"
              onClick={() => setShowDzikirModal(true)}
              style={{
                width: "100%",
                minHeight: "44px",
                borderRadius: "999px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                background: "var(--accent-soft)",
                color: "var(--accent-text)",
                border: "1px solid var(--border)",
                fontWeight: 700,
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              <span><CircleDot aria-hidden="true" size={17} style={{verticalAlign:"middle",marginRight:7}} /> {isEnglish ? "Post-Prayer Dhikr & Tasbih Counter" : "Dzikir Ba'da Salat & Counter Tasbih"}</span>
            </button>
          </div>

          <div className="prayer-ledger">
            {prayerTimeline.map((pr) => {
              const isNext = pr.id === nextPrayer.id;
              const isBellOn = Boolean(notifyPrefs[pr.id]);
              return (
                <div key={pr.id} className={`prayer-row ${isNext ? "next" : ""}`}>
                  <div className="pr-icon">
                    <Icon name={pr.icon} size={20} />
                  </div>
                  <div className="pr-name">
                    <b>{pr.name}</b>
                    {pr.sub && <small>{pr.sub}</small>}
                  </div>
                  <span className="pr-time">{pr.time}</span>
                  <button
                    className="pr-bell"
                    type="button"
                    aria-pressed={isBellOn}
                    onClick={() => handleToggleBell(pr.id)}
                    aria-label={`${isEnglish ? "Local reminder" : "Pengingat lokal"} ${pr.name}`}
                  >
                    <Icon name={isBellOn ? "bell" : "belloff"} size={18} />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Item 13: Smart Sunnah Reminders Banner */}
          <div
            style={{
              marginTop: "16px",
              padding: "14px 16px",
              background: "var(--glass-2)",
              borderRadius: "16px",
              border: "1px solid var(--border)",
              display: "grid",
              gap: "8px",
              fontSize: "12px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, color: "var(--text)" }}>
              <Moon aria-hidden="true" size={17} />
              <span>{isEnglish ? "Sunnah Times & Night Prayer" : "Waktu Sunnah & Qiyamul Lail"}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", color: "var(--text-2)" }}>
              <span>{isEnglish ? "Last third of the night (Qiyam)" : "Sepertiga malam terakhir"}</span>
              <b style={{ color: "var(--accent-text)" }}>~02:00 &ndash; {times.fajr}</b>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", color: "var(--text-2)" }}>
              <span>{isEnglish ? "Duha voluntary prayer" : "Waktu Shalat Dhuha"}</span>
              <b style={{ color: "var(--accent-text)" }}>{times.dhuha || "06:15"} &ndash; ~11:30</b>
            </div>
          </div>

          <div className="prayer-control">
            <div>
              <b>{isEnglish ? "Local reminders" : "Pengingat lokal"}</b>
              <p>
                {notifyCount}/7 {isEnglish ? "enabled (in-app only; simulation only; no alerts)" : "aktif (hanya di aplikasi; simulasi saja; tanpa notifikasi)"}
              </p>
            </div>
            <button
              className="btn sm"
              type="button"
              onClick={handleToggleAllBells}
            >
              <Icon name="bell" size={15} />{" "}
              {notifyCount > 0
                ? isEnglish
                  ? "Disable all"
                  : "Matikan semua"
                : isEnglish
                ? "Enable all"
                : "Aktifkan semua"}
            </button>
          </div>

          <div className="prayer-control">
            <div>
              <b>
                {isEnglish
                  ? "Remind before time"
                  : "Pengingat sebelum waktu"}
              </b>
            </div>
            <select
              id="notifyLead"
              aria-label="Reminder simulation lead time"
              className="input"
              value={notifyLead}
              onChange={(e) => setNotifyLead(Number(e.currentTarget.value))}
            >
              <option value={0}>{isEnglish ? "0 min" : "0 mnt"}</option>
              <option value={5}>{isEnglish ? "5 min" : "5 mnt"}</option>
              <option value={10}>{isEnglish ? "10 min" : "10 mnt"}</option>
              <option value={15}>{isEnglish ? "15 min" : "15 mnt"}</option>
            </select>
          </div>

          <p className="prayer-footnote">
            {isEnglish
              ? "Accurate calculation using Indonesian Ministry of Religious Affairs (Kemenag RI) standards (+2m buffer)."
              : "Hisab akurat offline standar Kementerian Agama RI (+2m ikhtiyat)."}
          </p>

          {/* Dzikir Modal */}
          {showDzikirModal && <DzikirCounterModal isEnglish={isEnglish} onClose={() => setShowDzikirModal(false)} />}
        </>
      ) : (
        /* 4. View Qibla */
        <div className="card mt16">
          <div className="between">
            <h2>{isEnglish ? "Bearing from north" : "Arah dari utara"}</h2>
            <span className="pill">{qiblaBearing}&deg;</span>
          </div>

          <div
            className="qibla-disc"
            style={{
              "--qibla-rotation": `${(qiblaBearing - heading).toFixed(1)}deg`,
            } as React.CSSProperties}
          >
            <span className="qibla-tick-label qibla-tick-0">N 0&deg;</span>
            <span className="qibla-tick-label qibla-tick-45">45&deg;</span>
            <span className="qibla-tick-label qibla-tick-90">E 90&deg;</span>
            <span className="qibla-tick-label qibla-tick-135">135&deg;</span>
            <span className="qibla-tick-label qibla-tick-180">S 180&deg;</span>
            <span className="qibla-tick-label qibla-tick-225">225&deg;</span>
            <span className="qibla-tick-label qibla-tick-270">W 270&deg;</span>
            <span className="qibla-tick-label qibla-tick-315">315&deg;</span>

            <div
              className="qibla-bearing-marker"
              style={{ transform: `rotate(${(qiblaBearing - heading).toFixed(1)}deg)` }}
            >
              <span
                className="qibla-bearing-pin"
                style={{ transform: `translateX(-50%) rotate(-${(qiblaBearing - heading).toFixed(1)}deg)` }}
              >
                <Compass aria-hidden="true" size={16} style={{verticalAlign:"middle",marginRight:4}} /> {qiblaBearing}&deg;
              </span>
            </div>

            <div className="qibla-direction">
              <svg width="176" height="176" viewBox="0 0 112 112" aria-hidden="true">
                <path d="M56 3 79 74 56 63 33 74Z" fill="currentColor" />
                <path
                  d="M56 63V106"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  opacity=".55"
                />
              </svg>
            </div>

            <div className="qibla-center">
              <strong style={{ fontSize: "17px", fontWeight: 700, color: "var(--text)" }}>
                {Math.round(heading)}&deg;
              </strong>
              <span style={{ fontSize: "10px", color: "var(--accent-text)", fontWeight: 600 }}>
                {isEnglish ? "Heading" : "Arah"}
              </span>
            </div>
          </div>

          <p className="muted mt16" role="status" aria-live="polite" style={{ textAlign: "center" }}>
            {status === "denied"
              ? isEnglish ? "Compass permission denied." : "Izin kompas ditolak."
              : status === "unavailable"
              ? isEnglish ? "Orientation sensor unavailable." : "Sensor orientasi tidak tersedia."
              : status === "granted"
              ? sensorHeading === null
                ? isEnglish ? "Waiting for absolute compass heading..." : "Menunggu arah kompas..."
                : isEnglish ? "Compass active." : "Kompas aktif."
              : isEnglish ? "Simulation mode (manual compass)." : "Mode simulasi (kompas manual)."}
          </p>

          {/* Item 6: Explicit Sensor Gate Button for iOS/Safari */}
          {status !== "granted" && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", marginTop: "16px" }}>
              <button
                type="button"
                className="btn dark"
                onClick={enableCompass}
                style={{
                  borderRadius: "999px",
                  padding: "12px 24px",
                  fontSize: "13px",
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  cursor: "pointer",
                }}
              >
                <Icon name="compass" size={18} />
                <span>{isEnglish ? "Activate Compass & Sensor" : "Aktifkan Kompas & Sensor"}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Location Modal */}
      {showLocationModal && renderPortal(
        <div className="backdrop" onClick={() => setShowLocationModal(false)}>
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={isEnglish ? "Choose location" : "Pilih lokasi"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sheet-head">
              <h2>{isEnglish ? "Choose location" : "Pilih lokasi"}</h2>
              <button
                className="icon-btn"
                type="button"
                onClick={() => setShowLocationModal(false)}
                aria-label={isEnglish ? "Close" : "Tutup"}
              >
                <Icon name="x" size={18} />
              </button>
            </div>

            <div className="flex wrap" style={{ marginBottom: 12 }}>
              <button
                className="btn dark"
                type="button"
                onClick={() => {
                  handleGps();
                  setShowLocationModal(false);
                }}
              >
                <Icon name="gps" size={15} /> GPS
              </button>
              <span className="muted">
                {isEnglish ? "or search manually" : "atau cari manual"}
              </span>
            </div>

            <label className="field" htmlFor="locationQuery">
              {isEnglish ? "City, region, or province" : "Kota, kabupaten, atau provinsi"}
              <input
                id="locationQuery"
                className="input"
                type="search"
                autoComplete="off"
                placeholder={isEnglish ? "Example: Surabaya, Bandung..." : "Contoh: Surabaya, Bandung..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.currentTarget.value)}
              />
            </label>

            <div className="search-results">
              {filteredCities.slice(0, 20).map((c) => (
                <button
                  key={`${c.name}-${c.province}`}
                  className="result-item"
                  type="button"
                  onClick={() => handleSelectCity(c)}
                >
                  <span>
                    <b>{c.name}</b>
                    <small>{c.province}</small>
                  </span>
                  <Icon name="pin" size={15} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default PrayerPage;