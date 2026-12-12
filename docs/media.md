# Ordinary public media files

Latest user instruction: use the normal Next.js public folder, with no custom media proxy, storage service or separate upload.

All 144 delivery files live in `public/media/` and are included in Git. For example, `public/media/design/home.jpg` is served at `/media/design/home.jpg`. Images, audio, video and caption JSON all use direct paths. Images are unoptimized so they do not go through Next.js's image endpoint or a hosted image service. Downloads use ordinary same-origin links with the HTML `download` attribute.

`npm run build` runs OpenNext normally. OpenNext includes public files automatically; there is no extra media bundling step. The ASSETS entry in wrangler.jsonc is the host's standard public-file configuration, not a separate storage account. No R2, IMAGES binding, card or media-upload command is needed.

`npm run media:validate` checks sizes and hashes against `content/media.json`. Every file is below the host's 25 MiB limit. Four 720p H.264/AAC delivery films are about 23.2–23.3 MiB each; originals remain in the independent Remotion project. On another laptop, obtain the repository including `public/media/`, run `npm ci`, then `npm run dev` or `npm run dev:review`. No seeding is required.

To refresh delivery files, run `npm run media:import -- ../manifesto-videos/out/guide-handoff ../manifesto-videos/public ../manifesto-videos/out/web`. Import needs FFmpeg/ffprobe; it verifies source hashes, creates smaller copies of oversized MP4s, and updates delivery hashes/durations. CI uses the prepared files and does not transcode.

Files in public are publicly addressable. Editorial flags still control which stories/media the interface lists; they are not access protection for public files. Do not put confidential or restricted files there. The ten homepage illustrations are listed publicly. The first four topic stories still retain draft editorial status; changing storage does not approve their wording.

The custom range/streaming route was removed at the user's request. Playback/seek behavior now belongs to the browser and static host. Cloudflare Static Assets currently returns whole files rather than partial Range responses; Safari and mid-file seeking need real-device review. Do not claim universal seeking support from the previous custom-route tests.

References: [Next.js public folder](https://nextjs.org/docs/app/api-reference/file-conventions/public-folder), [Cloudflare static-file limits and range behavior](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/).
