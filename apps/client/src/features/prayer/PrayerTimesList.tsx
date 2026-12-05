import React from 'react';
import type { PrayerTime } from './prayerService';

interface PrayerTimesListProps {
  times: PrayerTime[];
}

export const PrayerTimesList: React.FC<PrayerTimesListProps> = ({ times }) => (
  <div className="k-prayer-list">
    {times.map((time) => (
      <div
        className={`k-prayer-item${time.active ? ' active' : ''}`}
        key={time.name}
      >
        <span>{time.name}</span>
        <b>{time.at}</b>
      </div>
    ))}
  </div>
);
