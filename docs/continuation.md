# Continuation handoff — 9 December 2026

Read this before changing the project on another laptop. Check the actual branch, Git status and files first; do not assume the chat history or machine-local files are available.

## User instructions that persist

- No pushes, deployments, publication or remote media uploads without explicit approval. The user wants to inspect code before it goes live.
- No backward-compatibility layers; remove obsolete paths.
- Keep the Next.js guide and Remotion production project independent.
- Tailwind utilities for UI, faithful to supplied designs plus later feedback. Avoid unnecessary libraries and complicated application logic.
- No invented translations, media, policy claims or simulated export/AI success states.
- Latest storage decision: the user rejected a service requiring a card. Use repository media and Cloudflare Static Assets only. No remote media upload occurred. Both branch Preview and main production deployment use the same bundled media path.

## Projects and recovery points

| Project | Branch observed before this documentation update | Latest local commit observed |
| --- | --- | --- |
| `manifesto-guide` | `feat/manifesto-experience` | `cd3820c` — preview configuration/types/documentation |
| `manifesto-videos` | `main` | `45e1b60` — Jobs episode and measured guide handoff |

These are local observations, not proof of remote synchronization. At handoff, the video repo still had uncommitted edits in README, package.json, the Electricity episode, handoff exporter, Film/Root/schema, and new `scripts/render-web.ts`. Those implement clean web exports and draft-label removal. Transfer/review them; a clone of the last commit alone will miss them. This documentation update itself is also local until the user transfers or approves publishing it.

The old laptop's paths were `/Users/mac/Desktop/work/manifesto-guide` and `/Users/mac/Desktop/work/manifesto-videos`. Use paths appropriate to the new machine. Sibling folders are convenient for explicit imports, not runtime dependencies.

## Implemented locally

- Exactly nine homepage topics. First four: Electricity & Energy, Food & Cost of Living, Security & Safety, Jobs & Business. They contain 8 + 7 + 8 + 8 = 31 shared scenes; remaining five topics have unavailable states.
- Locale architecture for English/Pidgin/Hausa/Yoruba/Igbo. Only English content/media currently supplied; multilingual production is a plan, not complete functionality. Read [languages.md](languages.md).
- Read/Listen/Watch share scene IDs and measured scene-relative positions. Web films use a single timed JSON caption overlay and clickable transcript. CC toggles that overlay. Native browser tracks were removed to eliminate duplication.
- Audio lyric rail uses GSAP; progress reads the real media clock via animation frames. Homepage header Ask focuses the hero input; topic Ask remains a popover. AI answering is not connected.
- Video native file sharing/download code exists. Audio-file native sharing, portrait/square social exports, illustrated-audio share videos and real-phone sharing QA remain pending.
- Four caption-free web MP4 masters were rendered to the video repo's ignored `out/web/`. App delivery copies are now in repository `media/`, with smaller 720p films under the static-file limit. Visible draft labels were removed; editorial/publication flags remain separate and are not automatically approved.
- Source links open the user-provided original: https://drive.google.com/file/d/12zOisdafrl36cpg2_5LMX-9f7Jmy-Tg6/view . Do not restore the local PDF viewer. Page-review evidence is in locale content and `manifesto-videos/docs/jobs-source-review.md`; complete editorial approval remains outstanding.

## UI decisions to preserve

- Compact language popover beneath its trigger; no language search or oversized availability cards. Settings controls are hidden for now.
- Mobile homepage hides hero artwork, uses reduced padding/type and taller topic artwork cards.
- Share is outside the crowded header; media controls use its icon at the bottom on mobile. Save/download belongs inside the mobile share interface.
- Listen controls remain visible. Speed cycles on the same control row, not a dropdown. Mobile lyrics sit below controls with smaller type; duplicate mobile language/voice selectors are hidden.
- Watch stage spans desktop viewport width, touches the header, has no outer radius/shadow and uses about 80% viewport height. Supporting content retains its maximum width. Controls are centered in one row; no duplicate language selector.
- Mobile Watch fills the initial available viewport; About this video scrolls to details below instead of opening a popover. Respect reduced motion and keyboard access.

## Cloudflare: do not repeat the deployment-command mistake

Use **Build: `npm run build`** and **Preview: `npx wrangler preview`** for the development branch. Cloudflare has separate production Deploy and branch Preview commands; the log can call either a deploy command. `npm run deploy` is for an authorized production release, not this preview. `npm run preview` starts a local Worker server on port 3201 and must not be used as the CI Preview command.

