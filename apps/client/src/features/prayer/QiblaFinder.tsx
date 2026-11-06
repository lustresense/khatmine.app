import React, { useState, useEffect } from "react";
import { calculateQiblaDirection } from "@khatmine/domain";

interface QiblaFinderProps {
  latitude?: number;
  longitude?: number;
  cityName?: string;
}

export const QiblaFinder: React.FC<QiblaFinderProps> = ({
  latitude = -6.2088,
  longitude = 106.8456,
  cityName = "Jakarta",
}) => {
  const qiblaAngle = Math.round(calculateQiblaDirection(latitude, longitude));
  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);

  useEffect(() => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      // webkitCompassHeading for iOS Safari, alpha for Android
      const heading = (e as any).webkitCompassHeading || (e.alpha ? 360 - e.alpha : null);
      if (heading !== null && heading !== undefined) {
        setDeviceHeading(Math.round(heading));
      }
    };

    if (window.DeviceOrientationEvent) {
      window.addEventListener("deviceorientation", handleOrientation, true);
    }
    return () => {
      if (window.DeviceOrientationEvent) {
        window.removeEventListener("deviceorientation", handleOrientation, true);
      }
    };
  }, []);

  // Needle angle relative to phone orientation
  const needleAngle = deviceHeading !== null
    ? (qiblaAngle - deviceHeading + 360) % 360
    : qiblaAngle;

  return (
    <section className="card" style={{ padding: "18px", borderRadius: "14px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <h2 style={{ margin: "0 0 6px 0", fontSize: "1.2rem" }}>Arah Kiblat</h2>
        <span className="badge" style={{ padding: "2px 8px", borderRadius: "6px", background: "var(--accent-soft, #DDE8C4)", color: "var(--accent-text, #2B6436)", fontWeight: 600, fontSize: "0.85rem" }}>
          {qiblaAngle}° Baratlaut
        </span>
      </div>
      <p className="hint" style={{ fontSize: "0.85rem", opacity: 0.8, margin: "0 0 16px 0" }}>
        {cityName} · {deviceHeading !== null ? `Hadap HP: ${deviceHeading}° (Sensor Aktif)` : "Kompas Statis (Arahkan HP ke Utara)"}
      </p>

      <div
        className="k-qibla"
        style={{
          width: "200px",
          height: "200px",
          margin: "0 auto",
          borderRadius: "50%",
          position: "relative",
          background: "var(--bg-panel, #FBFCF1)",
          border: "2px solid var(--border, #D3DDB8)",
          boxShadow: "inset 0 2px 10px rgba(0,0,0,0.05)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        aria-label={`Arah kiblat ${qiblaAngle} derajat`}
      >
        <b style={{ position: "absolute", top: "8px", fontWeight: "bold", color: "#dc2626" }}>U</b>
        <b style={{ position: "absolute", bottom: "8px", fontWeight: "bold", opacity: 0.7 }}>S</b>
        <b style={{ position: "absolute", left: "10px", fontWeight: "bold", opacity: 0.7 }}>B</b>
        <b style={{ position: "absolute", right: "10px", fontWeight: "bold", opacity: 0.7 }}>T</b>

        <div
          className="k-qneedle"
          style={{
            position: "absolute",
            width: "4px",
            height: "80px",
            background: "transparent",
            transformOrigin: "bottom center",
            transform: `rotate(${needleAngle}deg)`,
            transition: "transform 0.2s ease-out",
            top: "20px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: "1.4rem", marginTop: "-12px" }}>🕋</span>
          <div style={{ width: "3px", height: "100%", background: "var(--accent, #3E7A47)", borderRadius: "2px" }}></div>
        </div>

        <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: "var(--accent, #3E7A47)", zIndex: 2 }}></div>
      </div>

      <p style={{ textAlign: "center", fontSize: "0.8rem", opacity: 0.75, marginTop: "14px", marginBottom: 0 }}>
        Formula hisab trigonometri bola akurat ke Ka'bah (Makkah).
      </p>
    </section>
  );
};

export default QiblaFinder;
