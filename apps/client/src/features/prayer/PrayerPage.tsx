import React, { useState } from "react";
import { useKhatmine } from "../../shared/context/KhatmineContext";
import { INDONESIA_CITIES } from "@khatmine/domain";
import { getActualPrayerTimes } from "./prayerService";
import { PrayerTimesList } from "./PrayerTimesList";
import { QiblaFinder } from "./QiblaFinder";

export const PrayerPage: React.FC = () => {
  const { state, updateState } = useKhatmine();
  const selectedCityName = (state as any).selectedCity || "Jakarta";
  const { city, times, nextPrayer } = getActualPrayerTimes(selectedCityName);

  return (
    <section className="sec">
      <div className="wrap">
        <p className="kicker">IBADAH HARIAN</p>
        <h1 className="ttl">Jadwal Salat</h1>
        <p className="lede">
          Kalkulasi hisab offline Kemenag RI (+2m ikhtiyat) · {city}
        </p>

        <div style={{ marginBottom: "1.5rem" }}>
          <label style={{ display: "inline-block", marginRight: "0.5rem", fontWeight: 500 }}>
            Pilih Kota:
          </label>
          <select
            className="input"
            style={{ padding: "0.5rem 1rem", borderRadius: "8px" }}
            value={selectedCityName}
            onChange={(e) => updateState({ selectedCity: e.target.value } as any)}
          >
            {INDONESIA_CITIES.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name} ({c.province})
              </option>
            ))}
          </select>
        </div>

        <div className="two">
          <article className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <h2>Jadwal Hari Ini</h2>
              <span className="badge" style={{ background: "var(--accent-color, #10b981)", color: "#fff", padding: "0.25rem 0.6rem", borderRadius: "6px", fontSize: "0.85rem" }}>
                Menuju {nextPrayer.name}: {nextPrayer.time}
              </span>
            </div>
            <PrayerTimesList times={times} />
            <p className="note" style={{ marginTop: "1rem", fontSize: "0.8rem", opacity: 0.7 }}>
              Metode: Singapore / SIHAT Kemenag RI (Subuh 20°, Isya 18°). Akurat & 100% offline tanpa koneksi internet.
            </p>
          </article>
          <QiblaFinder />
        </div>
      </div>
    </section>
  );
};

export default PrayerPage;
