import React from 'react';

export type FeatureArtVariant = 'posisi' | 'target' | 'profil' | 'jadwal';

export const FeatureCardArt: React.FC<{ variant: FeatureArtVariant }> = ({ variant }) => {
  switch (variant) {
    case 'posisi':
      return (
        <svg viewBox="0 0 360 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="360" height="170" fill="url(#mow)" />
          <ellipse cx="190" cy="128" rx="200" ry="110" className="il-mid" />
          <path
            d="M26 144 C70 128 112 104 160 90"
            fill="none"
            className="il-done"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray=".1 20"
          />
          <path
            d="M160 90 C214 74 238 128 288 102 C312 90 326 70 336 46"
            fill="none"
            className="il-ahead"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray=".1 20"
          />
          <ellipse cx="166" cy="94" rx="12" ry="4" fill="#000" opacity=".2" />
          <path
            d="M160 90 C160 90 140 76 140 62 C140 51 149 43 160 43 C171 43 180 51 180 62 C180 76 160 90 160 90 Z"
            className="il-fig"
          />
          <circle cx="160" cy="62" r="7" className="il-cream" />
          <g transform="translate(40 128) rotate(-18)">
            <rect x="-20" y="-13" width="20" height="26" rx="3" style={{ fill: 'var(--il-page-left)' }} />
            <rect x="0" y="-13" width="20" height="26" rx="3" style={{ fill: 'var(--il-page-right)' }} />
            <path
              d="M-14 -6h9M-14 0h9M-14 6h9M5 -6h9M5 0h9M5 6h9"
              style={{ stroke: 'var(--il-page-line)' }}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
          <rect
            width="360"
            height="170"
            filter="url(#grain)"
            style={{ mixBlendMode: 'soft-light' }}
            opacity=".5"
          />
        </svg>
      );

    case 'target':
      return (
        <svg viewBox="0 0 360 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="360" height="170" fill="url(#mow)" />
          <ellipse cx="180" cy="150" rx="210" ry="110" className="il-mid" />
          <ellipse
            cx="186"
            cy="94"
            rx="86"
            ry="14"
            fill="#000"
            opacity=".16"
            transform="translate(0 66)"
          />
          <rect x="100" y="20" width="160" height="130" rx="16" className="il-cream" />
          <path
            d="M100 36 a16 16 0 0 1 16 -16 h128 a16 16 0 0 1 16 16 v18 h-160 z"
            className="il-dark"
          />
          <rect x="136" y="12" width="8" height="18" rx="4" className="il-cream" />
          <rect x="216" y="12" width="8" height="18" rx="4" className="il-cream" />
          <circle cx="122" cy="40" r="6" className="il-fig" />
          <path d="M242 30 A11 11 0 1 0 248 48 A8.5 8.5 0 1 1 242 30 Z" className="il-cream" />
          <g style={{ fill: 'var(--il-mid)' }}>
            <circle cx="124" cy="78" r="5" />
            <circle cx="152" cy="78" r="5" />
            <circle cx="180" cy="78" r="5" />
            <circle cx="208" cy="78" r="5" />
            <circle cx="236" cy="78" r="5" />
            <circle cx="124" cy="102" r="5" />
            <circle cx="152" cy="102" r="5" />
            <circle cx="180" cy="102" r="5" />
            <circle cx="236" cy="102" r="5" />
            <circle cx="124" cy="126" r="5" />
            <circle cx="152" cy="126" r="5" />
            <circle cx="180" cy="126" r="5" />
            <circle cx="208" cy="126" r="5" />
            <circle cx="236" cy="126" r="5" />
          </g>
          <circle cx="208" cy="102" r="12" className="il-fig" />
          <line
            x1="208"
            y1="102"
            x2="208"
            y2="86"
            style={{ stroke: 'var(--il-cream)' }}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path d="M208.5 86 L220 91 L208.5 96 Z" className="il-cream" />
          <rect
            width="360"
            height="170"
            filter="url(#grain)"
            style={{ mixBlendMode: 'soft-light' }}
            opacity=".5"
          />
        </svg>
      );

    case 'profil':
      return (
        <svg viewBox="0 0 360 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="360" height="170" fill="url(#mow)" />
          <ellipse cx="180" cy="170" rx="230" ry="120" className="il-mid" />
          <path
            d="M46 70 C110 14 250 14 314 70"
            fill="none"
            className="il-ahead"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray=".1 15"
            opacity=".8"
          />
          <circle cx="46" cy="72" r="13" className="il-fig" />
          <path d="M326 56 A15 15 0 1 0 330 82 A11.5 11.5 0 1 1 326 56 Z" className="il-cream" />
          <g className="il-cream">
            <rect x="74" y="104" width="34" height="46" rx="10" />
            <rect x="124" y="82" width="34" height="68" rx="10" />
            <rect x="174" y="96" width="34" height="54" rx="10" />
            <rect x="224" y="112" width="34" height="38" rx="10" />
            <rect x="274" y="74" width="34" height="76" rx="10" />
          </g>
          <g style={{ fill: 'var(--il-mid)' }} opacity=".9">
            <circle cx="91" cy="118" r="5" />
            <circle cx="141" cy="96" r="5" />
            <circle cx="191" cy="110" r="5" />
            <circle cx="241" cy="126" r="5" />
            <circle cx="291" cy="88" r="5" />
          </g>
          <rect
            width="360"
            height="170"
            filter="url(#grain)"
            style={{ mixBlendMode: 'soft-light' }}
            opacity=".5"
          />
        </svg>
      );

    case 'jadwal':
      return (
        <svg viewBox="0 0 360 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="360" height="170" fill="url(#mow)" />
          <ellipse cx="180" cy="170" rx="240" ry="130" className="il-mid" />
          <g>
            <rect x="70" y="18" width="220" height="30" rx="10" className="il-cream" />
            <rect x="70" y="56" width="220" height="30" rx="10" className="il-cream" />
            <rect x="70" y="94" width="220" height="30" rx="10" className="il-cream" />
            <rect x="78" y="25" width="16" height="16" rx="5" className="il-dark" />
            <path
              d="M82 33l3.4 3.4L91 29.6"
              fill="none"
              style={{ stroke: 'var(--il-cream)' }}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="78" y="63" width="16" height="16" rx="5" className="il-dark" />
            <path
              d="M82 71l3.4 3.4L91 67.6"
              fill="none"
              style={{ stroke: 'var(--il-cream)' }}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="79"
              y="102"
              width="14"
              height="14"
              rx="4.5"
              fill="none"
              style={{ stroke: 'var(--il-dark)' }}
              strokeWidth="2"
            />
            <rect x="106" y="29" width="104" height="8" rx="4" style={{ fill: 'var(--il-mid)' }} />
            <rect x="106" y="67" width="84" height="8" rx="4" style={{ fill: 'var(--il-mid)' }} />
            <rect x="106" y="105" width="94" height="8" rx="4" style={{ fill: 'var(--il-mid)' }} />
            <rect x="244" y="29" width="30" height="8" rx="4" style={{ fill: 'var(--il-sand-in)' }} />
            <rect x="244" y="67" width="30" height="8" rx="4" style={{ fill: 'var(--il-sand-in)' }} />
            <rect x="244" y="105" width="30" height="8" rx="4" style={{ fill: 'var(--il-sand-in)' }} />
          </g>
          <rect x="70" y="140" width="220" height="10" rx="5" fill="#000" opacity=".2" />
          <rect x="70" y="140" width="132" height="10" rx="5" className="il-fig" />
          <rect
            width="360"
            height="170"
            filter="url(#grain)"
            style={{ mixBlendMode: 'soft-light' }}
            opacity=".5"
          />
        </svg>
      );
  }
};
