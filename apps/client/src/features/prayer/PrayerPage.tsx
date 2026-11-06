import React from 'react';
import { useKhatmine } from '../../shared/context/KhatmineContext';
import { getDemoPrayerTimes } from './prayerService';
import { PrayerTimesList } from './PrayerTimesList';
import { QiblaFinder } from './QiblaFinder';

export const PrayerPage: React.FC = () => {
  const { state } = useKhatmine();
  const city = state.demoCity || 'Jakarta';
  const prayerTimes = getDemoPrayerTimes();

  return (
    <section className="sec">
      <div className="wrap">
        <p className="kicker">IBADAH HARIAN</p>
        <h1 className="ttl">Waktu Salat</h1>
        <p className="lede">Jadwal demo · {city}</p>

        <div className="two">
          <article className="card">
            <h2>Jadwal hari ini</h2>
            <PrayerTimesList times={prayerTimes} />
            <p className="note">
              Jadwal ilustrasi antarmuka, bukan data waktu salat aktual.
            </p>
          </article>
          <QiblaFinder />
        </div>
      </div>
    </section>
  );
};
