import React, { useState, useEffect } from "react";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { ALL_CITIES, calculatePrayerTimes, type CityPreset } from "@khatmine/domain";
import { Icon } from "../../shared/components/ui/Icon";

export const PrayerPage: React.FC = () => {
  const { state, updateState, lang } = useKhatmine();
  const isEnglish = lang === "en";

  const [qiblaView, setQiblaView] = useState<"times" | "qibla">("times");
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [heading, setHeading] = useState<number>(295);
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

  const selectedCityName = state.demoCity || (state as any).selectedCity || "Jakarta";
  const defaultCity =
    ALL_CITIES.find((c) => c.name.toLowerCase() === selectedCityName.toLowerCase()) ||
    ALL_CITIES[0];

  const now = new Date();
  const prayerResult = calculatePrayerTimes(defaultCity);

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
    { id: "duha", name: "Dhuha", sub: isEnglish ? "Voluntary prayer" : "Salat sunah", time: times.dhuha, icon: "sun" as const },
    { id: "dhuhr", name: isEnglish ? "Dhuhr" : "Zuhur", time: times.dhuhr, icon: "clock" as const },
    { id: "asr", name: isEnglish ? "Asr" : "Asar", time: times.asr, icon: "clock" as const },
    { id: "maghrib", name: "Magrib", time: times.maghrib, icon: "moon" as const },
    { id: "isha", name: isEnglish ? "Isha" : "Isya", time: times.isha, icon: "moon" as const },
  ];

  // Find next prayer & countdown
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const parseMins = (tStr: string) => {
    const [h, m] = tStr.split(":").map(Number);
    return h * 60 + m;
  };
  let nextPrayer = prayerTimeline.find((pr) => parseMins(pr.time) > nowMins) || prayerTimeline[0];
  let diffMins = parseMins(nextPrayer.time) - nowMins;
  if (diffMins < 0) diffMins += 24 * 60;
  const remHours = Math.floor(diffMins / 60);
  const remMinutes = diffMins % 60;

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
        // Nearest city calculation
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
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);

  const hijriStr = new Intl.DateTimeFormat("id-ID-u-ca-islamic-umalqura", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);

  return (
    <section className="page prayer-top">
      {/* 1. Header with inline location button */}
      <div className="between prayer-top-row">
        <h1>
          {qiblaView === "times"
            ? isEnglish
              ? "Prayer times"
              : "Jadwal salat"
            : isEnglish
            ? "Qibla direction"
            : "Arah kiblat"}{" "}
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

      {/* 2. Toggle Tab Times vs Qibla */}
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
              <h2>{nextPrayer.name}</h2>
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
                    aria-label={`${isEnglish ? "Reminder" : "Pengingat"} ${pr.name}`}
                  >
                    <Icon name={isBellOn ? "bell" : "belloff"} size={18} />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="prayer-control">
            <div>
              <b>{isEnglish ? "Reminders" : "Pengingat"}</b>
              <p>
                {notifyCount}/7 {isEnglish ? "enabled" : "aktif"}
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
              className="input"
              value={notifyLead}
              onChange={(e) => setNotifyLead(Number(e.target.value))}
            >
              <option value={0}>0 menit</option>
              <option value={5}>5 menit</option>
              <option value={10}>10 menit</option>
              <option value={15}>15 menit</option>
            </select>
          </div>

          <p className="prayer-footnote">
            {isEnglish
              ? "Accurate calculation using Indonesian Ministry of Religious Affairs (Kemenag RI) standards (+2m buffer)."
              : "Hisab akurat offline standar Kementerian Agama RI (+2m ikhtiyat)."}
          </p>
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
            <span className="qibla-n">N</span>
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
              <span>{isEnglish ? "Qibla" : "Kiblat"}</span>
            </div>
          </div>

          <p className="muted" style={{ textAlign: "center" }}>
            {isEnglish
              ? "The bearing uses your coordinates. Enable device sensor or try the orientation slider."
              : "Sudut kiblat dihitung dari koordinat lintang/bujur kota. Putar slider orientasi untuk simulasi."}
          </p>

          <div className="flex wrap mt16" style={{ justifyContent: "center" }}>
            <button
              className="btn dark"
              type="button"
              onClick={() => {
                if (window.DeviceOrientationEvent) {
                  window.addEventListener("deviceorientation", (e) => {
                    if (e.alpha !== null) setHeading(e.alpha);
                  });
                }
              }}
            >
              <Icon name="compass" size={16} />{" "}
              {isEnglish ? "Enable compass" : "Aktifkan kompas"}
            </button>
            <button
              className="btn"
              type="button"
              onClick={() => {
                setShowLocationModal(true);
                setSearchQuery("");
              }}
            >
              <Icon name="pin" size={16} />{" "}
              {isEnglish ? "Change location" : "Ubah lokasi"}
            </button>
          </div>

          <label className="field mt16" htmlFor="headingDemo">
            {isEnglish ? "Demo orientation" : "Rotasi simulasi"}{" "}
            <span id="headingRead">{Math.round(heading)}&deg;</span>
            <input
              id="headingDemo"
              className="range"
              type="range"
              min="0"
              max="359"
              step="1"
              value={Math.round(heading)}
              onChange={(e) => setHeading(Number(e.target.value))}
            />
          </label>
        </div>
      )}

      {/* Location Modal */}
      {showLocationModal && (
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
                onChange={(e) => setSearchQuery(e.target.value)}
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
