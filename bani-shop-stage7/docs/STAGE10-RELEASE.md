# Stage 10 — QA and release readiness

## Included checks

Run `npm run check` (or `npm test`) to check server-side JavaScript syntax and confirm the key storefront/API integration markers are present.

## Required deployment checks (not claimable from a local ZIP)

- Provision PostgreSQL, set `DATABASE_URL`, and run `npm run db:init`.
- Seed products and coupons; verify stock and coupon edge cases against the live database.
- Set a production `CORS_ORIGINS`, HTTPS reverse proxy, `TRUST_PROXY` only when appropriate, and secure secret storage.
- Configure a real AI provider key in the server environment; without it, the assistant uses catalog keyword matching.
- Add actual per-product GLB/USDZ assets and test AR on supported mobile devices.
- Select and configure a real payment provider, then complete provider-side callback verification tests before enabling payment.
- Run browser checkout tests, accessibility checks, mobile layout checks, backup/restore, logging, and monitoring.

## Release status

This package is a deployment candidate, not a claim of production launch. No live database, payment gateway, AI key, hosting account, or physical AR device was available to verify in this build environment. Keep live payments disabled until all payment verification checks pass.
