# Architecture and design handoff

## Boundaries

`content/` is the independent editorial snapshot. `src/lib/content/schema.ts` defines its types and runtime validation. `data.ts` parses it for server code and validation scripts; UI code must use the `server.ts` publication-gated facade. Client components must never import raw editorial JSON or `data.ts`.

The application renders server components and uses local JSON, with no database, authentication or admin dashboard. `src/lib/grounding.ts` reserves a contract for future questions grounded in verified sources. It does not call an AI service.

Media is served through `/media/[id]`, restricted to publishable manifest IDs. Development reads repository files under `media/`; production streams the corresponding bundled file through `env.ASSETS.fetch()`. Build-time packaging and the route share the same publication predicate, so unpublished files are omitted from static assets. Byte ranges, downloads and conditional requests are supported without loading entire videos into memory. See [media delivery](media.md).

## Route status

| Route | Current behaviour |
| --- | --- |
| `/` | Illustrated bento homepage with exactly nine topics |
| `/topics/[slug]?lang=en` | Reusable Read / Listen / Watch UI; `mode` query selects the view |
| `/sources` | Editorial source landing page linking to the supplied Google Drive document |
| `/api/search?q=energy&lang=en` | Validated, publication-gated scene search; empty while content is unverified |
| `/media/[id]` | Published assets only; GET, HEAD, seeking and download attachment support |
| `/robots.txt` | Disallows indexing during setup |

No alternate legacy route or language fallback exists. Unsupported language codes produce a 404. An unavailable supported locale does not silently display English.

## UI preview

`experience-server.ts` builds serializable view data without exposing unverified draft policy text. `presentation.json` supplies neutral preview scene labels; `design-assets.json` maps the supplied temporary artwork. The three topic experiences and shared header are reusable across all nine topics.

GSAP and ScrollTrigger handle entrances; Motion handles scene crossfades. Header panels use the native nonmodal Popover API and are positioned beneath the trigger with viewport bounds. Language selection is a compact list without search or availability cards. Reading/data preferences persist locally. The user has explicitly prioritized UI work over additional application logic.

The AI question UI is a preview only. No answer is fabricated. The first four topics have locally integrated Read/Listen/Watch media and shared scene navigation; public content approval remains pending. Offline reading is not implemented. Source links open Google Drive rather than an embedded local PDF. See [the continuation handoff](continuation.md) for current checks and [the language plan](languages.md) for proposed multilingual production.
