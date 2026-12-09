# Media bundled with the website

The user declined a storage subscription/card on 9 December 2026. Media now lives in this repository and ships through Cloudflare Static Assets. No bucket, storage credentials, upload endpoint or seeding step is required.

## Files and delivery

- `media/`: independent delivery copies, intended to be committed with the application. Includes all 144 registered files so another laptop can run local review after checkout.
- `content/media.json`: IDs, relative paths, MIME types, byte counts, hashes, dimensions, durations and publication status. No storage-specific keys.
- `/media/[id]`: stable application URL, with byte-range seeking, HEAD, conditional GET and download headers. Development streams local files; the Worker streams from its ASSETS binding. Static Assets does not natively honor Range, so the media route slices the stream and cancels unused bytes without buffering a whole film.
- `.open-next/assets/media-content/`: generated deployment files. The build copies only publishable records, using the same predicate as the public media route. Draft assets are not included, even though their delivery copies are in the source repository.

The ten design illustrations are currently publishable. The first four topics' text and production media retain their existing draft/unpublished flags. Copying or resizing files does not approve content. Approval requires updating the locale, topic and asset records after review; the next build then includes approved files automatically. Local `npm run dev:review` remains development-only.

## Commands

```sh
npm run media:validate  # Check every delivery file's bytes, SHA-256 and size
npm run check
npm run build           # OpenNext build, then package publishable media
npm run dev:review      # Local editorial review on port 3200
npm run preview         # Local production Worker on port 3201
```

There is no remote media upload command. An authorized website deployment uploads its static assets as part of the normal deploy. Include `media/` in the reviewed Git changes; a push containing code alone cannot deliver these files. No push or deployment was authorized by the storage-removal request.

## Importing from Remotion

Keep original full-resolution exports in the independent video project. Import with:

```sh
npm run media:import -- ../manifesto-videos/out/guide-handoff ../manifesto-videos/public ../manifesto-videos/out/web
```

The importer needs FFmpeg/ffprobe locally. It verifies source hashes before copying and records delivery hashes afterward. MP4s over 24 MiB are encoded to 720p H.264/AAC with fast-start metadata and a duration-based bitrate targeting about 23 MiB. Smaller files are copied unchanged. Timing is measured from the delivery file; scene/caption timing must remain within that duration. CI does not encode videos; ready delivery copies are checked into the repository.

Cloudflare's individual static asset limit is 25 MiB; validation fails clearly if a file exceeds it. Do not rename or split an oversized MP4 into arbitrary chunks. Longer future films may need shorter intentional episodes or a separately agreed delivery approach. Original masters remain untouched. Existing `.media-source/` and `.wrangler/` directories on the old laptop are obsolete local archives, not runtime dependencies; do not transfer them for this setup.

Static asset storage has no separate storage charge; application Worker requests remain subject to the account's Worker plan and limits. References: [Static asset billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [file limits](https://developers.cloudflare.com/workers/platform/limits/), [ASSETS binding](https://developers.cloudflare.com/workers/static-assets/binding/).
