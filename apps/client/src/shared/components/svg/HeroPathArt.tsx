import React from 'react';

const PTS: ReadonlyArray<readonly [number, number]> = [
  [110, 570],
  [205, 420],
  [345, 330],
  [345, 190],
  [408, 138],
];

const SEGS: readonly string[] = [
  'C130 520 150 470 205 420',
  'C260 372 330 395 345 330',
  'C360 262 290 240 345 190',
  'C372 165 395 150 408 138',
];

export interface HeroPathArtProps {
  /**
   * Reader position along the 5-point path:
   * 0 = start (Step 1 Posisi / 0%)
   * 1 = halfway-1 (Step 2 Target / Landing hero / 1-33%)
   * 2 = halfway-2 (Step 3 Jadwal / 34-66%)
   * 3 = near flag (67-99%)
   * 4 = finished at flag (100%)
   */
  stepIndex?: number;
  ariaLabel?: string;
}

export const HeroPathArt: React.FC<HeroPathArtProps> = ({
  stepIndex = 1,
  ariaLabel = 'Ilustrasi pembaca di tengah jalur menuju bendera khatam',
}) => {
  const k = Math.min(Math.max(Math.round(stepIndex), 0), 4);

  let donePath = '';
  let aheadPath = '';

  if (k > 0) {
    donePath = 'M110 570';
    for (let i = 0; i < k; i++) {
      donePath += ' ' + SEGS[i];
    }
  }
  if (k < 4) {
    aheadPath = `M${PTS[k][0]} ${PTS[k][1]}`;
    for (let i = k; i < 4; i++) {
      aheadPath += ' ' + SEGS[i];
    }
  }

  const px = PTS[k][0];
  const py = PTS[k][1] + (k === 4 ? 16 : 0);

  return (
    <svg
      viewBox="0 0 520 640"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={ariaLabel}
    >
      <defs>
        <pattern id="mow" width="110" height="110" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
          <rect width="110" height="110" className="il-base" />
          <rect width="55" height="110" className="il-base2" />
        </pattern>
        <radialGradient id="sand" cx="50%" cy="48%" r="62%">
          <stop offset="0" className="il-s0" />
          <stop offset="1" className="il-s1" />
        </radialGradient>
        <filter id="grain" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n" />
          <feColorMatrix in="n" type="saturate" values="0" />
        </filter>
      </defs>
      <rect width="520" height="640" fill="url(#mow)" />
      <circle cx="322" cy="376" r="262" className="il-mid" />

      {/* Bunker krem */}
      <path
        d="M-30 -20 H160 C196 58 150 150 66 168 C14 178 -30 152 -30 152 Z"
        className="il-sand"
      />
      <path
        d="M-30 520 C30 470 110 480 130 540 C146 590 100 660 40 668 H-30 Z"
        className="il-sand"
      />

      {/* Jalur sudah dibaca & akan datang */}
      {donePath && (
        <path
          d={donePath}
          fill="none"
          className="il-done"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray=".1 24"
        />
      )}
      {aheadPath && (
        <path
          d={aheadPath}
          fill="none"
          className="il-ahead"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray=".1 24"
        />
      )}

      {/* Cangkir teh */}
      <g transform="translate(172 296)">
        <circle cx="3" cy="5" r="21" fill="#000" opacity=".18" />
        <circle r="19" className="il-cream" />
        <circle r="13.5" style={{ fill: 'var(--il-tea)' }} />
        <path
          d="M17 -6 H25 a6 6 0 0 1 0 12 H17"
          fill="none"
          style={{ stroke: 'var(--il-cream)' }}
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>

      {/* Tasbih */}
      <g transform="translate(432 486)">
        <circle
          cx="3"
          cy="5"
          r="27"
          fill="none"
          stroke="#000"
          strokeOpacity=".16"
          strokeWidth="9"
          strokeDasharray=".1 10.5"
          strokeLinecap="round"
        />
        <circle
          r="27"
          fill="none"
          style={{ stroke: 'var(--il-cream)' }}
          strokeWidth="9"
          strokeDasharray=".1 10.5"
          strokeLinecap="round"
        />
        <path d="M0 30 l-3.5 24 h7 z" className="il-fig" />
      </g>

      {/* Bendera khatam */}
      <path d="M408 138 L348 160 L357 166 Z" fill="#000" opacity=".24" />
      <ellipse cx="408" cy="138" rx="12" ry="7.5" className="il-dark" />
      <line
        x1="408"
        y1="138"
        x2="408"
        y2="56"
        style={{ stroke: 'var(--il-cream)' }}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M409 56 L448 71 L409 86 Z" className="il-fig" />

      {/* Pembaca dengan transisi halus .reader */}
      <g className="reader" style={{ transform: `translate(${px}px, ${py}px)` }}>
        <ellipse
          cx="24"
          cy="22"
          rx="48"
          ry="27"
          transform="rotate(-24 24 22)"
          fill="#000"
          opacity=".2"
        />
        <ellipse cx="0" cy="4" rx="29" ry="15" transform="rotate(-22)" className="il-fig" />
        <path
          d="M-17 8 L8 26 M17 -1 L26 24"
          fill="none"
          style={{ stroke: 'var(--il-cream)' }}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <g transform="translate(22 32) rotate(-24)">
          <rect x="-24" y="-15" width="24" height="30" rx="3" fill="#F6F8E6" />
          <rect x="0" y="-15" width="24" height="30" rx="3" fill="#E7EBCB" />
          <path
            d="M-17 -7h11M-17 0h11M-17 7h11M6 -7h11M6 0h11M6 7h11"
            stroke="#A5B67E"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M-1.5 14v13l3-3 3 3V14z" className="il-fig" />
        </g>
        <circle cx="0" cy="-3" r="12.5" className="il-dark" />
      </g>

      <rect
        width="520"
        height="640"
        filter="url(#grain)"
        style={{ mixBlendMode: 'soft-light' }}
        opacity=".5"
      />
    </svg>
  );
};
