import React, { useState, useEffect } from "react";
import { calculateQiblaDirection } from "@khatmine/domain";
import { Icon } from "../../shared/components/ui/Icon";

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

  const needleAngle = deviceHeading !== null
    ? (qiblaAngle - deviceHeading + 360) % 360
    : qiblaAngle;

  return (
    <section className="card" style={{ padding: "20px", borderRadius: "16px", background: "var(--bg-panel, #FBFCF1)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Icon name="compass" size={20} />
          <h2 style={{ margin: 0, fontSize: "1.2rem" }}>Arah Kiblat</h2>
        </div>
        <span
          className="badge"
          style={{
            padding: "4px 10px",
            borderRadius: "6px",
            background: "var(--accent-soft, #DDE8C4)",
            color: "var(--accent-text, #2B6436)",
            fontWeight: 700,
            fontSize: "0.85rem",
          }}
        >
          {qiblaAngle}° Baratlaut
        </span>
      </div>

      <p className="hint" style={{ fontSize: "0.85rem", opacity: 0.8, margin: "0 0 16px 0" }}>
        {cityName} · {deviceHeading !== null ? `Hadap HP: ${deviceHeading}° (Sensor Aktif)` : "Kompas Statis (Arahkan HP ke Utara)"}
      </p>

      {/* Kompas Vector Minimalis */}
      <div
        className="k-qibla"
        style={{
          width: "200px",
          height: "200px",
          margin: "0 auto",
          borderRadius: "50%",
          position: "relative",
          background: "var(--bg-app, #F1F3DC)",
          border: "2px solid var(--border, #D3DDB8)",
          boxShadow: "inset 0 2px 10px rgba(0,0,0,0.06)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        aria-label={`Arah kiblat ${qiblaAngle} derajat`}
      >
        <b style={{ position: "absolute", top: "10px", fontWeight: "bold", color: "#dc2626", fontSize: "0.85rem" }}>U</b>
        <b style={{ position: "absolute", bottom: "10px", fontWeight: "bold", opacity: 0.7, fontSize: "0.85rem" }}>S</b>
        <b style={{ position: "absolute", left: "12px", fontWeight: "bold", opacity: 0.7, fontSize: "0.85rem" }}>B</b>
        <b style={{ position: "absolute", right: "12px", fontWeight: "bold", opacity: 0.7, fontSize: "0.85rem" }}>T</b>

        {/* Jarum Penunjuk Kiblat */}
        <div
          className="k-qneedle"
          style={{
            position: "absolute",
            width: "4px",
            height: "82px",
            background: "transparent",
            transformOrigin: "bottom center",
            transform: `rotate(${needleAngle}deg)`,
            transition: "transform 0.25s ease-out",
            top: "18px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "6px",
              background: "#1E2B22",
              color: "#FBFCF1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginTop: "-14px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
              border: "1px solid rgba(255,255,255,0.4)",
            }}
            title="Arah Ka'bah"
          >
            <Icon name="kaaba" size={16} />
          </div>
          <div style={{ width: "3px", height: "100%", background: "var(--accent, #3E7A47)", borderRadius: "2px" }}></div>
        </div>

        <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: "var(--accent, #3E7A47)", zIndex: 2 }}></div>
      </div>

      <p style={{ textAlign: "center", fontSize: "0.8rem", opacity: 0.75, marginTop: "16px", marginBottom: 0 }}>
        Formula hisab trigonometri bola akurat ke Ka'bah (Makkah).
      </p>
    </section>
  );
};

export default QiblaFinder;
