# Host separation and deployment

Production target: **two public hostnames** and one private API origin.

| Host | Application | Build output / origin |
| --- | --- | --- |
| `domain.com` | `apps/site` Astro static | `apps/site/dist` via `scripts/serve-site.ts`, localhost:4322 |
| `app.domain.com` | `apps/client` Preact SPA | `apps/client/dist` via `scripts/serve-web.ts`, localhost:4321 |
| private | `apps/api` Bun API | localhost:4000, accessed through app's same-origin `/api/*` proxy |

Hostnames in documentation are placeholders, **not DNS records configured by this change**. Do not expose :4000, :4321 or :4322 to the Internet directly. Cloudflare Tunnel config remains unchanged until the actual hostnames and cutover are reviewed. Before switching, confirm service process/user, frontend builds, local health, Firebase authorized domains, TLS, API origin forwarding, fallback routing, CSP, geolocation, and rollback.

See `deploy/cloudflared-two-hosts.example.yml` for an illustrative config only.
