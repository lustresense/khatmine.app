'use client';

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ProductArt } from '../../shared/components/svg/ProductArt';
import { Button } from '../../shared/components/ui/Button';
import { Icon } from '../../shared/components/ui/Icon';
import { VersePanel } from '../../shared/components/ui/VersePanel';
import { useKhatmine } from '../../shared/context/KhatmineContext';
import { getProfileById } from '../../shared/data/profiles';
import {
  formatCurrencyRp,
  getGreetingKey,
  getLocaleCode,
  gToH,
  HIJRI_MONTHS,
} from '../../shared/utils/hijri';
import {
  calculateProgress,
  getArtStepFromPct,
  getTodayIndex,
  isSessionChecked,
  WizardLayout,
} from '../onboarding';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, catalog, toggleSession, lang, t } = useKhatmine();

  const greetText = t(getGreetingKey());

  if (!state.result) {
    return (
      <WizardLayout stepIndex={0}>
        <p className="kicker">{greetText}</p>
        <h1 className="ttl">{t('noPlanT')}</h1>
        <p className="lede">{t('noPlanD')}</p>
        <div className="actions">
          <Button variant="ink" onClick={() => navigate('/posisi')}>
            {t('noPlanB')}
            <Icon name="arrow-right" size={16} />
          </Button>
        </div>
      </WizardLayout>
    );
  }

  const r = state.result;
  const p = calculateProgress(r, state.checked);
  const rawIdx = getTodayIndex(r);
  const isTodayInPlan = rawIdx >= 0 && rawIdx < r.days;
  const idx = isTodayInPlan ? rawIdx : -1;
  const todayDay = isTodayInPlan ? r.schedule[rawIdx] : null;
  const locale = getLocaleCode(lang);

  const statusText =
    rawIdx < 0
      ? t('upcoming', {
          d: new Date(r.start).toLocaleDateString(locale, {
            day: 'numeric',
            month: 'long',
          }),
        })
      : rawIdx >= r.days
        ? t('over')
        : t('dayOf', { i: idx + 1, n: r.days });

  const isFinished = p.total > 0 && p.done === p.total;
  const startDate = new Date(r.start);
  const endDate = new Date(r.end);
  const startHijri = gToH(
    startDate.getFullYear(),
    startDate.getMonth() + 1,
    startDate.getDate()
  );
  const endHijri = gToH(
    endDate.getFullYear(),
    endDate.getMonth() + 1,
    endDate.getDate()
  );
  const prof = getProfileById(r.profile);
  const daysLeft = Math.max(0, r.days - Math.max(0, rawIdx));
  const featuredProduct = catalog[new Date().getDate() % catalog.length] || catalog[0];

  const kickerText = `${t('salam').toUpperCase()}${
    state.name ? `, ${state.name.toUpperCase()}` : ''
  } · ${greetText.toUpperCase()}`;

  return (
    <>
      <WizardLayout stepIndex={getArtStepFromPct(p.pct)}>
        <p className="kicker">{kickerText}</p>
        <h1 className="wm sm">
          {todayDay ? <>Hal. {todayDay.ps}&ndash;{todayDay.pe}</> : statusText}
        </h1>
        <p className="rsub">
          {todayDay ? <>{t('todayT')}: <b>{todayDay.dp} {t('pagesW')}</b></> : statusText}
          <span className="kp">{statusText}</span>
        </p>

        {todayDay && <div className="chips" style={{ marginTop: 18 }}>
          {todayDay.sessions.map((ss) => {
            if (ss.pages === 0) return null;
            const key = `${idx}_${ss.name}`;
            const ok = isSessionChecked(state.checked, key, ss.pages);
            return (
              <button
                key={key}
                type="button"
                className="chip"
                aria-pressed={ok}
                onClick={() => toggleSession(key)}
              >
                {ok && <Icon name="check" size={13} />}
                {ss.name} &middot; {ss.pages}
              </button>
            );
          })}
        </div>}

        <div className="pgbox">
          <div className="pg-h">
            <b>{t('overall')}</b>
            <span className="pct">{p.pct}%</span>
          </div>
          <div
            className="bar"
            role="progressbar"
            aria-label={t('overall')}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={p.pct}
            aria-valuetext={`${p.pct}%`}
          >
            <i aria-hidden="true" style={{ width: `${p.pct}%` }} />
          </div>
          <p className="hint" style={{ textAlign: 'left' }}>
            {t('sdone', { d: p.sDone, t: p.sTot })}
          </p>
          {isFinished && <p className="done-msg">{t('done')}</p>}
          <div className="tools-row">
            <Button variant="ink" onClick={() => navigate('/schedule')}>
              <Icon name="cal" size={16} />
              {t('allS')}
            </Button>
          </div>
        </div>
      </WizardLayout>

      <section className="sec">
        <div className="wrap">
          <div className="bento">
            <div className="card stat">
              <b>{p.total - p.done}</b>
              <span>{t('left1')}</span>
            </div>
            <div className="card stat">
              <b>{daysLeft}</b>
              <span>{t('left2')}</span>
            </div>
            <div className="card stat">
              <b>{r.ppd.toFixed(1)}</b>
              <span>{t('left3')}</span>
            </div>
            <div className="card stat">
              <b>{(r.ppd / 20).toFixed(2)}</b>
              <span>{t('left4')}</span>
            </div>
          </div>

          <div className="two">
            <div className="card">
              <h3>
                <span className="p-ic">
                  <Icon name={prof.icon} size={17} />
                </span>
                {t('planT')}
              </h3>
              <div className="crow plain">
                <span className="n">{state.kitab}</span>
                <span className="v">{t(`p_${prof.id}`)}</span>
              </div>
              <div className="crow plain">
                <span className="n">
                  {startDate.toLocaleDateString(locale, { day: 'numeric', month: 'short' })} &ndash;{' '}
                  {endDate.toLocaleDateString(locale, {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
                <span className="v">
                  {r.days} {t('days')}
                </span>
              </div>
              <div className="crow plain">
                <span className="n" style={{ fontWeight: 400, color: 'var(--text-2)' }}>
                  {startHijri.day} {HIJRI_MONTHS[startHijri.month - 1]} &ndash; {endHijri.day}{' '}
                  {HIJRI_MONTHS[endHijri.month - 1]} {endHijri.year} H
                </span>
              </div>
            </div>

            {featuredProduct && (
              <div className="card">
                <h3>{t('storeHi')}</h3>
                <div className="prod-art" style={{ marginBottom: 8 }}>
                  <ProductArt product={featuredProduct} />
                </div>
                <b style={{ fontSize: 15 }}>{featuredProduct.n}</b>
                <span className="price">{formatCurrencyRp(featuredProduct.price)}</span>
                <div className="tools-row" style={{ marginTop: 10 }}>
                  <Button size="sm" onClick={() => navigate('/store')}>
                    {t('storeGo')}
                    <Icon name="arrow-right" size={14} />
                  </Button>
                </div>
              </div>
            )}
          </div>

          <VersePanel quote={t('hadith')} source={t('hadithSrc')} />
        </div>
      </section>
    </>
  );
};
