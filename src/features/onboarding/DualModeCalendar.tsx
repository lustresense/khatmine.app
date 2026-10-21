'use client';

import React, { useState } from 'react';
import type { CalendarMode, Language } from '../../shared/types';
import {
  getDayHeaders,
  getGregorianMonths,
  gToH,
  hDays,
  HIJRI_MONTHS,
  hToG,
  sameDay,
} from '../../shared/utils/hijri';
import { Icon } from '../../shared/components/ui/Icon';
import { IconButton } from '../../shared/components/ui/IconButton';
import { SegmentedControl } from '../../shared/components/ui/SegmentedControl';

export interface DualModeCalendarProps {
  lang: Language;
  startIso: string | null;
  endIso: string | null;
  onPickDate: (date: Date) => void;
  t: (key: string) => string;
}

export const DualModeCalendar: React.FC<DualModeCalendarProps> = ({
  lang,
  startIso,
  endIso,
  onPickDate,
  t,
}) => {
  const [calState, setCalState] = useState<{ mode: CalendarMode; y: number; m: number }>(() => {
    const now = new Date();
    const h = gToH(now.getFullYear(), now.getMonth() + 1, now.getDate());
    return { mode: 'hijri', y: h.year, m: h.month };
  });

  const handleModeChange = (nextMode: CalendarMode) => {
    if (nextMode === calState.mode) return;
    if (nextMode === 'hijri') {
      const h2 = gToH(calState.y, calState.m, 15);
      setCalState({ mode: 'hijri', y: h2.year, m: h2.month });
    } else {
      const g2 = hToG(calState.y, calState.m, 15);
      setCalState({ mode: 'masehi', y: g2.year, m: g2.month });
    }
  };

  const handleStepMonth = (dir: -1 | 1) => {
    if (calState.mode === 'hijri') {
      let m = calState.m + dir;
      let y = calState.y;
      if (m < 1) {
        m = 12;
        y--;
      }
      if (m > 12) {
        m = 1;
        y++;
      }
      setCalState({ ...calState, y, m });
    } else {
      const dt = new Date(calState.y, calState.m - 1 + dir, 1);
      setCalState({ ...calState, y: dt.getFullYear(), m: dt.getMonth() + 1 });
    }
  };

  const startDate = startIso ? new Date(startIso) : null;
  const endDate = endIso ? new Date(endIso) : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const isHijri = calState.mode === 'hijri';
  const gMonths = getGregorianMonths(lang);

  let totalDays: number;
  let offsetDays: number;
  let headerLabel: string;
  let getGregorianForDay: (d: number) => Date;
  let getSubLabelForDay: (g: Date) => string;

  if (isHijri) {
    totalDays = hDays(calState.y, calState.m);
    const firstG = hToG(calState.y, calState.m, 1);
    offsetDays = new Date(firstG.year, firstG.month - 1, firstG.day).getDay();
    headerLabel = `${HIJRI_MONTHS[calState.m - 1]} ${calState.y} H`;
    getGregorianForDay = (d: number) => {
      const g = hToG(calState.y, calState.m, d);
      return new Date(g.year, g.month - 1, g.day);
    };
    getSubLabelForDay = (g: Date) => `${g.getDate()}/${g.getMonth() + 1}`;
  } else {
    totalDays = new Date(calState.y, calState.m, 0).getDate();
    offsetDays = new Date(calState.y, calState.m - 1, 1).getDay();
    headerLabel = `${gMonths[calState.m - 1]} ${calState.y}`;
    getGregorianForDay = (d: number) => new Date(calState.y, calState.m - 1, d);
    getSubLabelForDay = (g: Date) => {
      const h = gToH(g.getFullYear(), g.getMonth() + 1, g.getDate());
      return `${h.day} ${HIJRI_MONTHS[h.month - 1].slice(0, 3)}`;
    };
  }

  const dayHeaders = getDayHeaders(lang);
  const locale = lang === 'id' ? 'id-ID' : 'en-US';
  const fullDate = new Intl.DateTimeFormat(locale, { dateStyle: 'full' });

  return (
    <div className="cal">
      <SegmentedControl
        fullWidth
        className="cal-mode"
        value={calState.mode}
        onChange={handleModeChange}
        options={[
          { value: 'hijri', label: t('hijri') },
          { value: 'masehi', label: t('masehi') },
        ]}
      />

      <div className="cal-nav">
        <IconButton aria-label={t('prev')} onClick={() => handleStepMonth(-1)}>
          <Icon name="chev-left" size={16} />
        </IconButton>
        <b>{headerLabel}</b>
        <IconButton aria-label={t('nextMonth')} onClick={() => handleStepMonth(1)}>
          <Icon name="chev-right" size={16} />
        </IconButton>
      </div>

      <div className="grid7">
        {dayHeaders.map((dh, idx) => (
          <div key={idx} className="dh">
            {dh}
          </div>
        ))}
        {Array.from({ length: offsetDays }).map((_, idx) => (
          <span key={`empty-${idx}`} />
        ))}
        {Array.from({ length: totalDays }).map((_, idx) => {
          const d = idx + 1;
          const g = getGregorianForDay(d);
          const isPast = g < today;
          const isStart = Boolean(startDate && sameDay(g, startDate));
          const isEnd = Boolean(endDate && sameDay(g, endDate));
          const isInRange = Boolean(startDate && endDate && g > startDate && g < endDate);
          const isToday = sameDay(g, today);

          const cls = [
            'dc',
            isPast ? 'past' : '',
            isStart || isEnd ? 'sel' : '',
            isInRange ? 'inr' : '',
            isToday ? 'today' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <button
              key={d}
              type="button"
              className={cls}
              aria-label={fullDate.format(g)}
              disabled={isPast}
              onClick={() => onPickDate(g)}
            >
              <span>{d}</span>
              <small>{getSubLabelForDay(g)}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
};
