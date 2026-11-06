import React from 'react';
import type { IconName } from '../../types';

export interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
}

export const Icon: React.FC<IconProps> = ({ name, size = 18, className = 'ic' }) => {
  const renderPaths = () => {
    switch (name) {
      case 'book':
        return <path d="M12 7v14M3 5.5C6 4 9 4.4 12 6v14c-3-1.6-6-2-9-.5zM21 5.5c-3-1.5-6-1.1-9 .5v14c3-1.6 6-2 9-.5z" />;
      case 'clock':
        return (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </>
        );
      case 'pin':
        return (
          <>
            <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.5" />
          </>
        );

      case 'sun':
        return (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </>
        );
      case 'moon':
        return <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />;
      case 'menu':
        return <path d="M4 6h16M4 12h16M4 18h16" />;
      case 'x':
        return <path d="M18 6 6 18M6 6l12 12" />;
      case 'arrow-right':
        return <path d="M5 12h14M12 5l7 7-7 7" />;
      case 'arrow-left':
        return <path d="M19 12H5M12 19l-7-7 7-7" />;
      case 'arrow-down':
        return <path d="M12 5v14M19 12l-7 7-7-7" />;
      case 'arrow-up-right':
        return <path d="M7 17 17 7M7 7h10v10" />;
      case 'chev-left':
        return <path d="m15 18-6-6 6-6" />;
      case 'chev-right':
        return <path d="m9 18 6-6-6-6" />;
      case 'chev-up':
        return <path d="m18 15-6-6-6 6" />;
      case 'chev-down':
        return <path d="m6 9 6 6 6-6" />;
      case 'check':
        return <path d="M20 6 9 17l-5-5" />;
      case 'plus':
        return <path d="M12 5v14M5 12h14" />;
      case 'minus':
        return <path d="M5 12h14" />;
      case 'reset':
        return <path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" />;
      case 'home':
        return <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" />;
      case 'cal':
        return (
          <>
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M16 3v4M8 3v4M3 10h18" />
          </>
        );
      case 'bag':
        return (
          <>
            <path d="M5 8h14l1 13H4L5 8z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
          </>
        );
      case 'user':
        return (
          <>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21a8 8 0 0 1 16 0" />
          </>
        );
      case 'cart':
        return (
          <>
            <circle cx="9" cy="20" r="1.5" />
            <circle cx="18" cy="20" r="1.5" />
            <path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 7H6" />
          </>
        );
      case 'coffee':
        return <path d="M4 8h13v7a6 6 0 0 1-12 0V8zm13 1h2a3 3 0 0 1 0 6h-2M3 22h16" />;
      case 'palette':
        return (
          <>
            <path d="M12 3a9 9 0 0 0 0 18h2a2 2 0 0 0 1-3.8 2 2 0 0 1 1-3.7h2a4 4 0 0 0 4-4A10 10 0 0 0 12 3z" />
            <circle cx="7" cy="11" r="1" />
            <circle cx="11" cy="7" r="1" />
            <circle cx="16" cy="8" r="1" />
          </>
        );
      case 'globe':
        return (
          <>
            <circle cx="12" cy="12" r="10" />
            <path d="M2 12h20M12 2a16 16 0 0 0 0 20M12 2a16 16 0 0 1 0 20" />
          </>
        );
      case 'grad':
        return (
          <>
            <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
            <path d="M6 12v5c3 3 9 3 12 0v-5" />
          </>
        );
      case 'brief':
        return (
          <>
            <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
          </>
        );
      case 'scale':
        return (
          <>
            <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
            <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
            <path d="M7 21h10" />
            <path d="M12 3v18" />
            <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
          </>
        );
      case 'cog':
        return (
          <>
            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
            <circle cx="12" cy="12" r="3" />
          </>
        );
      case 'video':
        return (
          <>
            <path d="m22 8-6 4 6 4V8Z" />
            <rect width="14" height="12" x="2" y="6" rx="2" ry="2" />
          </>
        );
      case 'insta':
        return (
          <>
            <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
          </>
        );
      case 'flag':
        return (
          <>
            <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
            <line x1="4" x2="4" y1="22" y2="15" />
          </>
        );
    }
  };

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {renderPaths()}
    </svg>
  );
};
