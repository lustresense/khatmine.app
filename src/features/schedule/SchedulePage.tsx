'use client';

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ScheduleFilter } from '../../shared/types';
import { Button } from '../../shared/components/ui/Button';
import { Icon } from '../../shared/components/ui/Icon';
import { SegmentedControl } from '../../shared/components/ui/SegmentedControl';
import { useKhatmine } from '../../shared/context/KhatmineContext';
import { getProfileById } from '../../shared/data/profiles';
import { getLocaleCode, HIJRI_MONTHS } from '../../shared/utils/hijri';
import {
  calculateProgress,
  getProfileSlotRatios,
  getTodayIndex,
  isSessionChecked,
} from '../onboarding';

export const SchedulePage: React.FC = () => {
  const navigate = useNavigate();
  const { state, toggleSession, lang, t } = useKhatmine();
  const [filter, setFilter] = useState<ScheduleFilter>('all');

  useEffect(() => {
    if (!state.result) {
      navigate('/posisi', { replace: true });
    }
  }, [state.result, navigate]);

  if (!state.result) return null;

  const r = state.result;
  const p = calculateProgress(r, state.checked);
  const rawTodayIdx = getTodayIndex(r);
  const startDate = new Date(r.start);
  const endDate = new Date(r.end);
  const prof = getProfileById(r.profile);
  const slots = r.slots || getProfileSlotRatios(r.profile, state.custom);
  const locale = getLocaleCode(lang);

  const dayItems = r.schedule
    .map((d, i) => {
      const dt = new Date(d.date);
      let tot = 0;
      let dn = 0;
      d.sessions.forEach((ss) => {
        tot += ss.pages;
        if (isSessionChecked(state.checked, `${i}_${ss.name}`, ss.pages)) {
          dn += ss.pages;
        }
      });
      const pct = tot > 0 ? Math.round((dn / tot) * 100) : 100;
      return { d, i, dt, tot, dn, pct };
    })
    .filter((item) => filter === 'all' || item.pct < 100);

  const handleJumpToToday = () => {
    const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
    const el = document.getElementById('day-today');
    if (el) {
      el.scrollIntoView({ behavior, block: 'center' });
    } else {
      setFilter('all');
      window.setTimeout(() => {
        const today = document.getElementById('day-today');
        if (today) today.scrollIntoView({ behavior, block: 'center' });
      }, 60);
    }
  };

  return (
    <section className="page rise">
      <div className="wrap">
        <div className="head">
          <div>
            <p className="kicker">
              {state.kitab.toUpperCase()} &middot; {t(`p_${prof.id}`).toUpperCase()}
            </p>
            <h1 className="ttl" style={{ marginBottom: 6 }}>
              {t('schedT')}
            </h1>
            <p className="lede">
              {startDate.toLocaleDateString(locale, { day: 'numeric', month: 'long' })} &mdash;{' '}
              {endDate.toLocaleDateString(locale, {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </div>

          <div className="tools-row" style={{ margin: 0 }}>
            <SegmentedControl
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: t('fAll') },
                { value: 'todo', label: t('fTodo') },
              ]}
            />
            <Button size="sm" onClick={handleJumpToToday}>
              <Icon name="arrow-down" size={14} />
              {t('jump')}
            </Button>
          </div>
        </div>

        <div className="two" style={{ marginTop: 0 }}>
          <div className="card">
            <div className="pg-h">
              <b>{t('overall')}</b>
              <span className="pct">{p.pct}%</span>
            </div>
            <div className="bar">
              <i style={{ width: `${p.pct}%` }} />
            </div>
            <p className="hint" style={{ textAlign: 'left' }}>
              {t('sdone', { d: p.sDone, t: p.sTot })}
            </p>
          </div>

          <div className="card">
            <h3>{t('avg')}</h3>
            {slots.map((sl) => (
              <div key={sl.name} className="crow plain">
                <span className="n">{sl.name}</span>
                <span className="v">
                  {Math.round(sl.p * r.ppd)} {t('hal')}
                </span>
              </div>
            ))}
          </div>
        </div>

        {dayItems.length > 0 ? (
          <div className="days">
            {dayItems.map((item) => {
              const isToday = item.i === rawTodayIdx;
              return (
                <div
                  key={item.i}
                  id={isToday ? 'day-today' : undefined}
                  className={`day ${isToday ? 'today' : ''}`}
                >
                  <div className="day-h">
                    <div>
                      <b>
                        Hal. {item.d.ps} &ndash; {item.d.pe}
                        {isToday && <span className="today-tag">{t('todayB')}</span>}
                      </b>
                      <small>
                        H+{item.i + 1} &middot; {item.d.h.day}{' '}
                        {HIJRI_MONTHS[item.d.h.month - 1].slice(0, 3)} &middot;{' '}
                        {item.dt.toLocaleDateString(locale, { day: 'numeric', month: 'short' })}
                      </small>
                    </div>
                    <span className="dp">{item.pct}%</span>
                  </div>

                  <div className="chips">
                    {item.d.sessions.map((ss) => {
                      const key = `${item.i}_${ss.name}`;
                      const ok = isSessionChecked(state.checked, key, ss.pages);
                      const auto = ss.pages === 0;
                      return (
                        <button
                          key={key}
                          type="button"
                          className="chip"
                          aria-pressed={ok}
                          disabled={auto}
                          onClick={() => toggleSession(key)}
                        >
                          {ok && <Icon name="check" size={13} />}
                          {ss.name} &middot; {ss.pages}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="card empty" style={{ marginTop: 18 }}>
            {t('emptyF')}
          </div>
        )}
      </div>
    </section>
  );
};
