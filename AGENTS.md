# Manifesto Guide

- Standalone Next.js App Router application. Never import the sibling Remotion project or its dependencies at runtime or build time.
- The supplied homepage, Read, Listen and Watch HTML exports and design system are the visual source of truth. Ten downloaded illustrations are mapped in `content/design-assets.json`. Do not invent replacement artwork, policy claims or media availability. Separate topic scene exports and screenshot files are still missing.
- Use exactly the nine topics in `content/topics.json`. Do not promote manifesto pillars into additional main topics.
- Style components with Tailwind utilities in TSX. Keep `globals.css` limited to theme tokens, fonts, base styles and global accessibility rules; do not rebuild a separate component stylesheet.
- Do not preserve backward compatibility. Remove obsolete paths instead of adding fallbacks or migrations.
- Keep English editorial drafts in locale content; translations remain explicitly unavailable until supplied. Never silently show English as another language.
- Never mark a policy claim verified without checking the original manifesto PDF and recording its evidence. Missing media must remain unavailable. Do not invent URLs or completed videos.
- Public readers, search, and future Q&A must use publication-gated content only. The 85-record brief is editorial input, not verified source evidence.
- Cloudflare Workers via OpenNext; R2 for media. No Vercel infrastructure, database, admin dashboard, authentication, or AI service is configured.
- Keep credentials, `.media-source`, local state, and generated outputs out of Git. Do not publish the scaffold or provision paid resources without an applicable user instruction.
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
