'use client';

import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../shared/components/ui/Button';
import { Icon } from '../../shared/components/ui/Icon';
import { SegmentedControl } from '../../shared/components/ui/SegmentedControl';
import { useKhatmine } from '../../shared/context/KhatmineContext';
import { getRangeDaysCount, getRemainingPages } from '../../shared/domain/khatam';
import { getLocaleCode } from '../../shared/utils/hijri';
import { DualModeCalendar } from './DualModeCalendar';
import {
  canProceedToStep2,
  canProceedToStep3,
} from './scheduleBuilder';
import { StepIndicator } from './StepIndicator';
import { WizardLayout } from './WizardLayout';

export const TargetStep: React.FC = () => {
  const navigate = useNavigate();
  const { state, updateState, lang, t } = useKhatmine();

  const okStep2 = canProceedToStep2(state.total, state.current);

  useEffect(() => {
    if (!okStep2) {
      navigate('/posisi', { replace: true });
    }
  }, [okStep2, navigate]);

  if (!okStep2) return null;

  const isDays = state.mode === 'days';
  const rem = getRemainingPages(state.total, state.current);
  const canNext = canProceedToStep3(state.mode, state.days, state.start, state.end);
  const locale = getLocaleCode(lang);

  const fmtDate = (iso: string | null) =>
    iso
      ? new Date(iso).toLocaleDateString(locale, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : t('pick');

  const handlePickDate = (picked: Date) => {
    const iso = picked.toISOString();
    if (
      state.rs === 'start' ||
      !state.start ||
      picked <= new Date(state.start)
    ) {
      updateState({ start: iso, end: null, rs: 'end' });
    } else {
      updateState({ end: iso, rs: 'start' });
    }
  };

  const renderInfo = () => {
    if (isDays) {
      const d = Number(state.days);
      if (!(d > 0)) return null;
      const p = rem / d;
      return (
        <>
          <strong>{p.toFixed(1)}</strong> {t('hd')} &middot;{' '}
          <strong>{(p / 20).toFixed(2)}</strong> {t('jd')}
        </>
      );
    }
    const n = getRangeDaysCount(state.start, state.end);
    if (!(n > 0)) return null;
    return (
      <>
        <strong>{n}</strong> {t('days')} &middot;{' '}
        <strong>{(rem / n).toFixed(1)}</strong> {t('hd')}
      </>
    );
  };

  return (
    <WizardLayout stepIndex={1}>
      <StepIndicator currentStep={2} t={t} />
      <h1 className="ttl">{t('s2t')}</h1>
      <p className="lede">{t('s2d')}</p>

      <SegmentedControl
        fullWidth
        style={{ marginBottom: 18 }}
        value={state.mode}
        onChange={(mode) => updateState({ mode })}
        options={[
          { value: 'days', label: t('bydays') },
          { value: 'range', label: t('bydate') },
        ]}
      />

      {isDays ? (
        <div className="field">
          <label className="lb" htmlFor="days">
            {t('daysq')}
          </label>
          <input
            id="days"
            className="input big"
            type="number"
            inputMode="numeric"
            min={1}
            placeholder="30"
            value={state.days}
            onChange={(e) => updateState({ days: e.currentTarget.value })}
          />
        </div>
      ) : (
        <>
          <div className="rtags">
            <div className={`rtag ${state.rs === 'start' ? 'on' : ''}`}>
              <small>{t('start').toUpperCase()}</small>
              <b>{fmtDate(state.start)}</b>
            </div>
            <Icon name="arrow-right" size={16} />
            <div className={`rtag ${state.rs === 'end' ? 'on' : ''}`}>
              <small>{t('end').toUpperCase()}</small>
              <b>{fmtDate(state.end)}</b>
            </div>
          </div>
          <p className="hint">{state.rs === 'start' ? t('clickS') : t('clickE')}</p>
          <DualModeCalendar
            lang={lang}
            startIso={state.start}
            endIso={state.end}
            onPickDate={handlePickDate}
            t={t}
          />
        </>
      )}

      <div className="info" id="info" style={{ marginTop: 12 }}>
        {renderInfo()}
      </div>

      <div className="actions">
        <Button onClick={() => navigate('/posisi')}>
          <Icon name="arrow-left" size={14} />
          {t('back')}
        </Button>
        <Button
          id="nx"
          variant="ink"
          disabled={!canNext}
          onClick={() => navigate('/jadwal')}
        >
          {t('next')}
          <Icon name="arrow-right" size={16} />
        </Button>
      </div>
    </WizardLayout>
  );
};
