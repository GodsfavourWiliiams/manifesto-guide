# Cloudflare Workers and R2

The project targets Cloudflare Workers using `@opennextjs/cloudflare`. It has no Vercel configuration. Production deployment and account provisioning are pending; no credentials are stored in this repository.

## Configuration

`wrangler.jsonc` declares the Worker entry `.open-next/worker.js`, static assets, a `WORKER_SELF_REFERENCE` service binding, the `MEDIA` R2 bucket binding and the `IMAGES` binding used by OpenNext image optimization. The configured bucket name is `manifesto-guide-media`. The bucket has not been created. `workers_dev` and preview URLs are disabled so publishing requires an intentional domain/route configuration.

`open-next.config.ts` uses the adapter defaults. Pages render per request for unique CSP nonces; there is no application ISR/cache storage dependency. Media uses its own bounded cache headers. No content database is required.

```sh
npm run cf:typegen
npm run build:worker
npm run preview
```

Use `npm run dev` for Next.js development with Cloudflare bindings initialized locally, and Worker preview to check the actual runtime bundle. Neither command uploads media or creates remote resources.

Production builds explicitly use Next.js Webpack. Turbopack production compilation hit a local compiler socket failure during setup. OpenNext currently reports Next.js Node.js proxy/middleware support as experimental; the nonce proxy must be included in Worker runtime checks when updating Next.js or OpenNext.

## Before an authorized production deployment

1. Confirm the Cloudflare account and real domain, then authenticate Wrangler locally or use a least-privilege CI token. Never commit credentials.
2. Create/configure the R2 bucket and ensure the named Worker service binding matches this Worker. Keep media access through the application's allowlisted route; do not make the whole staging bucket publicly browsable.
3. Supply approved media under `.media-source/`, verify checksums with `npm run media:upload`, and upload intentionally with `npm run media:upload -- --remote`.
4. Configure a domain/route, set `SITE_URL` to its HTTPS origin, and rerun `npm run cf:typegen` after binding changes. `SITE_URL` must be available to both the build environment and Worker runtime when metadata is built/rendered.
5. Complete source review, Stitch implementation and runtime QA. Enable search indexing only as part of launch, updating both metadata and robots together.
6. Run `npm ci`, `npm run check`, `npm run build:worker`, then `npm run deploy` when deployment is authorized.

GitHub Actions only validates and builds. It does not deploy or require Cloudflare secrets.

References: [Cloudflare Next.js guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/), [OpenNext Cloudflare setup](https://opennext.js.org/cloudflare/get-started), [R2 Worker API](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/).
