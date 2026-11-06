import React from 'react';
import { BrandLogo } from '../svg/BrandLogo';
import { CharFemale, CharMale, FooterBannerBg } from '../svg/FooterMascots';
import { Icon } from './Icon';

export interface FooterProfileCardProps {
  t: (key: string) => string;
  reveal?: boolean;
  appVariant?: boolean;
}

export const FooterProfileCard: React.FC<FooterProfileCardProps> = ({
  t,
  reveal = false,
  appVariant = false,
}) => {
  const year = new Date().getFullYear();

  return (
    <footer className="foot" id="contact">
      <div className="wrap foot-grid">
        <div className="foot-copy" {...(reveal ? { 'data-reveal': '' } : {})}>
          <h2>{t(appVariant ? 'contactT' : 'contact_title')}</h2>
          <p>{t(appVariant ? 'contactD' : 'contact_desc')}</p>
        </div>

        <div
          className="pcard"
          {...(reveal ? { 'data-reveal': '', style: { '--d': '.1s' } as React.CSSProperties } : {})}
        >
          <div className="banner">
            <FooterBannerBg />
            {appVariant ? (
              <span className="banner-wm" aria-hidden="true">
                <span>Khat</span>
                <span className="g">mine</span>
                <span className="o">.</span>
              </span>
            ) : (
              <span className="banner-wm" aria-hidden="true">
                Khatmine<span className="o">.</span>
              </span>
            )}
            <CharFemale />
            <CharMale />
          </div>

          <div
            className="avatar"
            style={
              appVariant
                ? ({ '--mark-a': 'var(--text)' } as React.CSSProperties)
                : undefined
            }
          >
            <BrandLogo
              height={28}
              smileColorVar={appVariant ? 'var(--spark)' : 'var(--mark-smile, var(--logo-yellow))'}
            />
          </div>

          <div className="p-row">
            <div>
              <p className="p-name">Khatmine</p>
              <p className="p-handle">@khatmine.app</p>
              <p className="p-bio">{t('tagline')}</p>
              <p className="p-tags">#khatam #mengaji</p>
            </div>
            <div className="p-actions">
              <a
                className="out"
                href="https://tiktok.com/@khatmine.app"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="video" size={18} />
                TikTok
              </a>
              <a
                className="out"
                href="https://instagram.com/khatmine.app"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="insta" size={18} />
                Instagram
              </a>
            </div>
          </div>
        </div>
      </div>

      <p className="legal">
        <span>&copy; {year} Khatmine</span>
        <i>{t('tagline')}</i>
      </p>
    </footer>
  );
};
