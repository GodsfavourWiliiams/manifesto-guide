# Architecture and design handoff

## Boundaries

`content/` is the independent editorial snapshot. `src/lib/content/schema.ts` defines its types and runtime validation. `data.ts` parses it for server code and validation scripts; UI code must use the `server.ts` publication-gated facade. Client components must never import raw editorial JSON or `data.ts`.

The application renders server components and uses local JSON, with no database, authentication or admin dashboard. `src/lib/grounding.ts` reserves a contract for future questions grounded in verified sources. It does not call an AI service.

R2 serves bytes through `/media/[id]`, restricted to manifest IDs. UI components should use this route for illustration, animation, narration, caption and video URLs. There is no arbitrary URL proxy or browser upload endpoint. A media record is a stable reference with an R2 key and checksum; it is not proof that an object is currently uploaded or published.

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

The AI question UI is a preview only. No answer is fabricated. Media-dependent functionality and offline reading remain future integration work. Source links now open Google Drive rather than an embedded local PDF.
