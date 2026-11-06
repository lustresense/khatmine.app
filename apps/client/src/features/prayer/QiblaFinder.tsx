import React from 'react';
import { useKhatmine } from '../../shared/context/KhatmineContext';

export const QiblaFinder: React.FC = () => {
  const { state } = useKhatmine();
  const city = state.demoCity || 'Jakarta';
  const heading = state.demoHeading;

  return (
    <section className="card">
      <h2>Arah Kiblat</h2>
      <p className="hint">
        Kompas ilustrasi · {city} · {heading}°
      </p>
      <div
        className="k-qibla"
        aria-label={`Arah kiblat ${heading} derajat`}
      >
        <b className="n">U</b>
        <b className="s">S</b>
        <b className="w">B</b>
        <b className="e">T</b>
        <div
          className="k-qneedle"
          style={{ transform: `rotate(${heading}deg)` }}
        >
          <span>🕋</span>
        </div>
      </div>
    </section>
  );
};
