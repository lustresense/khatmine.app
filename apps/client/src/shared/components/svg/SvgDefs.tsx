import React from 'react';

/**
 * Global hidden SVG definitions (#mow, #sand, #grain, #hizb)
 * Mounted once at root App.tsx so all illustrations across Landing, Wizard, Dashboard, and Store
 * can reference url(#mow), url(#sand), url(#grain), and url(#hizb) without duplication or breakage.
 */
export const SvgDefs: React.FC = () => {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden', pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="mow"
          width="110"
          height="110"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-24)"
        >
          <rect width="110" height="110" className="il-base" />
          <rect width="55" height="110" className="il-base2" />
        </pattern>
        <radialGradient id="sand" cx="50%" cy="48%" r="62%">
          <stop offset="0" className="il-s0" />
          <stop offset="1" className="il-s1" />
        </radialGradient>
        <filter
          id="grain"
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".9"
            numOctaves={2}
            seed={4}
            result="n"
          />
          <feColorMatrix in="n" type="saturate" values="0" />
        </filter>
        <pattern id="hizb" width="72" height="72" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="#B9D98E" strokeOpacity=".11" strokeWidth="1.6">
            <rect x="16" y="16" width="40" height="40" />
            <rect x="16" y="16" width="40" height="40" transform="rotate(45 36 36)" />
          </g>
        </pattern>
      </defs>
    </svg>
  );
};
