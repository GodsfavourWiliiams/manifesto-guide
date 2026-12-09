# Foundation validation

Validated locally on 9 December 2026 with Node.js 24.9.0.

- Lint, TypeScript and content validation pass: nine topics, 85 production records, 95 media records and five locale files.
- Six focused tests pass: source publication requirements, unavailable locales, media path/header input validation, byte-range parsing/streaming, HEAD behaviour and script CSP.
- Next.js production compilation and OpenNext Worker bundling pass using Webpack. The local Turbopack production socket failure is avoided by explicitly selecting the supported production compiler.
- Development HTTP checks pass for the homepage, all nine topic routes, invalid routes/locales, missing PDF state, unpublished media, empty gated search, script nonce propagation and nonce uniqueness.
- The same routes and security checks pass in the local Cloudflare Worker preview, including a production CSP without script eval.
- Chrome shows the setup homepage and Electricity topic source-review state. These are temporary screens; no Stitch screenshot comparison was possible because the designs have not yet been supplied.
- The media-upload dry run verifies all 95 staged files against their recorded SHA-256 hashes. No media was uploaded.
- The dependency audit reports zero known vulnerabilities after the targeted Terser patch. See SECURITY.md for the lint-tooling version constraint.
- The initial GitHub Actions job could not start: GitHub reported that the owner's account was locked due to a billing issue. This is an account restriction, not a failed application check. The workflow is committed; hosted CI has not been validated. See [the initial run](https://github.com/GodsfavourWiliiams/manifesto-guide/actions/runs/48288764878).

These checks do not validate missing translations, the future players/scrollytelling/sharing interfaces, the original source document, remote R2 delivery, or a production deployment. No claim of completion is made for those pending features.
