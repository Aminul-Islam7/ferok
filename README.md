# Ferok — Community Buy & Sell Marketplace (Client)

<p align="left">
  <img src="public/brand/logo-mark.svg" alt="Ferok" width="44" height="44" />
</p>

Ferok is a full-stack, role-based community marketplace for buying and selling verified pre-owned goods across Bangladesh. Built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, **shadcn (`base-luma` / `@base-ui/react`)**, **BetterAuth**, **Recharts**, and **Motion**.

- **Client Repo:** `https://github.com/Aminul-Islam7/ferok`
- **API Repo:** `https://github.com/Aminul-Islam7/ferok-api`
- **Live Site URL:** *(add deployed Vercel URL after deployment)*

## Key Features
- **Verified Marketplace & Search:** Search by title/description, filter by category, min/max price, condition, and location, sort by newest/price/views, and paginate through MongoDB-backed results.
- **Role-Based Access Control:** Separate Buyer (`/dashboard/user`), Seller (`/dashboard/seller`), and Admin (`/dashboard/admin`) workspaces secured with BetterAuth sessions + JWT verification.
- **Seller Verification Workflow:** Users can register to sell (`sellerStatus: pending`) or upgrade via `/become-seller` with business details and NID upload. Pending sellers see an application status gate until admin approval.
- **Stripe Checkout & Order Lifecycle:** Server-verified Stripe payments read authoritative prices from MongoDB, prevent duplicates, track `pending -> confirmed -> shipped -> delivered`, generate downloadable PDF receipts, and enforce 1 review per delivered order.
- **Two-Layer AI Shopping Assistant (`Ferok Assistant`):** Powered via backend `/api/ai/assistant` using **Gemini Decisions API (`gemini-decision-2`)** as a zero-output-token relevance gate followed by **Interactions API (`gemini-helium`)** grounded in live safe public listings.
- **MongoDB Aggregation Analytics:** Admin and Seller dashboards visualize trends, category popularity, listing status breakdowns, and seller approval pipelines with Recharts.
- **Distinction Features:** Wishlist save-for-later, downloadable PDF payment receipts (`jsPDF`), Featured Listings moderation toggle, and in-app buyer-seller listing chat.

## Demo / Test Credentials
*(Provisioned in `ferok_prod` with BetterAuth scrypt password hashes)*

| Role | Email | Password | Status |
| :--- | :--- | :--- | :--- |
| Admin | `admin@ferok.com` | `FerokAdmin#2026` | Active |
| Seller (Approved) | `tanvir.tech@ferok.com` | `FerokSeller#2026` | Approved |
| Seller (Pending) | `mehedi.pending@ferok.com` | `FerokPending#2026` | Pending review |
| Buyer (User) | `sadia.buyer@ferok.com` | `FerokBuyer#2026` | Active |

## Core Packages
`next`, `react`, `tailwindcss`, `shadcn`, `@base-ui/react`, `lucide-react`, `better-auth`, `mongodb`, `react-hook-form`, `zod`, `@hookform/resolvers`, `motion`, `recharts`, `next-themes`, `sonner`, `jspdf`

## Local Setup
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` and fill required keys.
3. Run development server: `npm run dev`
4. Verify: `npm run typecheck && npm run lint && npm run build`
