# Ferok — Bugs & Gotchas Log

## 2026-12-31: Runtime & Build Fixes Found During Verification
- **Event handler passed from RSC to Client Component (`ListingCard` → `WishlistButton`)**: Triggered HTTP 500 on `/`. Fixed by marking `components/marketplace/listing-card.tsx` with `"use client"`.
- **Server module leaked into Client Components (`lib/session.ts` → `mongodb` / `next/headers`)**: Split client-safe `HeaderUser` and `getDashboardPathForRole` into `lib/roles.ts`.
- **Base UI `SelectValue` showing raw ID/value**: Rendered human-readable labels explicitly as children of `<SelectValue>` in `listings-browser.tsx` and `listing-form.tsx`.
- **External SVG `fill="currentColor"` in `<img>` (`x-logo.svg`)**: Inlined the X `<svg>` path inside `site-footer.tsx` so it inherits theme text color cleanly.
- **Zod v4 + `@hookform/resolvers` v7 `z.coerce.number()` / `.default()`**: Changed schemas to strict `z.number()` / `z.boolean()` and converted numeric input values explicitly on change.
- **Gemini Layer 2 model latency (`gemini-helium`)**: Live benchmark showed Layer 1 `gemini-decision-2` responded in **502 ms** and `gemini-3.5-flash-lite` in **1182 ms** (`HTTP 200`), while `gemini-helium` timed out past 45s. Added `timeout_ms: 25000` and clean `503` handling while keeping `GEMINI_RESPONSE_MODEL` env-configurable pending user choice.

## 2026-12-31: Pre-Emptive Gotchas Carried From `velourcomb` & `setspace`
- **Trailing slash on `NEXT_PUBLIC_API_URL`**: Causes Vercel 308 redirect without CORS headers. Always normalize with `.replace(/\/+$/, "")` in `lib/api.ts`.
- **Windows Chromium rounded modal scrollbar bleed**: Put `overflow-hidden` on outer `DialogContent`, `flex-1 overflow-y-auto overflow-x-hidden` on inner scroll wrapper.
- **Base UI `nativeButton` warning with `render={<Link />}`**: Always pass `nativeButton={false}` when rendering non-button elements inside `Button`/`SheetClose`.
- **Base UI `DropdownMenuLabel` outside group**: Always wrap inside `<DropdownMenuGroup>` or render plain `<div>`.
- **Shadcn `Button` `active:translate-y-px` jumping password toggle**: Use `inset-y-0 my-auto active:translate-y-0` on password visibility buttons.
- **CSS Grid `items-start` breaking `sticky` sidebar**: Keep default `items-stretch` on 2-column sticky layouts.
- **BetterAuth `mongodbAdapter` replica-set error**: Pass `transaction: false` and handle ObjectId vs string IDs via `userIdFilter`.
- **React 19 `react-hooks/set-state-in-effect`**: Use `useSyncExternalStore` for mounted checks instead of `useEffect(() => setMounted(true))`.
- **Next.js 16 Turbopack Google Fonts TLS**: Test `next/font/google` first; if TLS blocked behind proxy, note and fall back to `@fontsource-variable/*` local fonts.
- **Stripe webhook raw body**: Mount `express.raw({ type: 'application/json' })` before `express.json()`.
