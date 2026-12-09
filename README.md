# Manifesto Guide

Independent Next.js application for an illustrated guide to Peter Obi's manifesto. This repository is separate from [manifesto-videos](https://github.com/GodsfavourWiliiams/manifesto-videos), which produces the videos.

**Current phase: UI preview on `feat/manifesto-experience`.** The homepage and reusable Read, Listen and Watch interfaces follow the supplied HTML exports, with subsequent user-requested GSAP entrances, compact header popovers and a mobile layout without the hero image. Artwork is temporary. AI answers, final content and media integration remain future application work.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3200. Remotion uses port 3100 independently. No sibling checkout is required to install, validate, build, or run this application.

```sh
npm run check
npm run build
npm run build:worker
npm run preview
```

The Worker preview uses port 3201. Wrangler needs permission to write its normal local logs and open development sockets. No Cloudflare account is needed for local builds. See [Cloudflare setup](docs/cloudflare.md) before deploying or uploading remotely.

## Included foundation

- Next.js App Router, TypeScript, Tailwind CSS, OpenNext and Wrangler.
- Motion, GSAP/ScrollTrigger, GSAP React integration, Lenis and Lottie React; a site-wide Motion reduced-motion policy. See the [animation toolkit](docs/animation.md).
- Homepage and reusable `/topics/[slug]` route for exactly nine topics.
- Five explicit locale files: English, Nigerian Pidgin, Hausa, Yoruba and Igbo. Only English has supplied drafts; translations remain unavailable.
- The supplied 85-record production brief: 73 topic scenes and 12 supporting illustrations. Content is independent of components.
- An allowlisted R2 media manifest with 105 asset records (95 production assets plus ten temporary design illustrations), including the completed landscape Electricity video. Large media is staged locally and excluded from Git.
- Publication gates, source reference validation, search API, PDF viewer branch and streaming/download route with byte-range support.
- Nonce-based script CSP, security headers, safe media identifiers, validation tests and CI.

## Preview and remaining work

The homepage has exactly nine topics, discovery filtering and a compact five-language picker. Header controls open anchored popovers. GSAP animates headline words, artwork, card entrances and popovers; reduced motion is respected. The mobile homepage hides the hero artwork and uses a compact bento grid. Reading, audio and video interfaces share the topic route (`?mode=read`, `listen`, or `watch`).

The Source control and footer open the [user-supplied original manifesto on Google Drive](https://drive.google.com/file/d/12zOisdafrl36cpg2_5LMX-9f7Jmy-Tg6/view). The local PDF embed has been removed. Linking the document does not mean the editorial claims have been checked against it.

Ten downloaded images are registered and seeded into **local** R2. Four separate Electricity scene/film images were not found; their slots remain explicit placeholders. Production audio/video remain unpublished. Playback/download/share controls are implemented around media elements but cannot be declared end-to-end validated with published assets yet. AI Q&A, translations, offline reading and remote deployment are not active. See [UI implementation notes](docs/design-implementation.md).

Source accuracy is an editorial requirement: imported text is unverified, including its figures, targets, deadlines and suggested page references. Do not interpret draft narration as established facts or completed government projects.

Read [architecture and implementation handoff](docs/architecture.md), [content and source review](docs/content.md), and [security](SECURITY.md).
