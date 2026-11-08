'use client';

import React, { useEffect, useRef, useState } from 'react';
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

const SESSION_NAMES = ['Subuh', 'Zuhur', 'Asar', 'Magrib', 'Isya'];
const SESSION_NAMES_EN = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
const SESSION_ICONS = ['sun', 'sun', 'clock', 'moon', 'moon'] as const;

export const SchedulePage: React.FC = () => {
  const navigate = useNavigate();
  const { state, toggleSession, lang, t, setSelectedDay } = useKhatmine();
  const [filter, setFilter] = useState<ScheduleFilter>('all');
  const [expandedSession, setExpandedSession] = useState<number | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<{ day: number; session: number } | null>(null);
  const [readCount, setReadCount] = useState<number>(0);
  const dayScrollRef = useRef<HTMLDivElement>(null);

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

  const totalDays = r.schedule.length;
  const selectedDay = Math.min(Math.max(0, state.selectedDay || 0), totalDays - 1);
  const dayData = r.schedule[selectedDay];
  const dayDate = new Date(dayData.date);

  // Build 4-day strip centered on selected day
  const stripStart = Math.max(0, Math.min(selectedDay - 1, totalDays - 4));
  const stripEnd = Math.min(totalDays, stripStart + 4);
  const stripDays = Array.from({ length: stripEnd - stripStart }, (_, i) => stripStart + i);

  const getDayStatus = (idx: number) => {
    const d = r.schedule[idx];
    let tot = 0;
    let dn = 0;
    d.sessions.forEach((ss, si) => {
      tot += ss.pages;
      if (isSessionChecked(state.checked, `${idx}_${ss.name}`, ss.pages)) {
        dn += ss.pages;
      }
    });
    if (tot === 0) return 'future';
    if (dn >= tot) return 'complete';
    if (dn > 0) return 'progress';
    return idx < rawTodayIdx ? 'overdue' : 'future';
  };

  const dayTot = dayData.sessions.reduce((a, s) => a + s.pages, 0);
  const dayDone = dayData.sessions.reduce((a, s, si) => {
    if (isSessionChecked(state.checked, `${selectedDay}_${s.name}`, s.pages)) return a + s.pages;
    return a;
  }, 0);

  const handleJumpToToday = () => {
    setSelectedDay(rawTodayIdx);
    const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
    const el = document.getElementById('day-today');
    if (el) {
      el.scrollIntoView({ behavior, block: 'center', inline: 'center' });
    }
  };

  const handleOpenCalendar = () => {
    // Calendar modal - for now just a placeholder
    // Would integrate with existing modal system
  };

  const handleSessionClick = (sessionIdx: number) => {
    const session = dayData.sessions[sessionIdx];
    const key = `${selectedDay}_${session.name}`;
    const checked = isSessionChecked(state.checked, key, session.pages);

    if (checked) {
      toggleSession(key);
      return;
    }

    if (session.pages === 0) return;

    // Open confirm dialog
    setPendingConfirm({ day: selectedDay, session: sessionIdx });
  };

  const handleConfirmComplete = () => {
    if (!pendingConfirm) return;
    const { day, session: sessionIdx } = pendingConfirm;
    const session = r.schedule[day].sessions[sessionIdx];
    const key = `${day}_${session.name}`;
    toggleSession(key);
    setPendingConfirm(null);
    setExpandedSession(null);
  };

  const handleCancelConfirm = () => {
    setPendingConfirm(null);
  };

  const handleReadCountChange = (val: number) => {
    setReadCount(Math.max(0, Math.min(dayTot, val)));
  };

  const handleApplyReadCount = () => {
    // Mark sessions as complete based on read count
    let remaining = readCount;
    dayData.sessions.forEach((s, si) => {
      const key = `${selectedDay}_${s.name}`;
      const checked = isSessionChecked(state.checked, key, s.pages);
      if (!checked && s.pages > 0) {
        if (remaining >= s.pages) {
          toggleSession(key);
          remaining -= s.pages;
        }
      }
    });
    setReadCount(0);
  };

  const sessionName = (idx: number) => (lang === 'en' ? SESSION_NAMES_EN[idx] : SESSION_NAMES[idx]);
  const sessionIcon = (idx: number) => SESSION_ICONS[idx];

  return (
    <section className="page rise">
      <div className="wrap">
        {/* Title row */}
        <div className="title-row schedule-title">
          <div>
            <p className="kicker">
              {state.kitab.toUpperCase()} &middot; {t(`p_${prof.id}`).toUpperCase()}
            </p>
            <h1 className="ttl" style={{ marginBottom: 6 }}>
              {t('schedT')}
            </h1>
          </div>
          <div className="title-actions">
            <Button variant="ink" size="sm" onClick={() => navigate('/posisi', { replace: true })}>
              <Icon name="sliders" size={16} />
              {t('editPlan')}
            </Button>
            <Button variant="ink" size="sm" className="icon-btn" onClick={handleOpenCalendar}>
              <Icon name="menu" size={18} />
            </Button>
          </div>
        </div>

        {/* 4-day strip */}
        <div className="day-scroll brief-days" ref={dayScrollRef} aria-label={t('chooseDay')}>
          {stripDays.map((idx) => {
            const status = getDayStatus(idx);
            const d = r.schedule[idx];
            const dt = new Date(d.date);
            const isToday = idx === rawTodayIdx;
            const isSelected = idx === selectedDay;
            return (
              <button
                key={idx}
                id={isToday ? 'day-today' : undefined}
                className={`day-choice ${status} ${isSelected ? '' : ''}`}
                data-day={idx}
                aria-pressed={isSelected}
                onClick={() => setSelectedDay(idx)}
              >
                <span className="dn">
                  {isToday ? t('todayB') : `${t('day')} ${idx + 1}`}
                </span>
                <span className="dy">{dt.getDate()}</span>
                <small>{dt.toLocaleDateString(locale, { month: 'short' })}</small>
                <i className="day-state" />
              </button>
            );
          })}
          <button className="day-choice see-all" onClick={handleOpenCalendar}>
            <Icon name="cal" size={18} />
            <span className="dn">{t('seeAll')}</span>
          </button>
        </div>

        {/* Schedule detail card */}
        <div className="card schedule-detail">
          {/* Day header */}
          <div className="day-header">
            <div>
              <h2>{t('pages')} {dayData.ps}\u2013{dayData.pe}</h2>
              <p>
                {dayDate.toLocaleDateString(locale, {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                })}
                \u00B7 {dayData.h.day} {HIJRI_MONTHS[dayData.h.month - 1]}
              </p>
            </div>
            <span className="pill">{dayDone}/{dayTot}</span>
          </div>

          {/* Progress meter */}
          <div className="meter" role="progressbar" aria-valuenow={dayDone} aria-valuemin={0} aria-valuemax={dayTot}>
            <i style={{ width: `${dayTot > 0 ? Math.round((dayDone / dayTot) * 100) : 0}%` }} />
          </div>

          {/* Quick complete input */}
          <div className="quick-complete">
            <div>
              <b>{t('howManyPages')}</b>
              <small>{t('fromStartOfDay')}</small>
            </div>
            <div className="quick-complete-controls">
              <input
                className="input"
                type="number"
                inputMode="numeric"
                min="0"
                max={dayTot}
                value={readCount}
                onChange={(e) => handleReadCountChange(Number(e.target.value))}
                aria-label={t('completedPages')}
              />
              <Button variant="dark" size="sm" onClick={handleApplyReadCount}>
                {t('save')}
              </Button>
            </div>
          </div>

          {/* Vertical accordion sessions */}
          <div className="sessions-list">
            {dayData.sessions.map((s, si) => {
              const key = `${selectedDay}_${s.name}`;
              const checked = isSessionChecked(state.checked, key, s.pages);
              const expanded = expandedSession === si && !checked;
              const isNextFocus = !checked && si === dayData.sessions.findIndex((ss) => !isSessionChecked(state.checked, `${selectedDay}_${ss.name}`, ss.pages));

              const fromPage = s.pages > 0 ? dayData.ps + dayData.sessions.slice(0, si).reduce((a, ss) => a + ss.pages, 0) : 0;
              const toPage = s.pages > 0 ? fromPage + s.pages - 1 : 0;

              return (
                <article
                  key={key}
                  className={`session-row ${checked ? 'is-done' : ''} ${isNextFocus ? 'next-focus' : ''}`}
                  data-session-card={si}
                >
                  <button
                    className="session-collapse"
                    onClick={() => setExpandedSession(expanded ? null : si)}
                    aria-expanded={expanded}
                  >
                    <span className="session-name">
                      <Icon name={sessionIcon(si)} size={15} />
                      {sessionName(si)}
                      {checked && <Icon name="check" size={15} />}
                    </span>
                    <span className="session-summary">
                      <strong>{s.pages} {t('hal')}</strong>
                      {!checked && s.pages > 0 && (
                        <small>{t('halShort')} {fromPage}\u2013{toPage}</small>
                      )}
                    </span>
                    <Icon name={expanded ? 'chev-up' : 'chev-down'} size={17} />
                  </button>

                  {expanded && (
                    <div className="session-details">
                      <p>
                        {t('targetPages')} {fromPage}\u2013{toPage}
                      </p>
                      <div className="session-actions">
                        <Button size="sm" onClick={() => navigate(`/reader/${fromPage}`)}>
                          <Icon name="book" size={14} />
                          {t('read')}
                        </Button>
                        <Button variant="dark" size="sm" onClick={() => handleSessionClick(si)}>
                          <Icon name="check" size={14} />
                          {t('markComplete')}
                        </Button>
                      </div>
                    </div>
                  )}

                  {checked && (
                    <button
                      className="session-undo"
                      onClick={() => toggleSession(key)}
                      aria-label={t('undoSession', { name: sessionName(si) })}
                    >
                      {t('undo')}
                    </button>
                  )}
                </article>
              );
            })}
          </div>

          {/* Day navigation */}
          <div className="day-nav">
            <Button
              size="sm"
              disabled={selectedDay === 0}
              onClick={() => setSelectedDay(selectedDay - 1)}
            >
              <Icon name="chev-left" size={14} />
              {t('prev')}
            </Button>
            <Button
              size="sm"
              disabled={selectedDay >= totalDays - 1}
              onClick={() => setSelectedDay(selectedDay + 1)}
            >
              {t('next')}
              <Icon name="chev-right" size={14} />
            </Button>
          </div>
        </div>

        {/* Confirm modal */}
        {pendingConfirm && (
          <div className="backdrop" id="backdrop">
            <div className="sheet" role="dialog" aria-modal="true" aria-label={t('confirmSchedule')}>
              <div className="sheet-head">
                <h2>{t('markCompleteQ')}</h2>
                <Button className="icon-btn" onClick={handleCancelConfirm} aria-label={t('close')}>
                  <Icon name="x" size={18} />
                </Button>
              </div>
              <p>
                {t('completeSessionQ', {
                  name: sessionName(pendingConfirm.session),
                })}
              </p>
              <label className="remember-confirm">
                <input
                  type="checkbox"
                  id="skipConfirmCheckbox"
                  onChange={(e) => {
                    // Could store skip preference in state
                  }}
                />
                {t('dontAskAgain')}
              </label>
              <div className="flex mt20">
                <Button variant="dark" onClick={handleConfirmComplete}>
                  <Icon name="check" size={17} />
                  {t('yesComplete')}
                </Button>
                <Button onClick={handleCancelConfirm}>{t('cancel')}</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
