# Manifesto Guide

- Start continuation work by reading `docs/continuation.md` and `docs/languages.md`. They distinguish implemented features from the agreed production direction and outstanding work.
- Do not push, deploy, publish, or upload remotely without the user's explicit approval. The user wants to review code first. A request to update documentation does not authorize publishing it.
- Standalone Next.js App Router application. Never import the sibling Remotion project or its dependencies at runtime or build time.
- The supplied homepage, Read, Listen and Watch HTML exports and design system, together with subsequent user feedback, are the visual source of truth. Ten temporary design illustrations are mapped in `content/design-assets.json`; the first four topics also have imported production media. Check the current content/media manifests before declaring assets missing. Do not invent replacement artwork, policy claims or media availability.
- Use exactly the nine topics in `content/topics.json`. Do not promote manifesto pillars into additional main topics.
- Style components with Tailwind utilities in TSX. Keep `globals.css` limited to theme tokens, fonts, base styles and global accessibility rules; do not rebuild a separate component stylesheet.
- Do not preserve backward compatibility. Remove obsolete paths instead of adding fallbacks or migrations.
- Keep English editorial drafts in locale content; translations remain explicitly unavailable until supplied. Never silently show English as another language.
- Never mark a policy claim verified without checking the original manifesto PDF and recording its evidence. Missing media must remain unavailable. Do not invent URLs or completed videos.
- Public readers, search, and future Q&A must use publication-gated content only. The 85-record brief is editorial input, not verified source evidence.
- Cloudflare Workers via OpenNext; media ships with Static Assets. The user rejected storage services requiring a card; do not reintroduce R2. No Vercel infrastructure, database, admin dashboard, authentication, or AI service is configured.
- Keep credentials, original masters, local state, and generated build outputs out of Git. Delivery files under `public/media/` belong in the repository; validate the 25 MiB per-file limit. Do not publish the scaffold or provision paid resources without an applicable user instruction.
- Validate content, run `npm run check` and `npm run build` (Next.js plus the OpenNext Worker) after structural changes. Compare major interfaces with Stitch screenshots once supplied.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
