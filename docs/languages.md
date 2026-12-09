# Multilingual production plan

Updated 9 December 2026 after the user's discussion of AI TTS. This documents the recommended direction for continuation, not an installed provider integration or approval to generate translations, spend money, or publish assets.

## Decision and boundaries

Use pre-generated, reviewed language assets for this fixed manifesto. Generate narration during production, not when a visitor selects Listen or changes language. AI narration is suitable; hiring voice actors is not a prerequisite. Fluent review of translation, pronunciation, names, numbers, targets and policy meaning is still needed. Pre-generation makes errors reviewable; it does not guarantee error-free speech or instantaneous network playback.

Keep the existing locale codes: `en`, `pcm`, `ha`, `yo`, `ig`. The app already has locale content files, native media controls, stable scene IDs and shared Read/Listen/Watch navigation. Do not replace that foundation just to adopt a suggested library. `react-i18next` may be considered for interface labels later; it does not translate content or synchronize media. Howler and React Player are not needed for the current requirements. No public `/api/speak` route is planned for fixed chapter narration. Future AI question responses are a separate feature.

## Production workflow

1. Finalize source-grounded reading text and narration in English, preserving original manifesto references and proposal labels.
2. Produce and review each target-language reading text, narration, headings, illustration descriptions and hotspot explanations. Keep topic/scene IDs and source evidence stable across languages. Do not fabricate missing translations.
3. Generate continuous narration per scene from the reviewed script. Store voice/provider settings and the script revision/hash so only changed assets need regeneration. Keep API credentials in the production environment, never the browser or Git.
4. Listen to the generated speech; correct names, tonal pronunciation, numbers, omissions and unnatural pacing. Retain WAV masters and create delivery audio as needed.
5. Align caption cues to the actual recording in that language. Do not reuse English timestamps or assume a TTS response includes word timing. Any alignment output also needs validation against the transcript and measured duration.
6. Feed localized text, recordings and captions into the shared Remotion engine. Measure each language's scene durations; retain narration guards, transitions, music ducking and caption safe areas. Localize visible titles/statistics as well as speech. Existing source footage with baked-in text needs separate review.
7. Export a caption-free web MP4 and full-film timed JSON, plus scene audio/captions, measured chapter maps and hashes. Separately render share videos with burned-in captions. Reuse source artwork/animation assets and components; do not maintain separate hand-written engines per language.
8. Import independent files into the app, validate availability and references, and publish only after approval. Delivery files ship with the website as static assets; respect the 25 MiB per-file limit and require approval before pushing or deploying.

The current Remotion handoff/import scripts are English-only (`locale: en`); extending them is still work. Do not imply that adding four JSON files finishes the multilingual pipeline.

## Language changes and synchronization

The header language is the single selection for the topic's modes. Keep the active scene ID, pause outgoing media, load the available target-language assets, and initially start at the beginning of that scene. A timestamp such as 45 seconds does not represent the same sentence across languages. Sentence-aligned continuation can be considered later if stable segment IDs and per-language alignments exist.

Within the same language, retain the existing scene-relative offset mapping between Listen and Watch. Across languages, reset that offset rather than reusing it. Wait for destination metadata before seeking and respect browser playback permissions.

Track text, audio, dubbed video and captions separately. Missing translations must remain unavailable; do not silently play English under another language label. A translated subtitle track over English speech must be labelled as subtitles, not as a dub.

Use one MP4 containing its matching narration for each delivered language/format. Do not initially synchronize a separate audio element against a muted English film: buffering, seeking, differing durations and mobile lifecycle events complicate it, English titles remain in the picture, and the downloaded file would lack the selected narration.

The web player deliberately uses one custom timed JSON caption layer shared with its transcript. Do not reintroduce native `<track>` captions on top of it; that caused duplicate captions. Editor-facing WebVTT/SRT exports can remain separate production outputs.

## Provider evaluation — no selection or integration yet

- YarnGPT is the first suggested candidate to audition. Its site advertises English, Nigerian Pidgin, Hausa, Yoruba and Igbo, 16 voices and video translation/dubbing. These are provider claims, not quality results from this project: https://yarngpt.ai/about
- Google documents `gemini-3.8-flash-tts` and 130-language support. Verify explicit coverage and audition each required Nigerian language; broad coverage is not proof of accent quality: https://aistudio.google.com/docs/models/gemini-3.8-flash-tts and https://aistudio.google.com/docs/speech-generation
- ameboGPT's published listing describes English, Hausa, Igbo and Yoruba. Nigerian Pidgin support was not confirmed: https://amebogpt.com.ng/

Before committing to a provider, test one short Electricity scene in each required language using reviewed sample scripts. Compare meaning, intelligibility, pronunciation, pacing, timing output, usage rights and cost. The current English recordings use local Kokoro Heart (`af_heart`); no YarnGPT, Gemini or ameboGPT key/integration has been configured. Provider capabilities change; recheck official docs before implementation. Do not promise a fixed 1–2 second generation time.

## Sharing implications

Keep separate actions for sharing a page link, handing an actual media file to the phone's share sheet, and saving a file. The existing app has video-file preparation/native sharing and downloads, but device/app compatibility still needs real-phone QA. A successful share-sheet handoff does not prove a TikTok or WhatsApp post was published.

Proposed additions: short portrait clips with burned-in localized captions, native audio-file sharing, and illustrated audio MP4s (narration plus matching artwork/captions) for social posting. Portrait/square renders and social exports must actually exist before offering them. Current web downloads are caption-free; do not claim they already include captions for social posting.

TikTok direct API posting is not implemented or required for the first release. It needs separate app authorization/review. Share targets depend on the device; provide file saving when the target app cannot receive a file directly. The user publishes their own status/post.

## Next work

Finish editorial/playback review of the first four English topics. Audition one scene across the five languages before bulk generation. Then extend the production export/import contracts and language-switch timing, produce reviewed packs, and perform cross-mode/device checks. Ask AI, full social sharing, the other five topics, and remote media publication remain outstanding work; this plan does not mark them complete.
