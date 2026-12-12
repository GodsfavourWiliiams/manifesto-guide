# Historical validation snapshots

Superseded by the normal public-folder setup in [media.md](media.md). Old custom streaming/bundling checks below are historical only; they do not describe current direct static-file behavior.

# Historical validation notes

Current public-folder checks: seven tests, all 144 files, a complete OpenNext build and direct public URL checks; see continuation.md. The sections below are earlier snapshots, not the current delivery setup. See [continuation](continuation.md) and [media delivery](media.md) for current status.

# UI branch validation — 9 December 2026

- Lint, TypeScript, content validation and six existing tests pass: nine topics, 85 production records, 105 media records and five locale files.
- Next.js production build and OpenNext Cloudflare bundle complete locally. OpenNext still warns that Node.js proxy support is experimental.
- Chrome inspection covers the desktop homepage and compact language popover, the 393px mobile homepage without hero artwork, compact mobile popover and topic toolbar, and Read/Listen/Watch preview screens. Header menus use native nonmodal popovers; Escape dismisses them.
- Corrected image-quality configuration, headline word spacing, mobile toolbar wrapping and placeholder/control overlap during inspection.
- At this earlier checkpoint, ten temporary illustrations had been staged locally. Original scene artwork and original full-page reference screenshots remain missing, so exact screenshot matching and finished topic media verification remain pending.
- The public Google Drive source link is wired as supplied. Document access and editorial contents have not been independently verified.
- AI answers, translations, production media publication and offline reading remain inactive. No remote Cloudflare resources were provisioned or deployed.
- GitHub-hosted checks were previously blocked before execution by an account billing lock; local validation is the current evidence.

## Earlier foundation checks

# Foundation validation

Validated locally on 9 December 2026 with Node.js 24.9.0.

- Lint, TypeScript and content validation pass: nine topics, 85 production records, 95 media records and five locale files.
- Six focused tests pass: source publication requirements, unavailable locales, media path/header input validation, byte-range parsing/streaming, HEAD behaviour and script CSP.
- Next.js production compilation and OpenNext Worker bundling pass using Webpack. The local Turbopack production socket failure is avoided by explicitly selecting the supported production compiler.
- Development HTTP checks pass for the homepage, all nine topic routes, invalid routes/locales, missing PDF state, unpublished media, empty gated search, script nonce propagation and nonce uniqueness.
- The same routes and security checks pass in the local Cloudflare Worker preview, including a production CSP without script eval.
- Chrome shows the setup homepage and Electricity topic source-review state. These are temporary screens; no Stitch screenshot comparison was possible because the designs have not yet been supplied.
- The former staging validation verifies all 95 staged files against their recorded SHA-256 hashes. No media was uploaded.
- The dependency audit reports zero known vulnerabilities after the targeted Terser patch. See SECURITY.md for the lint-tooling version constraint.
- The initial GitHub Actions job could not start: GitHub reported that the owner's account was locked due to a billing issue. This is an account restriction, not a failed application check. The workflow is committed; hosted CI has not been validated. See [the initial run](https://github.com/GodsfavourWiliiams/manifesto-guide/actions/runs/48288764878).

These checks do not validate missing translations, the future players/scrollytelling/sharing interfaces, the original source document, remote media delivery, or a production deployment. No claim of completion is made for those pending features.
