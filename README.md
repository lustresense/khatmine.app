# Khatmine

Khatmine is an Astro 5 application with a React 19 client app (React Router) and server-side API endpoints rendered through Astro's server APIs. Deploy to **Vercel using `@astrojs/vercel`**. Do not deploy it as a static SPA or use the removed Netlify static-site configuration. Vercel builds with `npm run build`; the Vercel adapter emits the server output that serves Astro pages, server endpoints under `/api/*`, and framework assets.

## Requirements

- Node.js 20 or newer and npm.
- A PostgreSQL database reachable from both the deployment and the operator running migrations.
- A Firebase project configured for the application's production authentication.
- A Vercel project connected to this repository.

Production launch is blocked until valid production Firebase and PostgreSQL credentials, a production domain, and accurate privacy/terms content have been supplied. Do not use mock authentication, placeholder credentials, or demo checkout as production services. The Udin mock authentication is for local development only and must never be enabled in a deployed environment; Firebase is required for production. No legal policy page is published: the service operator must first supply verified legal entity/contact details, data controller and jurisdiction, data collected and purposes, processors/transfers, retention/deletion practices, user rights and contact process, cookies/analytics details, and terms covering eligibility, acceptable use, service availability, intellectual property, liability, dispute law/forum, and effective dates. Have qualified counsel review applicable policies before publication.

## Environment

Set these values in Vercel Project Settings → Environment Variables for every required deployment environment. Set corresponding values locally in `.env.local` (Astro loads `.env` files; `.env.local` overrides `.env.example` conventions). Use real credentials; never commit secrets.

| Variable | Required value/use |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection URI for the application and migrations. Use a least-privilege production database user. |
| `PGSSLMODE` | `verify-full` for a TLS connection with certificate/hostname verification. |
| `AUTH_MODE` | `firebase` on the server in production. Local development may use the mock Udin mode; never deploy it. |
| `FIREBASE_PROJECT_ID` | Exact Firebase project ID used to verify server-side identity tokens. |
| `SECRET_KEY` | Random secret of at least 32 characters for server-side user-secret derivation. |
| `PUBLIC_AUTH_MODE` | `firebase` for the production browser client. |
| `PUBLIC_FIREBASE_API_KEY` | Firebase web app API key. |
| `PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase web app auth domain. |
| `PUBLIC_FIREBASE_PROJECT_ID` | Same Firebase project ID as `FIREBASE_PROJECT_ID`. |
| `PUBLIC_FIREBASE_STORAGE_BUCKET` | Firebase web app storage bucket. |
| `PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase web app messaging sender ID. |
| `PUBLIC_FIREBASE_APP_ID` | Firebase web app app ID. |
| `PGSSLROOTCERT` | Optional PEM certificate contents for a private database CA. Literal `\n` sequences are normalized. |
| `PUBLIC_API_BASE_URL` | `/api` for the same-origin Astro API. |

The old `NEXT_PUBLIC_FIREBASE_*` and `NEXT_PUBLIC_API_BASE_URL` names are replaced by the `PUBLIC_*` equivalents above; Astro only embeds `PUBLIC_*` variables in browser bundles, so `PUBLIC_*` values are not secrets. Server-only names (`DATABASE_URL`, `PGSSLMODE`, `PGSSLROOTCERT`, `AUTH_MODE`, `FIREBASE_PROJECT_ID`, `SECRET_KEY`) are unchanged and must stay server-side. Configure the Firebase authorized domain for the actual deployment domain in Firebase Console. `PGSSLMODE=verify-full` requires a database endpoint with a publicly trusted certificate and a matching hostname. Do not weaken TLS verification to work around provider configuration; arrange a compatible database connection instead.

For local development, copy `.env.example` to `.env.local`, replace every example value with actual development credentials, then run:

```sh
npm install
npm run dev
```

`npm run dev` starts the Astro dev server (client app, server APIs, and HMR together). `npm run build` produces the Vercel server output and `npm run start` runs `astro preview` locally against that build. The Udin mock auth is enabled only through local configuration; production deployments must set `AUTH_MODE=firebase` and `PUBLIC_AUTH_MODE=firebase`.

## Server API endpoints

Server APIs live in `src/pages/api/` (Astro server endpoints, `prerender = false`, same-origin under `/api`):

| Endpoint | Methods | Purpose |
| --- | --- | --- |
| `/api/catalog` | GET | Catalog listing. |
| `/api/catalog/orders` | POST | Order submission against the demo catalog. |
| `/api/health` | GET | Database reachability probe (see health check semantics). |
| `/api/profile` | GET/PUT/POST/DELETE | User profile reads and updates. |
| `/api/progress` | GET/PUT/POST/DELETE | User progress reads and updates. |
| `/api/sync` | POST | Client data sync. |

## Database provisioning and migration

Provision PostgreSQL with network access from Vercel and the migration operator. Create the database and application role through the provider's supported process. Ensure the role can create/use the schema objects required by `backend/src/db/schema.sql`. Apply the schema before deploying code that uses it. The migration SQL uses `CREATE ... IF NOT EXISTS`; seed data is optional and not required for the migration to complete.

For a production migration, use a verified TLS connection. Set `PGSSLMODE` to `verify-full` (the default; hostname and certificate verification enabled). If the provider requires a private CA, set `PGSSLROOTCERT` to its PEM certificate contents; literal `\n` sequences are normalized. Export `DATABASE_URL`, `PGSSLMODE`, and optional `PGSSLROOTCERT` in the protected migration environment, then run:

```sh
npm ci
npm run db:migrate
```

Do not set `PGSSLMODE=disable` for production. Run migrations as an explicit release step for every schema change; do not rely on a Vercel build or serverless instance to migrate production data. `npm run db:setup` additionally seeds the demo catalog and should not be run as a substitute for reviewing production catalog contents.

## Vercel deployment

1. Provision PostgreSQL and Firebase. Confirm production credentials, TLS, Firebase authorized domain, and database network access.
2. Create/import a Vercel project for this repository using the Astro framework preset (or the `@astrojs/vercel` adapter output) and the repository root as the project root. Use the default `npm run build` build command; the adapter emits `.vercel/output` and no static `dist` publish directory or SPA fallback is required.
3. Add all required environment variables above to Vercel. Add `DATABASE_URL`, `PGSSLMODE`, and any other deployment secrets to the protected migration environment as well.
4. Run the database migration from a trusted operator environment using the production database credentials.
5. Deploy to a preview environment first. Verify pages and `/api/health`, then assign the production domain only after the launch prerequisites and product/legal review are complete.
6. After changing environment variables, redeploy so the build/runtime receives the updated configuration. Keep secrets out of logs and source control.

The `@astrojs/vercel` adapter is required for server-rendered pages and `/api/*` server endpoints. `vercel.json` only sets security headers; `/health` is not rewritten. The database check lives at **`/api/health`**.

## Health check semantics

`GET /api/health` returns HTTP 200 with `database: "connected"` only when a database query succeeds. Missing or unreachable database returns HTTP 503 with `status: "error"` and `database: "unavailable"`; the response does not include internal database error details. Treat any non-200 response as an unhealthy deployment. A successful health check confirms database reachability, not authentication readiness, legal readiness, or end-to-end product acceptance.

## Legal and commercial launch blockers

Do not publish invented privacy/terms claims or present demo catalog/order behavior as real fulfillment. Before enabling a real public launch, the operator must provide and verify the applicable company identity, support contact, service jurisdiction, privacy/data handling facts, complete terms, domain, and any real commercial fulfillment/payment arrangements. This repository does not establish a payment processor, shipping, or fulfillment service.
