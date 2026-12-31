# Ferok — Design System

## Direction
Warm editorial minimalism adapted for a high-trust pre-owned community marketplace. Borderless tonal hierarchy (`background` -> `card` -> `surface-subtle`), soft ambient shadows, generous whitespace, and marketplace-first scannability (search-first hero, equal-height `4/3` listing cards, tabular pricing, sticky buy-box).

## Palette Scales (`@theme` 50–950)
- **Neutral (`stonepine`)**: `#f6f7f4` (50) → `#ecefe8` (100) → `#dce2d6` (200) → `#c3ccb9` (300) → `#9ba693` (400) → `#75826d` (500) → `#56635e` (600) → `#3d4843` (700) → `#242c28` (800) → `#141c19` (900) → `#0c1210` (950)
- **Primary (`pine`)**: `#eefaf8` (50) → `#d5f2ee` (100) → `#aee5de` (200) → `#7ad2c7` (300) → `#46b6aa` (400) → `#22998d` (500) → `#0f766e` (600) → `#0f5c54` (700) → `#0d4741` (800) → `#0b3935` (900) → `#052220` (950)
- **Accent (`olive`)**: `#f6faec` (50) → `#e9f3d3` (100) → `#d4e8ac` (200) → `#b8d87b` (300) → `#9bc54d` (400) → `#7fa735` (500) → `#658627` (600) → `#4e6820` (700) → `#3f531d` (800) → `#35461b` (900) → `#1a250a` (950)
- **Status Ramps (`50–950`)**: `emerald` (approved/paid/delivered), `amber` (pending/shipped), `crimson` (rejected/cancelled/failed/banned), `slatebadge` (sold/unpaid/archived)

## Semantic Mapping
- Light (`defaultTheme="light"`): `--background: stonepine-50`, `--card: #ffffff`, `--surface-subtle: stonepine-100`, `--foreground: stonepine-900`, `--muted-foreground: stonepine-600`, `--primary: pine-700`, `--primary-foreground: #f6f7f4`, `--brand-accent: olive-600`, `--brand-accent-soft: olive-100`, `--border: stonepine-200`, `--ring: pine-600`.
- Dark (`.dark`): `--background: stonepine-950`, `--card: #141b18`, `--surface-subtle: #1c2521`, `--foreground: stonepine-100`, `--muted-foreground: stonepine-400`, `--primary: pine-400`, `--primary-foreground: stonepine-950`, `--brand-accent: olive-400`, `--brand-accent-soft: olive-950`, `--border: rgb(236 239 232 / 12%)`, `--ring: pine-400`.

## Typography
- Display / Headings: `Bricolage_Grotesque` (`--font-display`, `--font-heading`)
- Body / UI: `Plus_Jakarta_Sans` (`--font-body`, `--font-sans`)
- Monospace (IDs / TXNs): `Geist_Mono` (`--font-mono`)
- Numerals: `tabular-nums` on every price (`৳ 24,500`), count, rating, date, order total, and dashboard KPI.

## Component Rules
- Library: `shadcn` (`base-luma` style, `@base-ui/react`, `lucide-react`).
- Links inside `Button`/`SheetClose`: `render={<Link href="..." />} nativeButton={false}`.
- Cards: equal height (`flex flex-col h-full`), `aspect-[4/3] object-cover` thumbnail, `line-clamp-1` title, `line-clamp-2` description.
- Dialogs on Windows: outer `overflow-hidden`, inner scroll container `flex-1 overflow-y-auto overflow-x-hidden`.
- Containers: `@utility container` (`max-w-7xl` centered with responsive gutters).
- Skeletons: geometry-matched in `components/shared/page-skeletons.tsx`.
- Footer social: new X logo (inlined `<svg>` path matching `public/brand/x-logo.svg`).
- Tooltips & Keyboard Shortcuts:
  - `Ctrl+K` / `⌘+K` or `/` — opens `SearchDialog` (pill input, popular terms, live category chips).
  - `D` — toggles light/dark theme (ignores inputs/editable targets).
  - `Ctrl+J` / `⌘+J` — toggles `FerokAssistant` (`Esc` closes).
  - Tooltips wrap `SearchDialog`, `ThemeToggle`, `FerokAssistant` toggle, and overlay `WishlistButton`.
- Motion: restrained `motion/react` transitions honoring `prefers-reduced-motion`.
