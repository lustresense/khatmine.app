# @khatmine/client

Frontend client dan mobile shell untuk Khatmine.

## Tech Stack
- **Framework:** Preact 10 (via `@preact/preset-vite`)
- **Routing:** React Router v7
- **Motion:** GSAP 3
- **Icons:** Lucide Preact
- **Mobile Native Bridge:** Capacitor 8 (Android dan iOS)
- **Styling:** CSS Modular + Design Tokens (`src/shared/styles/tokens.css`) dengan geometri pill 999px sejati

## Development
- Jalankan development server:
  ```sh
  bun run dev
  ```
- Build production dist:
  ```sh
  npm run build
  ```
- Sync ke native Android/iOS:
  ```sh
  bun run cap:sync
  ```
