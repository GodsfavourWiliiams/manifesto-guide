# UI implementation

Branch: `feat/manifesto-experience`. The former branch name containing “stitch” was removed locally and remotely.

## References and direction

The supplied homepage, Read, Listen and Watch HTML exports and Our Pact design system informed the implementation: forest/ink backgrounds, ivory reading surfaces, gold controls, Crimson Pro / Recursive / Spline Sans Mono, 1280px HTML canvas, and the asymmetric desktop bento grid. Fonts and Material Symbols are served locally.

Subsequent user direction takes priority: use visible GSAP mount animations, anchored header popovers instead of modals, a compact language list without search/cards/status badges, hide the hero image on mobile, improve mobile topic discovery, and concentrate on UI. Images are temporary; the AI assistant is a future feature.

Component styling now uses Tailwind utilities directly in TSX. The former component CSS rules were removed; `globals.css` contains theme tokens, self-hosted fonts, base styles and global accessibility rules. Retained class hooks support GSAP and scoped descendant utilities.

Settings are hidden. Share uses a brief GSAP entrance and an upward popover. On Listen and Watch it sits inside the bottom controls; elsewhere it floats at the bottom right. Mobile shows the icon without a text label. Save audio/video is available through the Share panel when media exists. The Roads and Governance cards are taller on desktop and occupy a full row on mobile.

The rounded audio dock stays fixed to the viewport. Playback speed cycles through supported rates using a button in the transport row. Mobile hides the duplicate narration language/voice selectors and shows a compact current caption beneath the controls. Desktop retains the selectors and full narration column. Desktop Watch uses an 80svh stage without player shadows. Video buttons share one compact row with play centered; the duplicate video language selector was removed in favor of the header. Mobile Watch fills the first viewport below the header, with controls at the bottom of the player. Metadata, transcript and scenes follow in normal page flow. “About this video” scrolls to that section; users can also scroll there themselves. Actual video and poster images preserve their aspect ratio.

Earlier browser checks covered the homepage on desktop and a 393 × 852 mobile viewport, desktop Read/Listen and mobile Listen/Watch. The latest compact video controls and 80svh stage were visually reviewed on desktop. The mobile homepage was reviewed at 393 × 852 after reducing side padding to 16px, the hero heading to 30px/34px and body text to 14px/22px. A fresh mobile interaction check was blocked by native browser-control errors; mobile layout and scroll-link changes passed code checks and the Cloudflare build. Playback remains unavailable for unpublished media, so these checks do not validate completed media playback.

## Assets

Ten supplied downloads were inspected and copied unchanged into ignored `.media-source/design/`: `unnamed.jpg` is the homepage artwork; `unnamed (1).jpg` through `(9).jpg` match the nine topics in order. Their names and original design URLs are recorded in `content/design-assets.json`; checksums and R2 keys are in `content/media.json`. They have been seeded into local R2 only.

The fourteen original Google image URLs redirected to sign-in. The separate grid, solar, metering and film artwork was not found in Downloads. Those four slots remain unavailable, rather than introducing replacement artwork. Component HTML sticker sheets and original full-page screenshots were not found. Browser layouts were assessed against the pasted HTML geometry; an exact screenshot comparison is still pending.

To restore the ten local illustrations on another checkout, copy the mapped downloads to each manifest record’s `localPath` inside `.media-source`, then use Wrangler `r2 object put manifesto-guide-media/<r2Key> --file <staged-path> --content-type image/jpeg --local`. The existing all-media upload script verifies all staged files and supports dry runs; do not use `--remote` as part of local UI setup.

## Boundaries

The homepage and UI controls can be reviewed now. Topic policy text and production media stay behind the existing publication checks. Missing audio/video controls are disabled and do not fake playback, export progress or saved files. No translations were generated.

Source panels and footer link to the exact Google Drive URL supplied by the user. No local PDF viewer remains. Ask Manifesto is explicitly an AI preview: no AI API, recording or question submission has been added. Offline reading remains pending.

GSAP uses scoped `useGSAP` cleanup and ScrollTrigger, following https://gsap.com/resources/React/. Native popovers provide outside-click and Escape dismissal without a modal backdrop. Five-language selection has one compact 44px row per language.
