# First-four-topic content integration

Prepared 9 December 2026. This is the implementation handoff; the application has not yet imported or published the new Jobs media. It retains the current publication gates and independent Remotion/Next.js projects.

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
- A full landscape MP4. For the web player, render without burned-in captions (`subtitles: false`) and supply a full-film WebVTT track. Burned-in captions can be a separate share/download version later.
- A chapter map built from Remotion's existing `buildTimeline()` and measured recordings: `sceneId`, visual start/end, voice start/end and narration duration, all in seconds. Preserve intro, transition overlap and tail offsets. Do not estimate these from word count or divide the film into equal lengths.
- Actual file size, dimensions, duration, MIME type and SHA-256 for each asset. Register independent copies under `.media-source/`; upload approved delivery files to R2, then publish their allowlisted manifest entries.

The video repository now provides `npm run handoff:export`. It generates draft English scene maps, asset hashes and full-film WebVTT for all four active topics in `out/guide-handoff/`, directly from measured recordings and existing cue data. These packages have not yet been imported into the application. SRT exports remain available for editor/review use; browser `<track>` captions use the generated WebVTT. [WebVTT documentation](https://developer.mozilla.org/en-US/docs/Web/API/WebVTT_API).

The supplied illustrations and narration can serve all three modes without extracting a lower-quality, music-mixed audio track from the MP4. Portrait and square videos are separate renders/layout reviews, not merely a player aspect-ratio setting. Advertise only delivered formats.

## Connecting the modes

Keep `topicId`, `sceneId`, `locale`, and mode as shared navigation state in `TopicExperience`. Store listening position and video position separately. Include `scene` in the URL alongside the existing `mode` and `lang` for deep links; preserve it in header mode links and language changes. Use session/local storage only for a small resume record if needed, not for storing the media.

1. Read: IntersectionObserver updates the active scene and sticky illustration. Hotspots refer to that scene's reviewed explanation and references. The same scene ID selects Listen or Watch.
2. Listen: play the current scene's clean narration. Use `audio.currentTime` and its timed caption JSON to update the highlighted line. On `ended`, advance to the next available scene; changing scenes changes the illustration. The media element is the clock, not a JavaScript timer.
3. Watch: use the complete MP4 and chapter map. Video `timeupdate` determines the active scene. During overlapping transitions, use a deterministic boundary (for example the next scene's voice start); map the intro to the cover and outro to the last scene.
4. Read → Listen starts that scene. Read → Watch seeks to that scene's voice start. Listen → Watch seeks to `voiceStartSeconds + audio.currentTime`. Watch → Listen clamps `video.currentTime - voiceStartSeconds` between zero and that scene's measured narration duration. Watch/Listen → Read scrolls to the active scene.
5. Pause the outgoing media before changing modes or languages. Wait for the destination's metadata before seeking. Never leave hidden audio playing or force autoplay after a language switch.

The current components do not yet share this scene state: Listen owns a local index, Watch has no chapter timing map, and header links omit scene/time. These are required application changes, not existing completed functionality.

## Languages

Use the existing exact locale codes: `en`, `pcm`, `ha`, `yo`, `ig`. Keep scene IDs and source evidence stable across languages. Each translation gets its own reviewed reading text, narration script, audio, caption timing and dubbed video. Translated narration takes a different amount of time; regenerate its Remotion timeline and chapter map from its own recordings. Never reuse English timecodes for dubbed tracks.

Changing the header language loads that locale for the current topic and keeps the scene ID. Start at the beginning of that scene in the new language; do not pretend timestamps align between languages. Text, audio, dubbed video and subtitles have separate availability. If one is missing, show that state clearly and offer an available mode. Do not silently substitute English or label English speech as Hausa/Igbo/Yoruba/Pidgin.

The installed Kokoro `af_heart` voice is American English. Kokoro's official voice list does not list Nigerian Pidgin, Hausa, Yoruba or Igbo as supported languages. Switching its language label is not a production translation solution. Use reviewed native-speaker recordings or select and test a speech service that explicitly supports each required language. Compare pronunciation and meaning with a fluent reviewer before producing the whole library. [Kokoro official voices](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md).

A practical release order is four complete English topics first, then one reviewed Pidgin topic across all three modes, followed by the remaining languages. This is a proposed release order, not permission to invent translations. Subtitles over English narration may ship separately only when clearly labelled as subtitles rather than a dub.

## What remains before the first four are production-ready

- Reconcile every reading paragraph and narration against the original user-linked PDF, record exact physical pages, and approve the final wording. The Jobs source review is in the video repository; it does not approve the entire first-four library.
- Review all complete films by watching and listening, especially acronym pronunciation and repeated movement from four-second source clips. Approve or replace artwork whose subject differs from its draft description.
- All four full-resolution review MP4s and draft web caption tracks/chapter maps now exist. After editorial changes, regenerate their timing packages and render clean approved web-delivery MP4s without burned-in captions or draft labels. Review video/audio loudness and decoding, seeking, captions, mobile layouts and interrupted playback with actual media.
- Import final scene illustrations and media for all four topics, replace temporary presentation artwork, write accurate alt text and place accessible hotspots on the real images.
- Add shared scene navigation and locale-aware mode switching described above. Register the source evidence without reintroducing the removed local PDF viewer; the user-facing Source link stays on Google Drive.
- Upload media to configured R2, verify ranges/MIME/cache/download responses, and then apply the existing content/source/media publication gates. Uploading bytes alone must not approve claims.
- Test the four published topics in the Cloudflare Worker preview and deployed environment. Remote hosting and R2 configuration are still release work.

Only after those checks can Ask Manifesto, the finished Share workflow, additional language releases and the other five topics be treated as the next workstream. Ask must eventually retrieve reviewed source passages and cite them; it must not invent answers from captions or placeholder UI. Share should later use actual available files and formats; it must not simulate exports. Neither feature is implemented by this handoff.
