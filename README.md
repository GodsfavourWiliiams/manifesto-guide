# Manifesto Guide

Independent Next.js application for an illustrated guide to Peter Obi's manifesto. This repository is separate from [manifesto-videos](https://github.com/GodsfavourWiliiams/manifesto-videos), which produces the videos.

**Continuing on another laptop:** start with [the current handoff](docs/continuation.md) and [the multilingual production plan](docs/languages.md). Uncommitted changes and ignored media do not travel with a Git clone.

**Current phase: local review on `feat/manifesto-experience`.** The first four topics have 31 connected Read, Listen and Watch scenes. The homepage and reusable interfaces follow the supplied HTML exports and subsequent UI requests. AI answers, translations, public content approval remains pending.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3200. Remotion uses port 3100 independently. No sibling checkout is required to install, validate, build, or run this application.

Delivery files live in the repository's `public/media/` folder. Run `npm run dev:review` to inspect unpublished first-four-topic content locally at `127.0.0.1:3200`. No storage account, card, upload or seeding step is needed. `npm run media:validate` checks every file's size and hash. `npm run build` includes public files normally; there is no separate media packaging step. See [media delivery](docs/media.md).

```sh
npm run check
npm run build
npm run preview
```

The Worker preview uses port 3201. Wrangler needs permission to write its normal local logs and open development sockets. No Cloudflare account is needed for local builds. See [Cloudflare setup](docs/cloudflare.md) before deploying or uploading remotely.

## Included foundation

- Next.js App Router, TypeScript, Tailwind CSS, OpenNext and Wrangler.
- Motion, GSAP/ScrollTrigger, GSAP React integration, Lenis and Lottie React; a site-wide Motion reduced-motion policy. See the [animation toolkit](docs/animation.md).
- Homepage and reusable `/topics/[slug]` route for exactly nine topics.
- Five explicit locale files: English, Nigerian Pidgin, Hausa, Yoruba and Igbo. Only English has supplied drafts; translations remain unavailable.
- The supplied 85-record production brief: 73 topic scenes and 12 supporting illustrations. Content is independent of components.
- Repository-owned illustrations, animations, narration, captions and four 720p landscape delivery films, with an allowlisted manifest and checksums. Files use ordinary public URLs.
- Publication gates, source reference validation, search API, external source links and ordinary public media files and browser download links.
- Nonce-based script CSP, security headers, safe media identifiers, validation tests and CI.

## Preview and remaining work

The homepage has exactly nine topics, discovery filtering and a compact five-language picker. Header controls open anchored popovers. GSAP animates headline words, artwork, card entrances and popovers; reduced motion is respected. The mobile homepage hides the hero artwork and uses a compact bento grid. Reading, audio and video interfaces share the topic route (`?mode=read`, `listen`, or `watch`).

The Source control and footer open the [user-supplied original manifesto on Google Drive](https://drive.google.com/file/d/12zOisdafrl36cpg2_5LMX-9f7Jmy-Tg6/view). The local PDF embed has been removed. Linking the document does not mean the editorial claims have been checked against it.

The first four topics have imported local media. The other five topics retain unavailable states. Caption-free web films use one timed JSON caption overlay and a matching transcript; audio lyrics scroll smoothly. See [media controls and delivery](docs/media-controls.md). AI Q&A, translations, offline reading and remote deployment are not active.

Source accuracy remains an editorial requirement. Page checks are recorded in the content, while topic/media publication requires explicit approval. The visible video draft labels have been removed as requested; that does not change internal publication flags. Narration describes proposals, not established facts or completed government projects.

Read [architecture and implementation handoff](docs/architecture.md), [content and source review](docs/content.md), and [security](SECURITY.md).
