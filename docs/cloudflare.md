# Cloudflare Workers and R2

The project targets Cloudflare Workers using `@opennextjs/cloudflare`. It has no Vercel configuration. Production deployment and account provisioning are pending; no credentials are stored in this repository.

## Configuration

`wrangler.jsonc` declares the Worker entry `.open-next/worker.js`, static assets, a `WORKER_SELF_REFERENCE` service binding, the `MEDIA` R2 bucket binding and the `IMAGES` binding used by OpenNext image optimization. The configured bucket name is `manifesto-guide-media`. The bucket has not been created. `workers_dev` and preview URLs are disabled so publishing requires an intentional domain/route configuration.

`npm run build` runs OpenNext, whose explicit `buildCommand` runs `npm run build:next`. This produces both the Next.js application and `.open-next/worker.js`, assets and compiled config without recursion. Pages render per request for unique CSP nonces; there is no application ISR/cache storage dependency.

```sh
npm run cf:typegen
npm run build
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
6. Run `npm ci`, `npm run check`, `npm run build`, then `npm run deploy` when deployment is authorized.

## Cloudflare Git build settings

- Build command: `npm run build`
- Deploy command: `npm run deploy`
- Root directory: the repository directory containing `package.json` and `wrangler.jsonc`.

The 9 December failure occurred because the old `build` script ran only `next build`, leaving no compiled OpenNext config for deployment. The default build now includes that missing adapter step. Do not use `npm run build:next` as the Cloudflare build command. The dependency deprecation/install-script warnings in that log were not the failing step.

If the build succeeds but deployment reports a missing `previews` block, check the dashboard's Deploy command. `npx wrangler preview` invokes the separate beta Worker Previews service; it is not the production deployment command. Replace it with `npm run deploy`. Do not add preview resource bindings to solve this deployment-command error. The project's `npm run preview` is a local OpenNext runtime preview and also does not deploy the site.

The subsequent `previews.r2_buckets[0].bucket_name="<REPLACE_ME>"` error came from copying the beta preview template into `wrangler.jsonc`. That entire unused block has been removed. The normal `MEDIA` binding still requires a real `manifesto-guide-media` bucket at deployment time; creating an empty bucket and uploading media are separate steps. Local build success does not verify that remote bucket or a public route exists.

Moment Lark uses exported static pages in `out` and a custom `server/index.ts` Worker. This application uses the OpenNext-generated `.open-next/worker.js` and `.open-next/assets` instead. Keep its OpenNext runtime bindings; copying Moment Lark's entry point or asset directory would break this application's deployment.

Building is local and does not deploy. `deploy` uploads an already-built Worker and must only be run after explicit approval. Removing visible video draft labels does not change content/media publication flags, populate remote R2 or configure a public domain.

GitHub Actions only validates and builds. It does not deploy or require Cloudflare secrets.

References: [Cloudflare Next.js guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/), [OpenNext Cloudflare setup](https://opennext.js.org/cloudflare/get-started), [R2 Worker API](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/).
