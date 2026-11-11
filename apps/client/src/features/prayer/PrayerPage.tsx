import React, { useState, useEffect } from "react";
import { createPortal } from "preact/compat";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { ALL_CITIES, calculatePrayerTimes, type CityPreset } from "@khatmine/domain";
import { Icon } from "../../shared/components/ui/Icon";
import { useCompass } from "./hooks/useCompass";
import { PrayerTrackerCard } from "./PrayerTrackerCard";
import { FastingTrackerCard } from "./FastingTrackerCard";
import { DzikirCounterModal } from "./DzikirCounterModal";
import "./prayer.css";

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
  const { heading: sensorHeading, displayHeading: heading, enableCompass, status } = useCompass({ initialManualHeading: 295 });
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
  const times = prayerResult.times;
  const qiblaBearing = prayerResult.qibla;

  // Next prayer computation
  const scheduleTimes = [
    { name: isEnglish ? "Fajr" : "Subuh", time: times.fajr },
    { name: isEnglish ? "Sunrise" : "Terbit", time: times.sunrise },
    { name: isEnglish ? "Dhuha" : "Duha", time: times.dhuha },
    { name: isEnglish ? "Dhuhr" : "Dzuhur", time: times.dhuhr },
    { name: isEnglish ? "Asr" : "Ashar", time: times.asr },
    { name: isEnglish ? "Maghrib" : "Maghrib", time: times.maghrib },
    { name: isEnglish ? "Isha" : "Isya", time: times.isha },
  ];

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  let nextPrayer = scheduleTimes.find((p) => {
    const [h, m] = p.time.split(":").map(Number);
    return h * 60 + m > currentMinutes;
  });

  if (!nextPrayer) {
    nextPrayer = scheduleTimes[0];
  }

  const [nh, nm] = nextPrayer.time.split(":").map(Number);
  let diffMinutes = nh * 60 + nm - currentMinutes;
  if (diffMinutes < 0) diffMinutes += 24 * 60;
  const diffHours = Math.floor(diffMinutes / 60);
  const diffMins = diffMinutes % 60;

  const nextPrayerLabel = `${nextPrayer.name} &middot; ${nextPrayer.time}`;
  const countdownText =
    diffHours > 0
      ? `${diffHours} ${isEnglish ? "hrs" : "jam"} ${diffMins} ${isEnglish ? "mins" : "menit"}`
      : `${diffMins} ${isEnglish ? "mins" : "menit"}`;

  const filteredCities = ALL_CITIES.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.province.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectCity = (c: CityPreset) => {
    updateState({ demoCity: c.name } as any);
    setShowLocationModal(false);
  };

  const handleGps = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          let closest = ALL_CITIES[0];
          let minDist = Infinity;
          for (const c of ALL_CITIES) {
            const d = Math.hypot(c.lat - pos.coords.latitude, c.lng - pos.coords.longitude);
            if (d < minDist) {
              minDist = d;
              closest = c;
            }
          }
          handleSelectCity(closest);
        },
        () => {}
      );
    }
  };

  return (
    <section className="prayer-page page" aria-label={isEnglish ? "Prayer and Qibla" : "Salat dan Kiblat"}>
      {/* 1. Header: Saat Arah kiblat, HANYA judul tanpa tombol lokasi */}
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

      {/* 2. Pill Segmented Toggle (Item 6) */}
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
              <h2 dangerouslySetInnerHTML={{ __html: nextPrayerLabel }} />
              <p>
                {isEnglish ? "In" : "Kurang"} <b>{countdownText}</b>
              </p>
            </div>
            <div className="countdown-icon">
              <Icon name="clock" size={32} />
            </div>
          </div>

          {/* Item 12: Prayer Checklist 5 Waktu */}
          <PrayerTrackerCard isEnglish={isEnglish} />

          {/* Item 12: Fasting Tracker */}
          <FastingTrackerCard isEnglish={isEnglish} />

          {/* Item 13: Tombol Dzikir Ba'da Salat */}
          <button
            type="button"
            className="btn full"
            onClick={() => setShowDzikirModal(true)}
            style={{
              borderRadius: "999px",
              padding: "12px 20px",
              marginBottom: "16px",
              background: "var(--glass-2)",
              border: "1px solid var(--border)",
              color: "var(--text)",
              fontWeight: 700,
              fontSize: "13px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              📿 {isEnglish ? "Post-Prayer Dhikr & Tasbih" : "Dzikir Ba\u2019da Salat & Tasbih"}
            </span>
            <Icon name="arrow-right" size={16} />
          </button>

          {/* Times Grid */}
          <div className="prayer-times-grid">
            {scheduleTimes.map((item) => (
              <div key={item.name} className="prayer-time-row">
                <span className="prayer-name">{item.name}</span>
                <span className="prayer-val">{item.time}</span>
              </div>
            ))}
          </div>

          {/* Smart Sunnah Reminders */}
          <div
            className="card mt16"
            style={{
              background: "var(--bg-panel)",
              borderRadius: "16px",
              padding: "14px 18px",
              border: "1px solid var(--border)",
            }}
          >
            <h4 style={{ margin: "0 0 6px 0", fontSize: "13px", fontWeight: 700, color: "var(--text)" }}>
              ✨ {isEnglish ? "Sunnah Times" : "Waktu Ibadah Sunnah"}
            </h4>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "var(--text-2)", padding: "4px 0" }}>
              <span>{isEnglish ? "Duha Time:" : "Waktu Duha:"}</span>
              <b>{times.dhuha} &ndash; 11:30</b>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "var(--text-2)", padding: "4px 0" }}>
              <span>{isEnglish ? "Qiyamul Lail (Last 1/3 Night):" : "Sepertiga Malam Terakhir:"}</span>
              <b>02:00 &ndash; {times.fajr}</b>
            </div>
          </div>
        </>
      ) : (
        /* 4. View Qibla (Item 6) */
        <div className="qibla-container">
          <div className="qibla-compass">
            {/* Compass Ring with Ka'bah Pin */}
            <div
              className="qibla-dial"
              style={{ transform: `rotate(-${heading.toFixed(1)}deg)` }}
            >
              <div className="qibla-cardinal n">N</div>
              <div className="qibla-cardinal e">E</div>
              <div className="qibla-cardinal s">S</div>
              <div className="qibla-cardinal w">W</div>
              <span
                className="qibla-bearing-pin"
                style={{ transform: `translateX(-50%) rotate(${(qiblaBearing - heading).toFixed(1)}deg)` }}
              >
                🕋 {qiblaBearing}&deg;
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
              ? isEnglish ? "Orientation sensor unavailable. Showing GPS bearing." : "Sensor orientasi tidak tersedia. Menampilkan azimuth GPS."
              : status === "granted"
              ? sensorHeading === null
                ? isEnglish ? "Waiting for compass sensor..." : "Menunggu pembacaan sensor..."
                : isEnglish ? "Live 2D gyro compass active." : "Kompas 2D gyro aktif."
              : isEnglish ? "Ready to activate." : "Siap diaktifkan."}
          </p>

          {/* Sensor Gate Button (Item 6) */}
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
                }}
              >
                <Icon name="compass" size={18} />
                <span>{isEnglish ? "Activate Compass & Orientation" : "Aktifkan Kompas & Sensor"}</span>
              </button>
              <small style={{ color: "var(--text-3)", fontSize: "11px" }}>
                {isEnglish ? "Required on iOS Safari to access device gyro" : "Diperlukan di iOS Safari untuk mengakses gyro perangkat"}
              </small>
            </div>
          )}
        </div>
      )}

      {/* Dzikir Modal (Item 13) */}
      {showDzikirModal && (
        <DzikirCounterModal
          isEnglish={isEnglish}
          onClose={() => setShowDzikirModal(false)}
        />
      )}

      {/* Location Modal */}
      {showLocationModal && renderPortal(
        <div className="backdrop" onClick={() => setShowLocationModal(false)}>
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={isEnglish ? "Change city" : "Ubah kota"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sheet-head">
              <h2>{isEnglish ? "Prayer city" : "Kota salat"}</h2>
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
                style={{ borderRadius: "999px" }}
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
                style={{ borderRadius: "12px" }}
              />
            </label>

            <div className="search-results" style={{ maxHeight: "300px", overflowY: "auto" }}>
              {filteredCities.slice(0, 25).map((c) => (
                <button
                  key={`${c.name}-${c.province}`}
                  className="result-item"
                  type="button"
                  onClick={() => handleSelectCity(c)}
                  style={{ borderRadius: "12px" }}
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