'use client';

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../shared/components/ui/Button';
import { ConfirmModal } from '../../shared/components/ui/ConfirmModal';
import { Icon } from '../../shared/components/ui/Icon';
import { SegmentedControl } from '../../shared/components/ui/SegmentedControl';
import { useAuth } from '../../shared/context/AuthContext';
import { useKhatmine } from '../../shared/context/KhatmineContext';
import { calculateProgress } from '../onboarding';

export const AccountPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    state,
    updateState,
    theme,
    setTheme,
    lang,
    setLang,
    resetPlan,
    syncStatus,
    triggerManualSync,
    manualSyncPending,
    t,
  } = useKhatmine();
  const { user, signIn, signOut } = useAuth();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const initial = (state.name || user?.displayName || 'K').trim().charAt(0).toUpperCase() || 'K';
  const r = state.result;
  const progress = r ? calculateProgress(r, state.checked) : null;

  const handleConfirmReset = () => {
    setConfirmResetOpen(false);
    resetPlan();
    navigate('/posisi');
  };

  const syncStatusLabel =
    syncStatus === 'synced'
      ? t('syncSynced')
      : syncStatus === 'syncing'
        ? t('syncSyncing')
        : syncStatus === 'error'
          ? t('syncError')
          : t('syncIdle');

  return (
    <section className="page rise">
      <div className="acct">
        <h1 className="ttl" style={{ marginBottom: 4 }}>
          {t('acctT')}
        </h1>

        <div className="card">
          <div className="prof">
            <div className="av">{initial}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <label className="lb" htmlFor="nm">
                {t('nameL')}
              </label>
              <input
                id="nm"
                className="input"
                maxLength={30}
                value={state.name}
                placeholder={t('namePh')}
                onChange={(e) => updateState({ name: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="card">
          <h3>{t('prefs')}</h3>
          <div className="set-row">
            <span className="l">
              <Icon name="palette" size={18} />
              {t('appear')}
            </span>
            <SegmentedControl
              value={theme}
              onChange={setTheme}
              options={[
                { value: 'light', label: t('light') },
                { value: 'dark', label: t('dark') },
              ]}
            />
          </div>
          <div className="set-row">
            <span className="l">
              <Icon name="globe" size={18} />
              {t('language')}
            </span>
            <SegmentedControl
              value={lang}
              onChange={setLang}
              options={[
                { value: 'id', label: 'ID' },
                { value: 'en', label: 'EN' },
              ]}
            />
          </div>
        </div>

        <div className="card">
          <h3>{t('planSec')}</h3>
          {r && progress ? (
            <>
              <div className="set-row">
                <span className="l">{state.kitab}</span>
                <span className="v">
                  {progress.pct}% &middot; {r.days} {t('days')}
                </span>
              </div>
              <div className="set-row">
                <Button onClick={() => setConfirmResetOpen(true)}>
                  <Icon name="reset" size={14} />
                  {t('resetPlan')}
                </Button>
              </div>
            </>
          ) : (
            <div className="set-row">
              <span className="v" style={{ textAlign: 'left' }}>
                {t('planNone')}
              </span>
              <Button size="sm" onClick={() => navigate('/posisi')}>
                {t('noPlanB')}
              </Button>
            </div>
          )}
        </div>

        <div className="card">
          <h3>{t('cloudSec')}</h3>
          {user ? (
            <>
              <div className="set-row">
                <span className="l">
                  <Icon name="user" size={18} />
                  {user.email}
                </span>
                <span className="v">{syncStatusLabel}</span>
              </div>
              <div className="set-row">
                <Button size="sm" onClick={triggerManualSync} disabled={manualSyncPending}>
                  {manualSyncPending ? t('syncSyncing') : t('syncNow')}
                </Button>
                <Button size="sm" onClick={() => signOut()}>
                  {t('signOut')}
                </Button>
              </div>
            </>
          ) : (
            <div className="set-row">
              <span className="v" style={{ textAlign: 'left' }}>
                {t('guestMode')}
              </span>
              <Button size="sm" variant="ink" onClick={() => signIn()}>
                {t('signInGoogle')}
              </Button>
            </div>
          )}
        </div>

        <div className="card">
          <h3>{t('supportSec')}</h3>
          <a
            className="set-row"
            href="https://trakteer.id/khatmine/tip"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="l">
              <Icon name="coffee" size={18} />
              {t('supportBtn')}
            </span>
            <Icon name="arrow-right" size={16} />
          </a>
          <a
            className="set-row"
            href="https://tiktok.com/@khatmine.app"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="l">
              <Icon name="video" size={18} />
              TikTok
            </span>
            <Icon name="arrow-right" size={16} />
          </a>
          <a
            className="set-row"
            href="https://instagram.com/khatmine.app"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="l">
              <Icon name="insta" size={18} />
              Instagram
            </span>
            <Icon name="arrow-right" size={16} />
          </a>
        </div>
      </div>

      <ConfirmModal
        open={confirmResetOpen}
        title={t('confT')}
        description={t('confD')}
        confirmLabel={t('yes')}
        cancelLabel={t('cancel')}
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </section>
  );
};
