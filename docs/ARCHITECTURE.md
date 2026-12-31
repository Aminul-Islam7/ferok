# Ferok — Architecture

## Frontend Layout (`ferok`)
- `app/(storefront)/` — public marketplace routes (`/`, `/listings`, `/listings/[id]`, `/categories`, `/categories/[slug]`, `/about`, `/contact`, `/terms`, `/privacy`, `/checkout/[listingId]`, `/payment/success`, `/payment/cancel`, `/become-seller`)
- `app/(auth)/` — `/login`, `/register` (split panel with `auth-day.jpg` / `auth-night.jpg`)
- `app/(dashboard)/dashboard/` — protected role shells (`/user/*`, `/seller/*`, `/admin/*`)
- `app/api/auth/[...all]/route.ts` — BetterAuth handler
- `app/api/upload/route.ts` — server-side authenticated ImgBB uploader
- `components/brand/` — `BrandMark`, `BrandWordmark`
- `components/layout/` — `SiteHeader`, `MobileNavSheet`, `SiteFooter`, `DashboardShell`, `ThemeToggle`, `UserMenu`
- `components/marketplace/` — `ListingCard`, `ListingGrid`, `CategoryCard`, `SearchBar`, `ListingFilters`, `WishlistButton`
- `components/ai/` — `FerokAssistant` floating widget
- `components/shared/` — `StatusBadge`, `EmptyState`, `ErrorPanel`, `ConfirmDialog`, `page-skeletons.tsx`, `PaginationBar`
- `components/ui/` — shadcn `base-luma` (`@base-ui/react`) primitives
- `lib/` — `auth.ts`, `auth-client.ts`, `db.ts`, `session.ts`, `api.ts`, `types.ts`, `format.ts`, `schemas/*.ts`

## Auth & Data Flow
1. Browser authenticates with BetterAuth (`/api/auth/*`) backed by `ferok_prod` (`transaction: false`).
2. Protected Server Components check `requireSession()` (never redirecting on transient hydration).
3. Client API mutations fetch a BetterAuth JWT via `authClient.token()` and send `Authorization: Bearer <token>` to `ferok-api`.
4. `ferok-api` verifies JWT via `jose` `createRemoteJWKSet` against `${BETTER_AUTH_URL}/api/auth/jwks`, then fetches the live user doc from MongoDB `users` to enforce `isBanned`, `role`, and `sellerStatus`.
5. `NEXT_PUBLIC_API_URL` always strips trailing slashes in `lib/api.ts` to prevent Vercel 308 CORS failures.

## Error Handling
- `lib/api.ts` throws `ApiError(status, message)` with clean end-user copy (never exposes stack traces, error codes, or env var names).
- Forms validate inline via `react-hook-form` + `zod` v4; server validates all payloads with Zod v4.
