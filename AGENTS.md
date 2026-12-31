# Ferok — Agent Guide

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Session Start
1. Run `git status` and `git diff` before editing.
2. Read `docs/TASKS.md` (In Progress / Handoff), newest `docs/PROGRESS.md`, and `docs/BUGS.md`.
3. Check Context7 MCP / `node_modules/next/dist/docs/` for installed version APIs before coding.

## Docs Index
- [docs/PROJECT.md](docs/PROJECT.md) — scope, routes, API contracts, env vars, open questions
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — directory layout, Next 16 RSC/runtime, auth/JWT flow, error handling
- [docs/DESIGN.md](docs/DESIGN.md) — pine teal + warm olive palette ramps (50–950), semantic tokens, typography, UI rules
- [docs/TASKS.md](docs/TASKS.md) — active backlog, handoff state, completed milestones
- [docs/DECISIONS.md](docs/DECISIONS.md) — dated architecture decisions
- [docs/BUGS.md](docs/BUGS.md) — postmortems and gotchas
- [docs/PROGRESS.md](docs/PROGRESS.md) — reverse-chronological changelog

## Tech Stack & Commands
- Next.js `16.5.3` (App Router), React `19.3.1`, TypeScript `5`, Tailwind CSS v4, `shadcn` (`base-luma`, `@base-ui/react`), `lucide-react`, `motion`, `recharts`, `react-hook-form`, `zod` v4, `@hookform/resolvers`, `better-auth` + `mongodb` adapter, `next-themes`, `sonner`, `jspdf`
- `npm run dev` — Next.js dev server (`http://localhost:3000`)
- `npm run typecheck` — `tsc --noEmit`
- `npm run lint` — `eslint`
- `npm run build` — `next build`
- `npm run format` — Prettier check/write

## UI, Design & Engineering Rules
- Use `shadcn` (`base-luma`, `@base-ui/react`) components first. With Base UI, use `render={<Link href="..." />} nativeButton={false}` instead of Radix `asChild`.
- Apply `tabular-nums` to all prices, counts, ratings, dates, order totals, and dashboard KPIs.
- Use Tailwind v4 `@theme` `50–950` scales (`stonepine`, `pine`, `olive`, status ramps) bound via semantic tokens in `:root` and `.dark`. Never hardcode hex/raw colors in components.
- Use `react-hook-form` + `zod` (`@hookform/resolvers/zod`) on every form. Prefer inline errors; keep `sonner` toasts minimal (async/cross-route outcomes only).
- Build geometry-matched skeletons (`components/shared/page-skeletons.tsx`) for all async views.
- Zero fallbacks, zero mock data, zero property-alias guesses. Strict end-user error hygiene (no stack traces, error codes, or env names in UI).
- Comments: brief section labels only. Sync paired artifacts (types, schemas, skeletons) when contracts change.
- Commits: `caveman-commit` format. Never commit `.env*` files.
- Always strip trailing slash on `NEXT_PUBLIC_API_URL` (`lib/api.ts`) to prevent 308 CORS redirects.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
