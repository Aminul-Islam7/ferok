# Ferok — Tasks & Handoff

## In Progress / Handoff
- **Active:** Milestone Git commits & push to GitHub (`ferok-api` + `ferok`).
- **Blocked (User Input Needed):**
  - `STRIPE_SECRET_KEY` & `STRIPE_WEBHOOK_SECRET` empty in `ferok-api/.env` (live Stripe checkout testing awaits keys).
  - `gemini-helium` Layer 2 timed out on live probe (`gemini-3.5-flash-lite` returned HTTP 200 in 1182 ms); awaiting confirmation before changing `GEMINI_RESPONSE_MODEL`.

## Active & Upcoming
- [x] Analyze assignment PDF, build plan, env guide, bundled assets, and all 4 ref repos (2026-12-31)
- [x] Visually inspect `velourcomb.vercel.app`, `setspace-studios.vercel.app`, Back Market, eBay, Vinted (2026-12-31)
- [x] Verify `@google/genai` (Decisions/Interactions API) and `better-auth` JWT docs via Context7 (2026-12-31)
- [x] Copy bundled brand/editorial assets into `ferok/public/` and `ferok/app/icon.svg` (2026-12-31)
- [x] Configure `globals.css` (50–950 scales), `layout.tsx` fonts, `components.json` (`base` + `luma`), and shadcn UI components (2026-12-31)
- [x] Build `BrandMark`, `BrandWordmark`, `SiteHeader`, `MobileNavSheet`, `SiteFooter`, `DashboardShell`, `StatusBadge`, `EmptyState`, `ErrorPanel`, `ConfirmDialog`, `page-skeletons.tsx` (2026-12-31)
- [x] Implement `ferok-api` core (`server.js`, `app.js`, `db/index.js`, `AppError`, middlewares, utils) (2026-12-31)
- [x] Seed `ferok_prod` from `ferok_seed_data.json` + provision BetterAuth credentials for demo accounts (2026-12-31)
- [x] Implement BetterAuth server/client, `/api/upload`, `/login`, `/register`, `/become-seller`, seller pending gate (2026-12-31)
- [x] Implement all `ferok-api` modules (`user`, `category`, `listing`, `sellerApplication`, `order`, `payment`, `review`, `dashboard`, `message`, `ai`) (2026-12-31)
- [x] Build Home, `/listings`, `/listings/[id]`, `/categories`, `/categories/[slug]`, `/about`, `/contact`, `/terms`, `/privacy` (2026-12-31)
- [x] Build `/checkout/[listingId]`, `/payment/success`, `/payment/cancel`, order details timeline, PDF receipt, review modal (2026-12-31)
- [x] Build User, Seller, Admin dashboards with Recharts + MongoDB aggregation pipelines (2026-12-31)
- [x] Build `FerokAssistant` floating widget + two-layer Gemini pipeline (2026-12-31)
- [x] Commit milestone-scoped history (17 server, 25+ client) and push both repos to GitHub (2026-12-31)
- [x] Add VelourComb-style tooltips and keyboard shortcuts (`Ctrl+K`/`/` search dialog, `D` theme, `Ctrl+J` assistant) (2026-12-31)
- [ ] Live end-to-end Stripe checkout test after test keys added

## Completed
- 2026-12-31: Initialized `ferok-api` git repo, `.gitignore`, `.env.example`, living docs, and dependencies.
