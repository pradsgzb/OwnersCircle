<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# OwnersCircle development

Read README.md, docs/ROADMAP.md and the relevant sections of docs/REQUIREMENTS.md before implementing a feature. The requirements describe the eventual product. Scope each change to the feature requested.

- Keep the portal invitation-only. Use server-derived identities and scope queries by community and ownership.
- Keep direct referrals limited to the author and recipient. Keep contact information out of shared listings.
- Add numbered SQL migrations. Exercise new constraints on embedded and server PostgreSQL.
- Use fictional fixtures. Keep credentials, exports, tokens and runtime databases out of commits.
- Run npm run check and npm run build. Run npm run test:e2e for UI, authentication and invitation changes.
- Update docs/ROADMAP.md when a feature ships. Keep fee collection disabled until a policy is explicitly selected.
