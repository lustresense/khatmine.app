# Two-host deployment rollout and rollback

**Status:** staged proposal; existing Cloudflare routes deliberately NOT changed.

## Preconditions

- Confirm actual root domain, `www` handling, and app subdomain.
- Verify Firebase authorized domains, secure OAuth redirect origin, database connectivity and DNS/TLS ownership.
- Maintain current production routes unchanged until new site and app host have been deployed and smoke-tested.
- Use `bun install` (dependency lock update reviewed separately); then `bun run build:site`, `bun run build:client`, `bun run test:api`, `bun run test:domain`, `bun run typecheck`.
- Verify no scraping assets appear in either static output, no secrets leak, and baseline mobile CTA route works.
- Run `bun run start:site` locally on 127.0.0.1:4322, `bun run start` app on 4321, and API on 4000.

## Cutover

1. Start new site as separate systemd service or isolated static host.
2. Keep app and private API processes separate; never expose API publicly.
3. Validate new root-domain site behind staging tunnel, including HTTPS, canonical, robots, and CTA link to app hostname.
4. Route app hostname to 4321 while preserving same-origin `/api/*` proxy, and verify login + account-scoped sync.
5. Apply production CSP, Permissions-Policy, cookies, origin settings per host. Test geolocation consent in the app and forbid it on the public site.
6. Only then update DNS/Tunnel ingress and monitor 4xx/5xx, latency, login redirects and progress sync.

## Rollback

Keep the previous Cloudflare Tunnel config, app process, and DNS values backed up. If login, API, or sync fails, revert hostname ingress and DNS to the prior working deployment; never roll back account data without a verified DB migration and backup.
