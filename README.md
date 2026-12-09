# Manifesto Guide

Independent Next.js application for an illustrated guide to Peter Obi's manifesto. This repository is separate from [manifesto-videos](https://github.com/GodsfavourWiliiams/manifesto-videos), which produces the videos.

**Current phase: foundation, awaiting Google Stitch designs and the original manifesto PDF.** The visible pages are deliberately plain setup screens. They are not an implementation of the approved design. No policy draft is exposed through the website or its search endpoint.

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
- An allowlisted R2 media manifest with 95 existing asset records, including the completed landscape Electricity video. Large media is staged locally and excluded from Git.
- Publication gates, source reference validation, search API, PDF viewer branch and streaming/download route with byte-range support.
- Nonce-based script CSP, security headers, safe media identifiers, validation tests and CI.

## Intentionally pending

The Stitch homepage, bento cards, topic interfaces, scrollytelling, hotspots, audio/video players, language controls, sharing modal, native file sharing, offline reading and screenshot comparisons will be implemented after the designs are supplied. The source viewer cannot display a document until the original PDF is supplied and reviewed. Cloudflare resources have not been provisioned, media has not been uploaded, and the site has not been deployed. Future grounded questions have a TypeScript contract only; no AI service is connected.

Source accuracy is an editorial requirement: imported text is unverified, including its figures, targets, deadlines and suggested page references. Do not interpret draft narration as established facts or completed government projects.

Read [architecture and implementation handoff](docs/architecture.md), [content and source review](docs/content.md), and [security](SECURITY.md).
