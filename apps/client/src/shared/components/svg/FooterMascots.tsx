import React from 'react';
import { LOGO_PATHS } from './BrandLogo';

const MushafBook: React.FC = () => (
  <>
    <g>
      <rect x="212" y="276" width="14" height="124" rx="3" fill="#F4F6E2" />
    </g>
    <g>
      <rect x="80" y="272" width="140" height="130" rx="10" fill="#2F5A3B" />
      <path
        d="M90 272 H94 V402 H90 A10 10 0 0 1 80 392 V282 A10 10 0 0 1 90 272 Z"
        fill="#244A30"
      />
      <rect
        x="102"
        y="282"
        width="108"
        height="110"
        rx="6"
        fill="none"
        stroke="#F2C14E"
        strokeWidth="2"
      />
    </g>
    <g>
      <g transform="translate(117 296) scale(0.3695)">
        <path d={LOGO_PATHS.letters} fill="#F1F3DC" fillRule="evenodd" />
        <path d={LOGO_PATHS.dots} fill="#F1F3DC" />
        <path d={LOGO_PATHS.smile} fill="#E8873A" />
      </g>
    </g>
  </>
);

const MascotHands: React.FC<{ color: string }> = ({ color }) => (
  <g>
    <ellipse cx="78" cy="338" rx="16" ry="22" fill={color} />
    <ellipse cx="97" cy="324" rx="12" ry="7" fill={color} transform="rotate(-20 97 324)" />
    <ellipse cx="222" cy="338" rx="16" ry="22" fill={color} />
    <ellipse cx="203" cy="324" rx="12" ry="7" fill={color} transform="rotate(20 203 324)" />
  </g>
);

export const CharFemale: React.FC = () => (
  <svg
    className="char char-f"
    viewBox="0 0 300 360"
    preserveAspectRatio="xMidYMax meet"
    aria-hidden="true"
  >
    <g>
      <path d="M-10 360 C-10 262 60 238 150 238 C240 238 310 262 310 360 Z" fill="#9CC36F" />
    </g>
    <g>
      <path
        d="M60 150 C58 70 104 28 150 28 C196 28 242 70 240 150 C240 206 216 246 190 264 C170 277 130 277 110 264 C84 246 60 206 60 150 Z"
        fill="#E0782F"
      />
    </g>
    <g>
      <ellipse cx="150" cy="148" rx="54" ry="62" fill="#C7641E" />
    </g>
    <g>
      <ellipse cx="150" cy="148" rx="48" ry="56" fill="#9B6440" />
    </g>
    <g>
      <circle cx="118" cy="164" r="9" fill="#D9715E" opacity=".45" />
      <circle cx="182" cy="164" r="9" fill="#D9715E" opacity=".45" />
    </g>
    <g>
      <path
        d="M123 140 q9 -10 18 0 M159 140 q9 -10 18 0"
        fill="none"
        stroke="#2A1A12"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </g>
    <g>
      <path
        d="M148 154 q2 7 7 6"
        fill="none"
        stroke="#6E4128"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
    <g>
      <path d="M125 168 Q150 204 175 168 Z" fill="#FFFFFF" />
      <path
        d="M125 168 Q150 204 175 168"
        fill="none"
        stroke="#5A2A1E"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <MushafBook />
    <MascotHands color="#9B6440" />
  </svg>
);

export const CharMale: React.FC = () => (
  <svg
    className="char char-m"
    viewBox="0 0 300 360"
    preserveAspectRatio="xMidYMax meet"
    aria-hidden="true"
  >
    <g>
      <path d="M-10 360 C-10 262 60 238 150 238 C240 238 310 262 310 360 Z" fill="#E6ECD0" />
    </g>
    <g>
      <path d="M126 200 h48 v44 h-48 z" fill="#99633A" />
    </g>
    <g>
      <path d="M118 240 Q150 270 182 240 L190 256 Q150 290 110 256 Z" fill="#CBD8AC" />
    </g>
    <g>
      <ellipse cx="99" cy="148" rx="8" ry="12" fill="#B07448" />
      <ellipse cx="201" cy="148" rx="8" ry="12" fill="#B07448" />
    </g>
    <g>
      <ellipse cx="150" cy="142" rx="50" ry="58" fill="#B07448" />
    </g>
    <g>
      <path
        d="M100 150 C98 198 124 216 150 216 C176 216 202 198 200 150 C192 172 176 176 150 176 C124 176 108 172 100 150 Z"
        fill="#3A2318"
      />
    </g>
    <g>
      <circle cx="116" cy="160" r="9" fill="#D9715E" opacity=".4" />
      <circle cx="184" cy="160" r="9" fill="#D9715E" opacity=".4" />
    </g>
    <g>
      <path
        d="M118 124 q12 -7 24 0 M158 124 q12 -7 24 0"
        fill="none"
        stroke="#3A2318"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </g>
    <g>
      <path
        d="M121 140 q9 -10 18 0 M161 140 q9 -10 18 0"
        fill="none"
        stroke="#2A1A12"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </g>
    <g>
      <path
        d="M148 152 q2 7 7 6"
        fill="none"
        stroke="#6E4128"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
    <g>
      <path d="M127 183 Q150 211 173 183 Z" fill="#FFFFFF" />
      <path
        d="M127 183 Q150 211 173 183"
        fill="none"
        stroke="#5A2A1E"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <g>
      <path d="M97 112 Q92 138 100 160 L108 156 Q104 134 106 114 Z" fill="#3A2318" />
      <path d="M203 112 Q208 138 200 160 L192 156 Q196 134 194 114 Z" fill="#3A2318" />
    </g>
    <g>
      <path d="M96 112 L103 56 Q150 42 197 56 L204 112 Q150 98 96 112 Z" fill="#25282B" />
      <path
        d="M98 104 Q150 90 202 104"
        fill="none"
        stroke="#4A5049"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </g>
    <MushafBook />
    <MascotHands color="#B07448" />
  </svg>
);

export const FooterBannerBg: React.FC = () => (
  <svg
    className="banner-bg"
    viewBox="0 0 1000 360"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <rect width="1000" height="360" fill="url(#hizb)" />
    <g className="trail">
      <path
        d="M-10 336 C130 336 190 262 320 272 C440 282 500 214 590 150 C606 138 614 118 620 100"
        fill="none"
        stroke="#B9D98E"
        strokeOpacity=".6"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray=".1 20"
      />
      <ellipse cx="620" cy="102" rx="11" ry="6.5" fill="#0E1510" opacity=".7" />
      <line
        x1="620"
        y1="102"
        x2="620"
        y2="44"
        stroke="#F1F3DC"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M621 44 L656 57 L621 70 Z" fill="#E8873A" />
    </g>
  </svg>
);
