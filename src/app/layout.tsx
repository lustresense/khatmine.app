import React from 'react';
import '../shared/styles/tokens.css';
import { AppProviders } from './providers';

export const metadata = {
  title: 'Khatmine - Khatam Planner',
  description:
    'Khatmine - Khatam Planner. Jadwalkan khatam kamu, mulai dari titik mana pun kamu berdiri sekarang.',
};

const THEME_INIT_SCRIPT = `
(function () {
  var th = null, lg = 'id';
  try {
    th = localStorage.getItem('khatmine-theme') || localStorage.getItem('khatmine_theme');
    lg = localStorage.getItem('khatmine-lang') || localStorage.getItem('khatmine_lang') || 'id';
  } catch (e) {}
  if (th !== 'light' && th !== 'dark') {
    th = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  }
  document.documentElement.setAttribute('data-theme', th);
  document.documentElement.classList.add('js');
  document.documentElement.lang = lg === 'en' ? 'en' : 'id';
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" data-theme="light" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
