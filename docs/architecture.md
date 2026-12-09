# Architecture and design handoff

## Boundaries

`content/` is the independent editorial snapshot. `src/lib/content/schema.ts` defines its types and runtime validation. `data.ts` parses it for server code and validation scripts; UI code must use the `server.ts` publication-gated facade. Client components must never import raw editorial JSON or `data.ts`.

The application renders server components and uses local JSON, with no database, authentication or admin dashboard. `src/lib/grounding.ts` reserves a contract for future questions grounded in verified sources. It does not call an AI service.

R2 serves bytes through `/media/[id]`, restricted to manifest IDs. UI components should use this route for illustration, animation, narration, caption and video URLs. There is no arbitrary URL proxy or browser upload endpoint. A media record is a stable reference with an R2 key and checksum; it is not proof that an object is currently uploaded or published.

## Route status

| Route | Current behaviour |
| --- | --- |
| `/` | Setup screen linking exactly nine topics |
| `/topics/[slug]?lang=en` | Reusable setup screen and explicit source/translation status |
| `/sources` | Missing-document state; PDF embed/download branch when a reviewed document is published |
| `/api/search?q=energy&lang=en` | Validated, publication-gated scene search; empty while content is unverified |
| `/media/[id]` | Published assets only; GET, HEAD, seeking and download attachment support |
| `/robots.txt` | Disallows indexing during setup |

No alternate legacy route or language fallback exists. Unsupported language codes produce a 404. An unavailable supported locale does not silently display English.

## Implementation sequence after designs arrive

1. Inventory every supplied Stitch export, desktop/mobile screenshot and asset. Record fonts, colours, spacing, radii, decorative shapes and interaction states before coding.
2. Implement the homepage against those references. Compare browser screenshots at the supplied dimensions and correct differences.
3. Build reusable Electricity & Energy Read, Listen and Watch components. Use actual media and explicit unavailable states. Obtain reviewed manifesto references before displaying policy text.
4. Add keyboard and reduced-motion interactions, reading progress, synchronized captions, playback speed, scene navigation, format selection, file downloads and feature-detected native file sharing. Native file sharing requires fetching the actual video as a File and checking `navigator.canShare({files})`; a copied URL is not equivalent.
5. Reuse components for the other eight topics, then implement search discovery, the approved sharing interface and practical offline reading. Keep media out of an automatic offline cache; large video downloads must remain user initiated.
6. Add canonical/social URLs once the real domain is configured, verified source metadata and design assets exist. The scaffold is intentionally noindex.

The first full topic must not be labelled complete until the supplied design has been compared with its rendered result and all available modes have been exercised. No design comparison has been possible during foundation setup.
