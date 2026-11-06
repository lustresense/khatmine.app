import React, { useState } from "react";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { ALL_CITIES, calculatePrayerTimes, type CityPreset } from "@khatmine/domain";
import { Icon } from "../../shared/components/ui/Icon";
import { PrayerTimesList } from "./PrayerTimesList";
import { QiblaFinder } from "./QiblaFinder";

export const PrayerPage: React.FC = () => {
  const { state, updateState } = useKhatmine();

  const [activeCoords, setActiveCoords] = useState<{ latitude: number; longitude: number; name: string } | null>(
    (state as any).userCoords || null
  );

  const selectedCityName = (state as any).selectedCity || "Jakarta";
  const defaultCity = ALL_CITIES.find((c) => c.name.toLowerCase() === selectedCityName.toLowerCase()) || ALL_CITIES[0];

  const currentCityObj = activeCoords || defaultCity;
  const prayerResult = calculatePrayerTimes(currentCityObj);

  const [showCityModal, setShowCityModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState("");

  const filteredCities = ALL_CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.province.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectCity = (c: CityPreset) => {
    setActiveCoords(null);
    updateState({ selectedCity: c.name, userCoords: null } as any);
    setShowCityModal(false);
  };

  const handleAutoGps = () => {
    if (!navigator.geolocation) {
      setGpsError("GPS tidak didukung pada browser/perangkat ini.");
      return;
    }
    setGpsLoading(true);
    setGpsError("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          name: "Lokasi GPS Saat Ini",
        };
        setActiveCoords(coords);
        updateState({ userCoords: coords } as any);
        setGpsLoading(false);
      },
      (err) => {
        setGpsLoading(false);
        setGpsError(`Gagal membaca GPS: ${err.message}. Pastikan izin lokasi aktif.`);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const timesList = [
    { name: "Subuh", at: prayerResult.times.fajr, active: prayerResult.nextPrayer.name === "Subuh" },
    { name: "Terbit", at: prayerResult.times.sunrise, active: prayerResult.nextPrayer.name === "Terbit" },
    { name: "Dzuhur", at: prayerResult.times.dhuhr, active: prayerResult.nextPrayer.name === "Dzuhur" },
    { name: "Ashar", at: prayerResult.times.asr, active: prayerResult.nextPrayer.name === "Ashar" },
    { name: "Maghrib", at: prayerResult.times.maghrib, active: prayerResult.nextPrayer.name === "Maghrib" },
    { name: "Isya", at: prayerResult.times.isha, active: prayerResult.nextPrayer.name === "Isya" },
  ];

  return (
    <section className="sec" style={{ padding: "16px", maxWidth: "800px", margin: "0 auto", boxSizing: "border-box" }}>
      <div className="wrap">
        <p className="kicker">IBADAH HARIAN</p>
        <h1 className="ttl" style={{ fontSize: "1.85rem", marginBottom: "6px" }}>
          Jadwal Salat & Kiblat
        </h1>
        <p className="lede" style={{ marginBottom: "1.25rem", opacity: 0.85 }}>
          Hisab offline standar Kemenag RI (+2m ikhtiyat) · {prayerResult.city}
        </p>

        {/* Location Action Bar: Auto GPS + Search City Modal */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "1.5rem" }}>
          <button
            type="button"
            className="btn ink"
            disabled={gpsLoading}
            onClick={handleAutoGps}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              minHeight: "44px",
              padding: "10px 18px",
              borderRadius: "10px",
              fontWeight: 600,
            }}
          >
            <Icon name="map-pin" size={18} />
            <span>{gpsLoading ? "Mendeteksi..." : "Lokasi Otomatis (GPS)"}</span>
          </button>

          <button
            type="button"
            className="btn"
            onClick={() => {
              setShowCityModal(true);
              setSearchQuery("");
            }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              minHeight: "44px",
              padding: "10px 18px",
              borderRadius: "10px",
              fontWeight: 600,
            }}
          >
            <Icon name="search" size={18} />
            <span>Pilih Kota ({prayerResult.city})</span>
          </button>
        </div>

        {gpsError && (
          <div
            style={{
              padding: "12px 16px",
              marginBottom: "1rem",
              borderRadius: "10px",
              background: "rgba(220, 38, 38, 0.1)",
              color: "#b91c1c",
              fontSize: "0.85rem",
            }}
          >
            {gpsError}
          </div>
        )}

        {/* Main Grid: Jadwal Salat & Qibla Finder */}
        <div className="two" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
          <article className="card" style={{ padding: "20px", borderRadius: "16px", background: "var(--bg-panel, #FBFCF1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Icon name="clock" size={20} />
                <h2 style={{ margin: 0, fontSize: "1.2rem" }}>Jadwal Hari Ini</h2>
              </div>
              <span
                className="badge"
                style={{
                  background: "var(--accent, #3E7A47)",
                  color: "#fff",
                  padding: "4px 10px",
                  borderRadius: "6px",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                }}
              >
                Menuju {prayerResult.nextPrayer.name}: {prayerResult.nextPrayer.time}
              </span>
            </div>

            <PrayerTimesList times={timesList} />

            <p className="note" style={{ marginTop: "1.2rem", fontSize: "0.8rem", opacity: 0.75, lineHeight: "1.45" }}>
              Parameter hisab: Subuh 20°, Isya 18°, Syafi'i, Ikhtiyat +2 menit. 100% offline tanpa kuota internet.
            </p>
          </article>

          <QiblaFinder
            latitude={currentCityObj.latitude}
            longitude={currentCityObj.longitude}
            cityName={prayerResult.city}
          />
        </div>

        {/* Search City Modal */}
        {showCityModal && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.45)",
              zIndex: 10002,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "16px",
            }}
            onClick={() => setShowCityModal(false)}
          >
            <div
              style={{
                width: "100%",
                maxWidth: "440px",
                maxHeight: "80vh",
                background: "var(--bg-panel, #FBFCF1)",
                borderRadius: "18px",
                border: "1px solid var(--border, #D3DDB8)",
                boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  padding: "16px 20px",
                  borderBottom: "1px solid var(--border, #eee)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, fontSize: "1.05rem" }}>
                  <Icon name="search" size={18} />
                  <span>Pilih Kota / Wilayah</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCityModal(false)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "4px",
                    display: "flex",
                    minWidth: "40px",
                    minHeight: "40px",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  aria-label="Tutup"
                >
                  <Icon name="x" size={20} />
                </button>
              </div>

              <div style={{ padding: "14px 20px" }}>
                <div style={{ position: "relative" }}>
                  <input
                    type="text"
                    autoFocus
                    placeholder="Ketik nama kota atau provinsi..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                      width: "100%",
                      minHeight: "44px",
                      padding: "10px 14px 10px 38px",
                      borderRadius: "10px",
                      border: "1px solid var(--border, #ccc)",
                      fontSize: "0.95rem",
                      boxSizing: "border-box",
                    }}
                  />
                  <span style={{ position: "absolute", left: "12px", top: "13px", opacity: 0.5, pointerEvents: "none" }}>
                    <Icon name="search" size={18} />
                  </span>
                </div>
              </div>

              <div style={{ flex: 1, overflowY: "auto", padding: "0 20px 20px 20px" }}>
                {filteredCities.length === 0 ? (
                  <p style={{ textAlign: "center", opacity: 0.7, padding: "20px 0" }}>Kota tidak ditemukan.</p>
                ) : (
                  filteredCities.map((c) => (
                    <div
                      key={c.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleSelectCity(c)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") handleSelectCity(c);
                      }}
                      style={{
                        padding: "12px 14px",
                        borderRadius: "10px",
                        cursor: "pointer",
                        borderBottom: "1px solid rgba(0,0,0,0.04)",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        minHeight: "48px",
                        touchAction: "manipulation",
                        WebkitTapHighlightColor: "rgba(62,122,71,0.2)",
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>{c.name}</div>
                        <div style={{ fontSize: "0.8rem", opacity: 0.75 }}>{c.province}</div>
                      </div>
                      <Icon name="chev-right" size={16} />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default PrayerPage;
