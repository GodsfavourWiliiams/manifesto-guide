# Cloudflare Workers and R2

The project targets Cloudflare Workers using `@opennextjs/cloudflare`. It has no Vercel configuration. Production deployment and account provisioning are pending; no credentials are stored in this repository.

## Configuration

`wrangler.jsonc` declares the Worker entry `.open-next/worker.js`, static assets, the production `MEDIA` R2 bucket binding and the `IMAGES` binding used by OpenNext image optimization. The configured production bucket name is `manifesto-guide-media`; remote provisioning has not been verified. There is no self-service binding: this application does not use ISR, revalidation queues or `res.revalidate()`.

The `previews` block explicitly configures `IMAGES`. It intentionally omits `MEDIA` while remote media storage is postponed. Branch Previews do not inherit the production R2 binding, so the interface can be reviewed without creating a bucket or connecting production resources. Hosted R2 illustrations, audio and video remain unavailable. Publication gates still apply; branch Previews do not enable the local-only editorial review switch.

`workers_dev: false` and `preview_urls: false` disable the production workers.dev address and Worker Version URLs. They do not disable the separate branch Previews service used by `wrangler preview`.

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
2. Create/configure the R2 bucket. Keep media access through the application's allowlisted route; do not make the whole staging bucket publicly browsable.
3. Supply approved media under `.media-source/`, verify checksums with `npm run media:upload`, and upload intentionally with `npm run media:upload -- --remote`.
4. Configure a domain/route, set `SITE_URL` to its HTTPS origin, and rerun `npm run cf:typegen` after binding changes. `SITE_URL` must be available to both the build environment and Worker runtime when metadata is built/rendered.
5. Complete source review, Stitch implementation and runtime QA. Enable search indexing only as part of launch, updating both metadata and robots together.
6. Run `npm ci`, `npm run check`, `npm run build`, then `npm run deploy` when deployment is authorized.

## Cloudflare Git build settings

For development-branch previews (the current workflow):

- Build command: `npm run build`
- Preview command / non-production branch command: `npx wrangler preview`
- Root directory: the repository directory containing `package.json` and `wrangler.jsonc`.

Cloudflare stores Preview and production Deploy commands separately. A development-branch build uses the Preview command even if its log calls it the "deploy command". Do not change it to `npm run deploy`: that command publishes the production Worker. The repository's `npm run preview` starts a local server and is also not the CI Preview command.

For an eventual authorized production release, the production Deploy command is `npm run deploy`; it also needs the real R2 bucket and public route configured.

The first 9 December failure came from running only `next build`; the build now includes OpenNext packaging. Later failures came from the missing `previews` block and then its literal `<REPLACE_ME>` bucket name. The current preview configuration contains no placeholder or R2 requirement. Wrangler may warn that production `MEDIA` is absent from the Preview; that omission is intentional until a preview bucket is connected. The dependency warnings in the logs were not the failing step.

Moment Lark uses exported static pages in `out` and a custom `server/index.ts` Worker. This application uses the OpenNext-generated `.open-next/worker.js` and `.open-next/assets` instead. Keep its OpenNext runtime bindings; copying Moment Lark's entry point or asset directory would break this application's deployment.

Building is local and does not deploy. `deploy` uploads an already-built Worker and must only be run after explicit approval. Removing visible video draft labels does not change content/media publication flags, populate remote R2 or configure a public domain.

GitHub Actions only validates and builds. It does not deploy or require Cloudflare secrets.

References: [Workers Builds commands](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/), [Preview bindings](https://developers.cloudflare.com/workers/previews/configuration/), [OpenNext Cloudflare setup](https://opennext.js.org/cloudflare/get-started), [R2 Worker API](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/).
