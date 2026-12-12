# First-four-topic content integration

Updated 9 December 2026. The first four topics are imported for local review with 31 shared scenes and measured Read/Listen/Watch navigation. Content and media remain unpublished; the two projects are independent. No remote upload or deployment was performed by this local change.

## Content owns the experience

Use one reviewed scene sequence for each topic and locale. Video is an output of that sequence, not the database from which reading copy is reconstructed.

The first release has 31 topic scenes: Electricity 8, Food 7, Security 8, Jobs 8. Retain the existing IDs (`01-energy-*`, `02-food-*`, `03-security-*`, `04-jobs-*`) in Read, Listen and Watch. All nine topic cards remain; the other five topics stay explicitly in preparation.

The existing locale JSON already separates `readingText`, `narrationScript`, references, illustration ID, animation ID, audio tracks and topic videos. Keep that structure. Reading text may be longer than narration, but both must express the same reviewed proposal. Reconcile the brief's later amendments explicitly. Do not copy the temporary three-scene Electricity presentation into production content.

Use the app locale JSON as the reviewed editorial source. Export a build-time copy of the approved scene scripts and IDs for Remotion. Remotion produces media and measured timing metadata; import those outputs back by ID. Neither project imports the other's runtime code or requires its checkout to run.

## Media package from Remotion

For each topic/locale, hand over:

- The approved scene IDs, order and narration text, plus their content revision/source document hash.
- The original illustrations and source animations, with exact per-scene associations.
- Clean per-scene narration audio and existing scene-relative caption JSON. Compress delivery audio to MP3 if needed; retain WAV masters and verify encoded durations/timing.
- A full landscape MP4. For the web player, render without burned-in captions (`subtitles: false`) and supply full-film timed caption JSON. Burned-in captions can be a separate share/download version later.
- A chapter map built from Remotion's existing `buildTimeline()` and measured recordings: `sceneId`, visual start/end, voice start/end and narration duration, all in seconds. Preserve intro, transition overlap and tail offsets. Do not estimate these from word count or divide the film into equal lengths.
- Actual file size, dimensions, duration, MIME type and SHA-256 for each asset. Register independent delivery copies under `public/media/`, respecting the 25 MiB per-file limit; files are served directly from the public folder.

The video repository provides `npm run handoff:export` for scene maps, asset hashes, full-film JSON captions and an editor-facing WebVTT copy. The app imports the JSON and uses it for both the visible caption overlay and clickable transcript. It does not add a native browser subtitle track. Use `npm run render:web` and import from `out/web` to avoid burned-in captions; see [media controls](media-controls.md).

The supplied illustrations and narration can serve all three modes without extracting a lower-quality, music-mixed audio track from the MP4. Portrait and square videos are separate renders/layout reviews, not merely a player aspect-ratio setting. Advertise only delivered formats.

## Connecting the modes

Keep `topicId`, `sceneId`, `locale`, and mode as shared navigation state in `TopicExperience`. Store listening position and video position separately. Include `scene` in the URL alongside the existing `mode` and `lang` for deep links; preserve it in header mode links and language changes. Use session/local storage only for a small resume record if needed, not for storing the media.

1. Read: IntersectionObserver updates the active scene and sticky illustration. Hotspots refer to that scene's reviewed explanation and references. The same scene ID selects Listen or Watch.
2. Listen: play the current scene's clean narration. Use `audio.currentTime` and its timed caption JSON to update the highlighted line. On `ended`, advance to the next available scene; changing scenes changes the illustration. The media element is the clock, not a JavaScript timer.
3. Watch: use the complete MP4 and chapter map. Video `timeupdate` determines the active scene. During overlapping transitions, use a deterministic boundary (for example the next scene's voice start); map the intro to the cover and outro to the last scene.
4. Read → Listen starts that scene. Read → Watch seeks to that scene's voice start. Listen → Watch seeks to `voiceStartSeconds + audio.currentTime`. Watch → Listen clamps `video.currentTime - voiceStartSeconds` between zero and that scene's measured narration duration. Watch/Listen → Read scrolls to the active scene.
5. Pause the outgoing media before changing modes or languages. Wait for the destination's metadata before seeking. Never leave hidden audio playing or force autoplay after a language switch.

The components now exchange scene IDs and scene-relative offsets through mode links. The imported chapter maps convert between narration offsets and film time. Local review is explicitly development-only; query parameters cannot enable it in production.

## Languages

Use the existing exact locale codes: `en`, `pcm`, `ha`, `yo`, `ig`. Keep scene IDs and source evidence stable across languages. Each translation gets its own reviewed reading text, narration script, audio, caption timing and dubbed video. Translated narration takes a different amount of time; regenerate its Remotion timeline and chapter map from its own recordings. Never reuse English timecodes for dubbed tracks.

Changing the header language loads that locale for the current topic and keeps the scene ID. Start at the beginning of that scene in the new language; do not pretend timestamps align between languages. Text, audio, dubbed video and subtitles have separate availability. If one is missing, show that state clearly and offer an available mode. Do not silently substitute English or label English speech as Hausa/Igbo/Yoruba/Pidgin.

The installed Kokoro `af_heart` voice is American English. Kokoro's official voice list does not list Nigerian Pidgin, Hausa, Yoruba or Igbo as supported languages. Switching its language label is not a production translation solution. Use reviewed native-speaker recordings or select and test a speech service that explicitly supports each required language. Compare pronunciation and meaning with a fluent reviewer before producing the whole library. [Kokoro official voices](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md).

The current recommendation is pre-generated, reviewed AI narration rather than visitor-triggered TTS. No provider has been selected or integrated. Audition one reviewed scene per language before bulk production, then release reviewed topic packs after the first four English topics are ready. The exporter/importer is currently English-only and still needs explicit locale support. See [the multilingual production plan](languages.md). Subtitles over English narration must be labelled as subtitles rather than a dub.

## What remains before the first four are production-ready

- Reconcile every reading paragraph and narration against the original user-linked PDF, record exact physical pages, and approve the final wording. The Jobs source review is in the video repository; it does not approve the entire first-four library.
- Review all complete films by watching and listening, especially acronym pronunciation and repeated movement from four-second source clips. Approve or replace artwork whose subject differs from its draft description.
- Four clean web MP4s without burned-in captions or visible draft labels, timed JSON captions and chapter maps have been rendered and imported locally. Re-export and re-import after editorial/timing changes. Complete loudness, listening, Safari playback, mobile layout and interrupted-playback review remains pending.
- The first-four-topic illustrations and media are imported. Review their actual subjects, alt text and hotspot placement; approve or replace mismatched artwork. Temporary design artwork remains elsewhere in the UI.
- Shared scene navigation and measured within-language offsets are implemented. Test all mode transitions with real media and extend language-switch handling when reviewed translations exist. The user-facing Source link stays on Google Drive.
- Verify static-media byte ranges, MIME types, cache and download responses, and apply the existing content/source/media publication gates only after approval. Delivery files belong in the repository; no separate storage upload is needed.
- Test the four published topics in the Cloudflare Worker preview and deployed environment. Remote deployment remains subject to explicit approval.

Ask Manifesto, the finished Share workflow, additional language releases and the other five topics remain subsequent work. Ask must retrieve reviewed source passages and cite them; no AI backend is connected. Video-file sharing/download code already exists, but real-phone compatibility, native audio sharing and captioned social formats remain incomplete. Offer only files that actually exist; never simulate an export. See [the current handoff](continuation.md) for validation limits and transfer instructions.
