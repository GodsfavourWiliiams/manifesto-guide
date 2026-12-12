# Continuation handoff — 9 December 2026

Read this and docs/languages.md before continuing. Inspect Git status; the user may commit changes while work is ongoing.

## Persistent instructions

- No pushes, deployments or publication without explicit approval. The user reviews code first.
- Keep manifesto-guide and manifesto-videos independent. Use Tailwind UI, preserve the supplied designs plus subsequent user changes, and remove obsolete code instead of compatibility layers.
- Latest storage decision: normal Next.js public files. No storage subscription/card, custom media API, image service or custom bundling stage. See [media.md](media.md).
- Do not invent policy claims, translations, available media or working AI features.

## Current implementation

There are exactly nine topics. The first four have 31 connected Read/Listen/Watch scenes, English narration, chapter maps and timed captions. Five other topics and four non-English locales remain incomplete. Source links use the user-supplied Google Drive document. Ask AI and complete social sharing remain future work.

All 144 delivery files now live in `public/media/`, with direct paths from the manifest. Images use normal file URLs without optimization. Four 720p delivery films are below 25 MiB each; original masters remain in the video project. All public files are addressable; editorial flags affect the UI, not access to the files. The first-four topic records still have draft status, so deployment alone does not make their stories appear.

The former media route, streaming/range helper, custom media bundler and image-service binding were deleted. Previous custom-route tests do not describe current static-host behavior. Cloudflare's static service currently does not honor byte-range requests; real-device video seeking, especially Safari, remains a known limitation of direct files.

## UI decisions to preserve

- Compact language popover beneath its trigger; no language search or oversized availability cards. Settings controls are hidden for now.
- Mobile homepage hides hero artwork, uses reduced padding/type and taller topic artwork cards.
- Share is outside the crowded header; media controls use its icon at the bottom on mobile. Save/download belongs inside the mobile share interface.
- Listen controls remain visible. Speed cycles on the same control row, not a dropdown. Mobile lyrics sit below controls with smaller type; duplicate mobile language/voice selectors are hidden.
- Watch stage spans desktop viewport width, touches the header, has no outer radius/shadow and uses about 80% viewport height. Supporting content retains its maximum width. Controls are centered in one row; no duplicate language selector.
- Mobile Watch fills the initial available viewport; About this video scrolls to details below instead of opening a popover. Respect reduced motion and keyboard access.

## Build and laptop transfer

Include `public/media/` and all pending source/docs changes in the reviewed transfer/commit. A clone cannot include uncommitted changes. Old `media/`, `.media-source/` and local bucket state are not runtime dependencies. Do not copy node_modules or virtual environments between laptops.

Guide: Node.js 24, `npm ci`, `npm run check`, `npm run build`. Normal development runs on 3200; `npm run dev:review` displays unpublished stories locally. `npm run preview` starts the production Worker locally on 3201. Cloudflare CI uses `npm run build`, production `npm run deploy`, and branch Preview `npx wrangler preview`. Do not run a remote deploy without approval.

Videos: `npm ci`, `npm run check`, `npm run build`; Studio uses `npm run dev` on 3100. Read its AGENTS.md and Remotion skill before engine changes. Its ignored out/ masters can be transferred or rerendered. The app importer needs FFmpeg/ffprobe, then writes independent copies into public/media; CI does not transcode.

## Outstanding work

Finish editorial/listening review and explicitly approve content before release. AI Q&A, native audio sharing, portrait/square social exports, reviewed translations and remaining topics are incomplete. The multilingual direction is pre-generated reviewed TTS; no new provider is integrated. Browser control was unavailable in the preceding check; Safari playback was not signed off.

The supplied development preview URL redirects unauthenticated requests to Cloudflare Access (HTTP 302), so its signed-in live rendering could not be inspected. Local checks passed: seven tests, all 144 public-file checksums/size limits, full OpenNext build, all 144 direct HTTP paths, exact image/video hashes and direct homepage image URLs. The old ID-based media route returns 404. No new remote deployment was performed. Do not claim the existing remote page is fixed before these changes are deployed and observed.
