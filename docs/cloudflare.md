# Cloudflare Workers with bundled media

Use OpenNext and Cloudflare Static Assets. The user rejected separate storage requiring a card; that integration, binding and upload script have been removed. `wrangler.jsonc` declares only ASSETS and IMAGES. There is no bucket to create, placeholder storage name or self-service binding.

`npm run build` packages Next.js through OpenNext and then runs `media:bundle`. The final step validates repository media and copies publishable files into `.open-next/assets/media-content/`. The OpenNext config uses `build:next` internally to avoid recursion. Media never goes inside the Worker JavaScript bundle.

The latest main-branch log built correctly but failed during deployment because it referenced a nonexistent bucket. Removing that binding removes this dependency. A remote deployment still requires ordinary Cloudflare authentication and a public route. It has not been retried by this local change.

## Cloudflare Git build settings

| Setting | Command |
| --- | --- |
| Build | `npm run build` |
| Production Deploy | `npm run deploy` |
| Development-branch Preview | `npx wrangler preview` |

Use the directory containing package.json and wrangler.jsonc as the build root. `npm run preview` starts a local server on port 3201; it is not the Cloudflare CI Preview command. Include repository `media/` files in the reviewed commit so CI has the assets. Build failure is intentional if registered files are missing or modified without manifest updates.

The `previews` block configures IMAGES for branch previews. Media is already part of ASSETS and requires no additional binding. `workers_dev: false` and `preview_urls: false` retain the existing production routing policy; they do not disable the separate branch Previews service. Configure a real domain/route and SITE_URL for an authorized production release.

## Local checks

```sh
npm ci
npm run cf:typegen
npm run check
npm run build
npm run preview
```

No Cloudflare login or card is needed for local development/builds. `npm run dev:review` opens the first four unpublished topics locally; production never enables that review flag. The ten approved design illustrations are bundled, while production story/audio/video availability still depends on editorial/publication approval. See [media delivery](media.md).

OpenNext warns that Next.js Node.js proxy support is experimental. Keep checking the actual Worker runtime after framework upgrades. GitHub Actions validates and builds only. Do not push or deploy without explicit approval.

References: [Workers Builds commands](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/), [Preview bindings](https://developers.cloudflare.com/workers/previews/configuration/), [OpenNext setup](https://opennext.js.org/cloudflare/get-started), [static asset billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/).