`wrangler.jsonc` now declares only ASSETS and IMAGES, with IMAGES also configured for branch Previews. There is no storage bucket binding or upload command. The build validates repository files and packages publishable assets automatically. See [cloudflare.md](cloudflare.md) and [media.md](media.md). The first four topic records remain draft; storage changes do not grant editorial approval. `MANIFESTO_REVIEW=1` is development-only.

## Bring the right files to the other laptop

- Transfer both repositories' outstanding local changes. A clone cannot include uncommitted/unpushed files. Do not push without approval.
- The guide's new `media/` folder contains all 144 delivery files and belongs with the reviewed Git changes. It is outside public/; only publishable files are copied into deployment assets. Do not omit it from a manual transfer.
- The video repo tracks source artwork, clips, narration, captions and music in `public/`. Its `out/` exports and voice runtime/cache directories remain ignored; copy exports only if avoiding regeneration.
- The old guide `.media-source/` and `.wrangler/` directories are no longer runtime dependencies. Original masters there were preserved, but the new laptop does not need them to run the guide.
- Reinstall with `npm ci`; do not copy node_modules or virtual environments between operating systems. Keep credentials out of Git and transfer archives.

## New-machine setup

1. Obtain both repositories, pending source/docs changes, and the guide's new `media/` directory. Read each AGENTS.md. Use Node.js 24 and npm.
2. Guide: `npm ci`, `npm run check`, `npm run build`. `npm run dev` serves 3200; `npm run dev:review` shows unpublished English content locally. No storage login, bucket creation, card or seeding is needed. `npm run preview` runs the built Worker on 3201.
3. Videos: `npm ci`, `npm run check`, `npm run build`; `npm run dev` serves Studio on 3100. The first render may download Remotion's browser. Read the installed Remotion skill before engine changes.
4. To refresh media, install FFmpeg/ffprobe, run `npm run render:web` and `npm run handoff:export` in videos, then `npm run media:import -- ../manifesto-videos/out/guide-handoff ../manifesto-videos/public ../manifesto-videos/out/web` in the guide. The importer creates smaller delivery copies for oversized MP4s, records their hashes/durations and retains draft status. CI only validates/bundles prepared files; it does not transcode.

## Latest storage-removal validation

`npm run check` passed lint, TypeScript, content validation, all 13 tests and all 144 delivery-file hash/size checks. `npm run build` produced the Worker and bundled the 10 publishable illustrations. The local Worker returned their exact bytes, partial ranges, attachment headers and conditional 304 responses. All four local-review films passed byte-range and caption endpoint checks; unpublished films were absent from public routes and direct static URLs. All four 720p films decoded without errors (about 23.2–23.3 MiB each); the delivery inventory totals about 373.4 MiB. Original masters were preserved.

Browser control was unavailable during this pass, so no fresh visual screenshot or Safari sign-off was obtained. No remote upload, deployment, commit or push was performed by the agent. During the work, the local branch advanced to `41a9bf2`, which tracks all 144 `media/` files. The subsequent streamed-range fix, its tests and final documentation updates remain uncommitted at this checkpoint; include them in the next reviewed change. Remote synchronization was not checked.

## Outstanding verification and next actions

- The previous Safari screenshot captured a blank video surface while controls/captions worked. The served MP4 decoded correctly and Chrome showed artwork, but Safari playback still needs investigation; do not claim cross-browser playback is fully signed off.
- Local CC on/off and transcript-to-video seeking were verified. Four caption JSON endpoints, video byte ranges and download headers passed. Complete film listening review, real-phone sharing and interruptions still need checking.
- The former uploader and storage integration were removed. Use `npm run media:validate` and include delivery files in the reviewed commit/transfer. No remote upload or deployment occurred.
- For languages, audition one short reviewed Electricity scene per language; provider not selected and no paid TTS integration configured. Extend the currently English-only production handoff/import before bulk multilingual generation.
- Keep media/publication approval distinct from removing visual draft badges. Finish first-four-topic review before claiming production readiness. Ask AI, complete sharing, remaining five topics and offline reading remain future work. See media.md for the static file-size constraint.

Suggested continuation prompt: “Read AGENTS.md, docs/continuation.md and docs/languages.md in manifesto-guide, and docs/production-status.md plus docs/language-production.md in manifesto-videos. Inspect Git status and available media before acting. Do not push, deploy or upload remotely. Continue from the documented state; do not regenerate translations or replace the existing UI without my instruction.”
