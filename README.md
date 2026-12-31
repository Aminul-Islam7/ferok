<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/brand/wordmark-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./public/brand/wordmark-light.svg" />
    <img src="./public/brand/wordmark-light.svg" alt="Ferok" width="240" />
  </picture>
</p>

<p align="center">
  Buy and sell verified pre-owned goods across Bangladesh. Approved sellers, moderated listings, secure Stripe checkout, and grounded AI discovery.
</p>

Ferok is a full-stack, role-based community marketplace built to replace the chaos of informal social media buy-and-sell groups with structured search, seller verification, listing moderation, buyer reviews, and accountable online payments. Buyers browse verified listings, save favorites, chat with sellers, pay securely through Stripe Checkout, download PDF receipts, and rate delivered orders. Sellers manage inventory and incoming sales inside a gated Seller Studio, while Admins moderate accounts, seller applications, listings, categories, orders, transactions, reviews, and platform-wide MongoDB aggregation analytics.

_Built with Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, `shadcn` (`base` + `luma` / `@base-ui/react`), Better Auth with JWKS JWT verification, Express 5, MongoDB Atlas, Stripe, ImgBB, and Google Gemini (Decisions + Interactions API)._

---

[![Ferok Web Interface](./public/images/readme-homepage.png)](https://ferok-ecom.vercel.app/)

---

## Live Links

- **Live Website:** [ferok-ecom.vercel.app](https://ferok-ecom.vercel.app/)
- **Backend API:** [ferok-api.vercel.app](https://ferok-api.vercel.app/)
- **Client Repository:** [github.com/Aminul-Islam7/ferok](https://github.com/Aminul-Islam7/ferok)
- **Server Repository:** [github.com/Aminul-Islam7/ferok-api](https://github.com/Aminul-Islam7/ferok-api)

---

## Admin Test Credentials

Evaluators can sign in to the Admin Dashboard using the credentials below, or register a new Buyer / Seller account directly:

| Field | Credentials |
| :--- | :--- |
| **Email** | `admin@ferok.com` |
| **Password** | `ActualAdmin!` |
| **Role** | Admin |

> [!NOTE]
> Self-registration lets users choose **Buy** (`role: "user"`, active immediately) or **Sell** (`role: "seller"`, `sellerStatus: "pending"`). Admin accounts are never exposed through signup or profile updates.

---

## Important Features

- **Direct Functional Hero & Floating Navbar:** Centered search-first hero with keyword, live category dropdown, city input, and one-click category jump pills. Minimal floating transparent navbar sits cleanly over the hero and transitions into a frosted sticky bar on scroll.
- **Advanced Marketplace Discovery (`/listings` & `/categories/[slug]`):** Backend-driven search (`$regex` on title/description/location), category, min/max price, condition checkboxes, location filter, sorting (`Newest`, `Price: Low to High`, `Price: High to Low`, `Most viewed`), and URL-synced pagination across multiple pages.
- **Full-Card Clickable Grid & Trust Ratings:** Entire `ListingCard` links to details with `WishlistButton` isolation, equal-height `4/3` thumbnails, condition badges, `tabular-nums` BDT pricing, verified seller badge, and live item/seller ratings synced cleanly with `/listings/[id]`.
- **Listing Details & Seller Trust (`/listings/[id]`):** 2-column multi-image gallery + sticky buy-box, item specifics grid, live view counter, verified seller card, item/seller reviews section, related listings, wishlist toggle, **Buy Now**, and in-app **Message Seller** dialog.
- **Two-Layer AI Shopping Assistant (`Ferok Assistant`):** Global floating chat widget (`Ctrl+J` / `Esc`) with rendered Markdown (`react-markdown` + `remark-gfm`), starter prompts, and clickable live listing cards. Powered via backend `POST /api/ai/assistant` using **Gemini Decisions API (`gemini-decision-2`)** as a zero-output-token relevance gate followed by **Interactions API (`gemini-3.5-flash-lite` / `gemini-helium`)** grounded strictly in safe public MongoDB fields.
- **Role-Based Dashboards & Analytics:**
  - **Buyer Dashboard (`/dashboard/user`):** KPIs, order history & timeline (`pending → confirmed → shipped → delivered`), PDF payment receipt download (`jsPDF`), wishlist, one-review-per-delivered-order workflow, in-app messages, seller upgrade flow, and profile settings.
  - **Seller Dashboard (`/dashboard/seller`):** Strict approval gate (pending/rejected sellers see verification status instead of seller tools). Approved sellers get revenue & listing status Recharts charts, listing CRUD with multi-image ImgBB upload, sales fulfillment (`ship`/`deliver`), buyer purchases view, workspace toggle (`Seller ↔ Buyer`), messages, and store profile.
  - **Admin Dashboard (`/dashboard/admin`):** Platform-wide KPIs and multi-month trend charts from MongoDB aggregation pipelines, user management (search, ban/unban, promote to seller), seller application review (NID viewer, approve/reject, suspend), listing moderation (approve/reject/feature/remove), category CRUD (blocks delete with attached listings), orders & refunds, transaction ledger, and review moderation.
- **Verified Stripe Checkout Flow:** Checkout reads authoritative `listings.price` directly from MongoDB. Payment verification uses raw-body Stripe webhooks + idempotent upserts preventing duplicate charges.
- **Keyboard Shortcuts & Tooltips:**
  - `Ctrl K` / `⌘ K` / `/` — open quick `SearchDialog` with popular terms and live categories
  - `D` — toggle light / dark theme
  - `Ctrl J` / `⌘ J` — toggle `Ferok Assistant` (`Esc` closes)
- **Design System & Accessibility:** Pine teal + warm olive `50–950` Tailwind v4 ramps bound to `:root` / `.dark` semantic tokens, `Bricolage Grotesque` + `Plus Jakarta Sans` + `Geist Mono`, geometry-matched skeletons, minimal `sonner` toasts, `react-hook-form` + `zod` v4 inline validation, custom `404`/`403`/error pages, and responsive layouts down to `375px`.

---

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router, Turbopack, Server Components)
- **Library:** React `19.3.1`
- **Language:** TypeScript `5`
- **Styling & UI:** Tailwind CSS v4, `shadcn` `4.24.1` (`base` + `luma` / `@base-ui/react` `1.10.0`), `lucide-react`, `next-themes`, `sonner`, `motion`
- **Charts & Documents:** `recharts` `3.11.3`, `jspdf` `4.2.1`, `react-markdown`, `remark-gfm`
- **Auth & Database:** `better-auth` `1.7.32` (MongoDB adapter, JWT plugin, Google OAuth), `mongodb` `7.10.1`
- **Forms & Validation:** `react-hook-form` `7.94.0`, `zod` `4.6.7`, `@hookform/resolvers` `7.1.2`
- **Media:** ImgBB server-side upload proxy (`/api/upload`)
- **Typography:** `Bricolage Grotesque`, `Plus Jakarta Sans`, `Geist Mono` (`next/font/google`)

---

## Installation & Local Setup

### Prerequisites

- Node.js `20+` and `npm`
- Running instance of [`ferok-api`](https://github.com/Aminul-Islam7/ferok-api)
- MongoDB Atlas URI (`ferok_prod`), ImgBB API key, and optional Google OAuth credentials

### 1. Clone & Install

```bash
git clone https://github.com/Aminul-Islam7/ferok.git
cd ferok
npm install
```

### 2. Environment Variables (`.env`)

Create `.env` from `.env.example` (never commit `.env*` or secrets):

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
MONGODB_URI=
MONGODB_DB_NAME=ferok_prod
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
IMGBB_API_KEY=
```

### 3. Provision Demo Credentials (Optional)

After seeding `ferok_prod` from `ferok-api`, run:

```bash
node scripts/seed-auth-accounts.mjs
```

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Build & Verify

```bash
npm run typecheck
npm run lint
npm run build
npm run start
```
