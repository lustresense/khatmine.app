'use client';

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../shared/components/ui/Button';
import { Icon } from '../../shared/components/ui/Icon';
import { useKhatmine } from '../../shared/context/KhatmineContext';
import { getRemainingPages } from '../../shared/domain/khatam';
import { canProceedToStep2 } from './scheduleBuilder';
import { StepIndicator } from './StepIndicator';
import { WizardLayout } from './WizardLayout';

export const PosisiStep: React.FC = () => {
  const navigate = useNavigate();
  const { state, updateState, t } = useKhatmine();

  const canNext = canProceedToStep2(state.total, state.current);
  const rem = getRemainingPages(state.total, state.current);

  return (
    <WizardLayout stepIndex={0}>
      <StepIndicator currentStep={1} t={t} />
      <h1 className="ttl">{t('s1t')}</h1>
      <p className="lede">{t('s1d')}</p>

      <div className="field">
        <label className="lb" htmlFor="kitab">
          {t('kitab')}
        </label>
        <input
          id="kitab"
          className="input"
          value={state.kitab}
          onChange={(e) => updateState({ kitab: e.currentTarget.value })}
          placeholder="Al-Qur'an"
        />
      </div>

      <div className="row">
        <div className="field">
          <label className="lb" htmlFor="total">
            {t('total')}
          </label>
          <input
            id="total"
            className="input"
            type="number"
            inputMode="numeric"
            min={1}
            value={state.total}
            onChange={(e) => updateState({ total: e.currentTarget.value })}
          />
        </div>
        <div className="field">
          <label className="lb" htmlFor="cur">
            {t('cur')}
          </label>
          <input
            id="cur"
            className="input"
            type="number"
            inputMode="numeric"
            min={0}
            value={state.current}
            onChange={(e) => updateState({ current: e.currentTarget.value })}
          />
        </div>
      </div>

      <div className="info" id="info">
        {canNext ? (
          <>
            <strong>{rem}</strong> {t('remain')} &middot; {(rem / 20).toFixed(1)} {t('juz')}
          </>
        ) : null}
      </div>

      <div className="actions">
        <Button
          id="nx"
          variant="ink"
          disabled={!canNext}
          onClick={() => navigate('/target')}
        >
          {t('next')}
          <Icon name="arrow-right" size={16} />
        </Button>
      </div>
    </WizardLayout>
  );
};
