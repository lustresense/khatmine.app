import React from 'react';

interface ReadingJourneyStatsProps {
  progressPct: number;
  planDays: number;
  lastPage: number;
}

export const ReadingJourneyStats: React.FC<ReadingJourneyStatsProps> = ({
  progressPct,
  planDays,
  lastPage,
}) => {
  return (
    <section className="k-section">
      <div className="k-section-head">
        <h2>Perjalanan bacaanmu</h2>
      </div>
      <div className="k-statrow">
        <div className="k-stat">
          <b>{progressPct}%</b>
          <span>Progres rencana</span>
        </div>
        <div className="k-stat">
          <b>{planDays}</b>
          <span>Hari rencana</span>
        </div>
        <div className="k-stat">
          <b>{lastPage}</b>
          <span>Hal. terakhir dibuka</span>
        </div>
      </div>
    </section>
  );
};
