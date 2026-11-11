'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PROFILES } from '../../shared/data/profiles';
import { Button } from '../../shared/components/ui/Button';
import { Icon } from '../../shared/components/ui/Icon';
import { useAuth } from '../../shared/context/AuthContext';
import { useKhatmine } from '../../shared/context/KhatmineContext';
import type { ProfileId } from '../../shared/types';
import { getPagesPerDayEstimate } from '../../shared/domain/khatam';
import { CustomSlotEditor } from './CustomSlotEditor';
import {
  canProceedToStep2,
  canProceedToStep3,
  getDefaultCustomSlots,
} from './scheduleBuilder';
import { StepIndicator } from './StepIndicator';
import { WizardLayout } from './WizardLayout';

const GoogleGIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z"
    />
    <path
      fill="#34A853"
      d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z"
    />
    <path
      fill="#FBBC05"
      d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z"
    />
    <path
      fill="#EA4335"
      d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z"
    />
  </svg>
);

export const JadwalStep: React.FC = () => {
  const navigate = useNavigate();
  const { state, updateState, createPlan, lang, t } = useKhatmine();
  const { user, signIn, loading: authLoading, isDemo } = useAuth();
  const [signInError, setSignInError] = useState(false);
  const loginGateRef = useRef<HTMLDivElement>(null);
  const [showLoginGate, setShowLoginGate] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const loginTriggerRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!showLoginGate) return;
    loginTriggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    loginGateRef.current?.querySelector<HTMLButtonElement>('.google-btn')?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setShowLoginGate(false);
        return;
      }
      if (event.key !== 'Tab' || !loginGateRef.current) return;
      const buttons = loginGateRef.current.querySelectorAll<HTMLButtonElement>('button:not([disabled])');
      if (!buttons.length) {
        event.preventDefault();
        loginGateRef.current.focus();
        return;
      }
      if (event.shiftKey && document.activeElement === buttons[0]) {
        event.preventDefault();
        buttons[buttons.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === buttons[buttons.length - 1]) {
        event.preventDefault();
        buttons[0].focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      loginTriggerRef.current?.focus();
    };
  }, [showLoginGate]);

  const okStep2 = canProceedToStep2(state.total, state.current);
  const okStep3 = canProceedToStep3(state.mode, state.days, state.start, state.end);

  const ppdEst = getPagesPerDayEstimate(state);
  const estRounded = Math.round(ppdEst);

  useEffect(() => {
    if (!okStep2 || !okStep3) {
      navigate(okStep2 ? '/target' : '/posisi', { replace: true });
      return;
    }
    if (state.profile === 'custom' && state.custom.length === 0) {
      updateState({ custom: getDefaultCustomSlots(ppdEst) });
    }
  }, [okStep2, okStep3, state.profile, state.custom.length, ppdEst, updateState, navigate]);

  if (!okStep2 || !okStep3) return null;

  const handleSelectProfile = (profileId: ProfileId) => {
    if (profileId === 'custom' && state.custom.length === 0) {
      updateState({ profile: profileId, custom: getDefaultCustomSlots(ppdEst) });
    } else {
      updateState({ profile: profileId });
    }
  };

  const handleAdjustSlot = (index: number, delta: -1 | 1) => {
    const sum = state.custom.reduce((acc, s) => acc + s.pages, 0);
    const saldo = estRounded - sum;
    if (delta > 0 && saldo <= 0) return;
    const currentSlot = state.custom[index];
    if (!currentSlot) return;
    const nextPages = currentSlot.pages + delta;
    if (nextPages < 0) return;

    const updated = state.custom.map((s, idx) =>
      idx === index ? { ...s, pages: nextPages } : s
    );
    updateState({ custom: updated });
  };

  const customSum = state.custom.reduce((acc, s) => acc + s.pages, 0);
  const saldo = estRounded - customSum;
  const canCreate = state.profile !== 'custom' || saldo === 0;

  // Ref to track if we should createPlan after auth settles
  const pendingCreatePlanRef = useRef(false);

  useEffect(() => {
    if (pendingCreatePlanRef.current && !authLoading && (user || isDemo)) {
      pendingCreatePlanRef.current = false;
      createPlan();
      navigate('/dashboard');
    }
  }, [authLoading, user, isDemo, createPlan]);

  const handleGoogleSignIn = async () => {
    if (signingIn) return;
    setSigningIn(true);
    setSignInError(false);
    try {
      await signIn();
      // createPlan uses functional updater in context - captures latest state
      createPlan();
      navigate('/dashboard');
    } catch {
      setSignInError(true);
    } finally {
      setSigningIn(false);
    }
  };

  const handleCreateSchedule = () => {
    if (!canCreate) return;
    if (!authLoading && !user && !isDemo) {
      setShowLoginGate(true);
      return;
    }
    if (authLoading) {
      // Defer createPlan until auth settles
      pendingCreatePlanRef.current = true;
      return;
    }
    createPlan();
    navigate('/dashboard');
  };

  return (
    <WizardLayout stepIndex={2}>
      <StepIndicator currentStep={3} t={t} />
      <h1 className="ttl">{t('s3t')}</h1>
      <p className="lede">{t('s3d')}</p>

      <div className="opts">
        {PROFILES.map((p) => {
          const sub =
            p.id === 'custom'
              ? ''
              : p.slots.map((s) => `${s[0]} ${Math.round(s[1] * 100)}%`).join(' · ');

          return (
            <button
              key={p.id}
              type="button"
              className="opt"
              aria-pressed={state.profile === p.id}
              onClick={() => handleSelectProfile(p.id)}
            >
              <span className="p-ic">
                <Icon name={p.icon} size={17} />
              </span>
              <span className="ot">
                <b>{t(`p_${p.id}`)}</b>
                <span>{t(`d_${p.id}`)}</span>
                {sub && <small>{sub}</small>}
              </span>
            </button>
          );
        })}
      </div>

      {state.profile === 'custom' && (
        <CustomSlotEditor
          slots={state.custom}
          estimatedPagesPerDay={ppdEst}
          onAdjustSlot={handleAdjustSlot}
          t={t}
        />
      )}

      <div className="actions">
        <Button onClick={() => navigate('/target')}>
          <Icon name="arrow-left" size={14} />
          {t('back')}
        </Button>
        <Button variant="ink" disabled={!canCreate} onClick={handleCreateSchedule}>
          <Icon name="check" size={16} />
          {t('create')}
        </Button>
      </div>

      {showLoginGate && (
        <div
          ref={loginGateRef}
          className="login-gate"
          role="dialog"
          aria-modal="true"
          aria-labelledby="loginGateTitle"
          tabIndex={-1}
        >
          <button
            type="button"
            className="login-gate-backdrop"
            aria-label={t('cancel')}
            tabIndex={-1}
            onClick={() => setShowLoginGate(false)}
          />
          <div className="login-gate-card">
            {signInError && (
              <p className="login-gate-error" role="alert">
                {lang === 'en'
                  ? 'Sign-in failed. Please try again.'
                  : 'Gagal masuk. Silakan coba lagi.'}
              </p>
            )}
            <h2 id="loginGateTitle">{t('loginGateT')}</h2>
            <p>{t('loginGateD')}</p>
            <button
              type="button"
              className="google-btn"
              disabled={signingIn}
              aria-busy={signingIn}
              onClick={handleGoogleSignIn}
            >
              <GoogleGIcon />
              <span role="status" aria-live="polite">
                {signingIn
                  ? lang === 'en'
                    ? 'Signing in to Google…'
                    : 'Sedang masuk dengan Google…'
                  : t('signInGoogle')}
              </span>
            </button>
          </div>
        </div>
      )}
    </WizardLayout>
  );
};