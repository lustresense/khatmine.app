import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../shared/components/ui/Button';
import { Icon } from '../../shared/components/ui/Icon';
import { useKhatmine } from '../../shared/context/KhatmineContext';
import { calculateProgress } from '../../shared/domain/khatam';
import { getGreetingKey } from '../../shared/utils/hijri';
import { WizardLayout } from '../onboarding/WizardLayout';
import { HeroFocusCard } from './HeroFocusCard';
import { PrayerGlanceBanner } from './PrayerGlanceBanner';
import { ReadingJourneyStats } from './ReadingJourneyStats';
import { ResumeReadingCard } from './ResumeReadingCard';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, t } = useKhatmine();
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
  const currentNum = Number(state.current) || 0;
  const totalNum = Number(state.total) || 604;
  const readerPage = state.readerPage || 1;
  const city = state.demoCity || 'Jakarta';
  const name = state.name ? state.name.trim().split(' ')[0] : 'Ujang';

  return (
    <div className="k-page rise">
      <div className="k-topline">
        <div>
          <div className="k-overline">OVERVIEW</div>
          <h1 className="k-h1">Hai, {name}.</h1>
          <p className="k-muted">Lanjutkan dari tempat terakhir kamu berhenti.</p>
        </div>
        <span className="k-date">
          {new Date().toLocaleDateString('id-ID', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })}
        </span>
      </div>

      <HeroFocusCard
        result={r}
        current={currentNum}
      />

      <PrayerGlanceBanner city={city} />

      <ReadingJourneyStats
        progressPct={p.pct}
        planDays={r.days}
        lastPage={readerPage}
      />

      <ResumeReadingCard readerPage={readerPage} />

      <p className="k-sidehint">
        Prototipe. Progres contoh tersimpan di browser ini, waktu salat merupakan simulasi.
      </p>
    </div>
  );
};
