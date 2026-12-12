# Content and source review

## Inventory

The supplied brief is preserved in `docs/source/production-brief.txt`, including its appended notes. The main 85-record sequence was imported into locale JSON. Later appended wording is retained for editorial reconciliation, not silently substituted for the main sequence.

- 85 planned illustration records in `content/production.json`.
- 73 scenes across the nine topics in `content/locales/en/topics.json`.
- 12 supporting records in `content/locales/en/supporting.json`.
- 32 illustration records have actual local images. The brief's reported 48 generated illustrations is a separate historical count; it is not local availability.
- 144 media files are registered with sizes and SHA-256 hashes in `content/media.json`: 134 unpublished assets and ten published design illustrations.
- The first four topics each have a complete landscape delivery film. Portrait and square versions are unavailable.

## Scene model

Every scene has a unique ID, topic ID, title, reading text, narration script, accessible illustration description, manifesto references, claim classification and verification status. Illustration and animation IDs resolve to allowlisted media URLs. Audio tracks include language, voice, audio ID and caption ID. Topic videos specify language and landscape/portrait/square format.

Hotspots contain coordinates from 0–100%, an accessible label, explanatory text and source references. The brief supplied subjects, not coordinates or verified explanatory text, so `hotspotDraftSubjects` preserves those suggestions while `hotspots` stays empty. Do not guess their placement.

English, Nigerian Pidgin (`pcm`), Hausa (`ha`), Yoruba (`yo`) and Igbo (`ig`) each have their own locale file. Add only supplied, reviewed translations. No automated translation is installed. Existing narration is English, using the `kokoro-heart` voice ID.

The web player and transcript share timed JSON captions. Do not add a second native caption layer; WebVTT/SRT are editor-facing exports.

## Verification before publication

1. Obtain the original manifesto PDF. Register it as a document asset with its actual bytes, hash and page count; link it in `content/sources.json`.
2. Read the original source and reconcile the brief, including appended edits. Verify each policy claim, number, target and deadline. Distinguish proposed actions, historical claims, verified facts and illustrative examples in the writing. `claimType` is the scene's primary framing, not automatic verification of every sentence.
3. Record exact physical PDF page numbers in each reference's `pdfPages`; retain the human-readable printed page/section label. Do not assume printed and physical PDF numbers match. Mark verified only after checking the actual text.
4. Review narration and existing videos against that same evidence. Regenerate any inaccurate media in the independent Remotion project before making it public through the app.
5. Review accessible descriptions and actual hotspot coordinates. Verify hotspot references too.
6. Mark the source reviewed, scenes and references verified, topic approved, and locale available. Explicitly publish only assets that are delivered and approved. `npm run content:validate` rejects incomplete verification.

Publication gates require nonempty, in-range PDF page references to a reviewed document. Tests prove changing the topic's approval flag alone does not publish it. These checks enforce complete records; only human source review can establish that a claim is true to the document.

## Media handoff

The repository's `public/media/` directory contains independent delivery copies, not links to the video project. Include this folder when transferring or publishing the code. Checks validate hashes and the 25 MiB static asset limit. OpenNext includes public files automatically; no custom copying script is used. There is no separate media upload command.

Run `npm run media:validate` to check the complete inventory. See [media delivery](media.md) for import, encoding, publication and deployment details.
