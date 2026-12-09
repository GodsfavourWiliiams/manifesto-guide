# Manifesto Guide

Independent Next.js application for an illustrated guide to Peter Obi's manifesto. This repository is separate from [manifesto-videos](https://github.com/GodsfavourWiliiams/manifesto-videos), which produces the videos.

**Current phase: local review on `feat/manifesto-experience`.** The first four topics have 31 connected Read, Listen and Watch scenes. The homepage and reusable interfaces follow the supplied HTML exports and subsequent UI requests. AI answers, translations, remote media delivery and publication remain pending.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3200. Remotion uses port 3100 independently. No sibling checkout is required to install, validate, build, or run this application.

For the imported first-four-topic media, seed local R2 with `npm run media:upload -- --local` and run `npm run dev:review`. This explicit review mode binds to `127.0.0.1:3200` and cannot enable unpublished content in production. Media files must already be staged in `.media-source`; they are not stored in Git.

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
- An allowlisted R2 manifest with first-four-topic illustrations, animations, narration, captions and landscape films. Large media is staged locally and excluded from Git.
- Publication gates, source reference validation, search API, external source links and streaming/download routes with byte-range support.
- Nonce-based script CSP, security headers, safe media identifiers, validation tests and CI.

## Preview and remaining work

The homepage has exactly nine topics, discovery filtering and a compact five-language picker. Header controls open anchored popovers. GSAP animates headline words, artwork, card entrances and popovers; reduced motion is respected. The mobile homepage hides the hero artwork and uses a compact bento grid. Reading, audio and video interfaces share the topic route (`?mode=read`, `listen`, or `watch`).

The Source control and footer open the [user-supplied original manifesto on Google Drive](https://drive.google.com/file/d/12zOisdafrl36cpg2_5LMX-9f7Jmy-Tg6/view). The local PDF embed has been removed. Linking the document does not mean the editorial claims have been checked against it.

The first four topics have imported local media. The other five topics retain unavailable states. Caption-free web films use one timed JSON caption overlay and a matching transcript; audio lyrics scroll smoothly. See [media controls and delivery](docs/media-controls.md). AI Q&A, translations, offline reading and remote deployment are not active.

Source accuracy remains an editorial requirement. Page checks are recorded in the content, while topic/media publication requires explicit approval. The visible video draft labels have been removed as requested; that does not change internal publication flags. Narration describes proposals, not established facts or completed government projects.

Read [architecture and implementation handoff](docs/architecture.md), [content and source review](docs/content.md), and [security](SECURITY.md).
