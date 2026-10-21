import React from 'react';
import type { ProductItem } from '../../types';

interface BookSvgProps {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  rot?: number;
  children?: React.ReactNode;
}

const BookSvg: React.FC<BookSvgProps> = ({ x, y, w, h, color, rot = 0, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x="3" y="5" width={w} height={h} rx="8" fill="#000" opacity=".2" />
    <rect width={w} height={h} rx="8" fill={color} />
    <rect width="12" height={h} rx="6" fill="#000" opacity=".22" />
    <rect
      x="18"
      y="10"
      width={w - 28}
      height={h - 20}
      rx="5"
      fill="none"
      stroke="#F2C14E"
      strokeWidth="1.6"
    />
    <g transform={`translate(${w / 2 + 4} ${h / 2})`}>
      <rect
        x="-13"
        y="-13"
        width="26"
        height="26"
        fill="none"
        stroke="#F2C14E"
        strokeWidth="1.8"
      />
      <rect
        x="-13"
        y="-13"
        width="26"
        height="26"
        fill="none"
        stroke="#F2C14E"
        strokeWidth="1.8"
        transform="rotate(45)"
      />
    </g>
    {children}
  </g>
);

const RibbonSvg: React.FC<{ x: number; rot: number; color: string }> = ({ x, rot, color }) => (
  <g transform={`translate(${x} 30) rotate(${rot} 13 60)`}>
    <path
      d="M0 0H26V130L13 114L0 130Z"
      fill="#000"
      opacity=".18"
      transform="translate(3 5)"
    />
    <path d="M0 0H26V130L13 114L0 130Z" fill={color} />
  </g>
);

export const ProductArt: React.FC<{ product: ProductItem }> = ({ product }) => {
  const color = product.color || '#2F5A3B';

  const renderInner = () => {
    switch (product.type) {
      case 'book':
        return <BookSvg x={125} y={22} w={110} h={150} color={color} />;
      case 'tajwid':
        return (
          <BookSvg x={125} y={22} w={110} h={150} color={color}>
            <rect x="28" y="118" width="14" height="6" rx="3" fill="#E8873A" />
            <rect x="46" y="118" width="14" height="6" rx="3" fill="#8BAE5F" />
            <rect x="64" y="118" width="14" height="6" rx="3" fill="#4B8A50" />
          </BookSvg>
        );
      case 'pocket':
        return <BookSvg x={150} y={58} w={70} h={112} color={color} rot={-8} />;
      case 'set':
        return (
          <>
            <BookSvg x={95} y={40} w={88} h={128} color={color} rot={-6} />
            <BookSvg x={180} y={24} w={100} h={146} color="#2F5A3B" />
          </>
        );
      case 'thick':
        return (
          <>
            <BookSvg x={120} y={16} w={120} h={160} color={color} />
            <rect x="237" y="22" width="9" height="148" rx="3" style={{ fill: 'var(--il-page-left)' }} />
          </>
        );
      case 'rehal':
        return (
          <g transform="translate(180 108)">
            <path d="M-64 66 L8 -8 L22 4 L-50 78Z" fill="#7A5230" />
            <path d="M64 66 L-8 -8 L-22 4 L50 78Z" fill="#9A6B3E" />
            <path d="M-70 -62 L0 -50 L0 12 L-70 2Z" style={{ fill: 'var(--il-page-left)' }} />
            <path d="M70 -62 L0 -50 L0 12 L70 2Z" style={{ fill: 'var(--il-page-right)' }} />
            <path d="M0 -50 V12" style={{ stroke: 'var(--il-page-line)' }} strokeWidth="2" />
            <path
              d="M-58 -42h46M-58 -30h46M-58 -18h46M12 -42h46M12 -30h46M12 -18h46"
              style={{ stroke: 'var(--il-page-line)' }}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        );
      case 'bookmark':
        return (
          <>
            <RibbonSvg x={120} rot={-12} color="#E8873A" />
            <RibbonSvg x={167} rot={0} color="#F3F5DF" />
            <RibbonSvg x={214} rot={12} color="#3E7A47" />
          </>
        );
    }
  };

  return (
    <svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="360" height="200" fill="url(#mow)" />
      <ellipse cx="180" cy="195" rx="230" ry="90" className="il-mid" />
      <ellipse cx="184" cy="178" rx="84" ry="9" fill="#000" opacity=".16" />
      {renderInner()}
      <rect
        width="360"
        height="200"
        filter="url(#grain)"
        style={{ mixBlendMode: 'soft-light' }}
        opacity=".5"
      />
    </svg>
  );
};
