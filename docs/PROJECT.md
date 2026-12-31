# Ferok — Project Specification & Contracts

## Overview
Ferok is a full-stack community buy-and-sell marketplace for pre-owned goods in Bangladesh, built across two repositories:
- **Client:** `ferok` (Next.js App Router, React 19, Tailwind CSS v4, shadcn `base-luma` / `@base-ui/react`)
- **API:** `ferok-api` (Express 5, native MongoDB driver on `ferok_prod`, `jose` JWKS JWT verification, Stripe, Google Gemini two-layer AI)

## Non-Goals
- SSLCommerz payment integration (Stripe only).
- Silent mock data or fake client-side fallbacks.
- Multi-vendor carts (1 listing = 1 order checkout flow).

## Roles & Access Rules
- `user` (Buyer): browse, wishlist, buy via Stripe, track orders, mark delivered, review once per delivered order, apply to become seller.
- `seller` (`sellerStatus: pending | approved | rejected`): pending/rejected sellers see application status page and cannot create listings or access seller APIs. Approved sellers manage listings, handle incoming sales, and keep buyer capabilities.
- `admin`: manage users (ban/unban/promote), sellers (approve/reject/suspend), listings (approve/reject/feature/remove), categories (CRUD, block delete with attached listings), orders (view/refund), transactions, reviews, and platform analytics.

## MongoDB Collections (`ferok_prod`)
1. `users` (unique `email`) — `_id, name, email, profileImage, phone, address, role, sellerStatus, businessName, businessDescription, isBanned, wishlist[], createdAt, updatedAt`
2. `categories` (unique `slug`, `name`) — `_id, name, slug, description, image, isActive, createdAt`
3. `listings` — `_id, title, description, images[], price, categoryId, condition, location, sellerId, status, isFeatured, views, isDeleted, createdAt, updatedAt`
4. `orders` — `_id, buyerId, sellerId, listingId, amount, status, paymentStatus, shippingAddress, createdAt, updatedAt`
5. `payments` (unique `transactionId`) — `_id, orderId, transactionId, stripeSessionId, amount, method, status, gatewayResponse, createdAt`
6. `reviews` (unique `orderId`) — `_id, orderId, reviewerId, sellerId, listingId, rating, comment, createdAt`
7. `sellerApplications` — `_id, userId, businessName, businessDescription, nidOrDocument, status, reviewedBy, reviewedAt, createdAt`
8. `messages` — `_id, listingId, senderId, receiverId, participants[], text, readAt, createdAt`

## REST API Surface (`ferok-api`)
- `GET /` — health check
- `/api/users` — `GET /me`, `PATCH /me`, `POST /me/wishlist/:listingId`, `GET /me/wishlist`, admin: `GET /`, `GET /:id`, `PATCH /:id/ban`, `PATCH /:id/promote`
- `/api/categories` — public: `GET /`, `GET /:slug`; admin: `POST /`, `PATCH /:id`, `DELETE /:id`
- `/api/listings` — public: `GET /`, `GET /featured`, `GET /:id`, `POST /:id/view`; seller: `GET /mine`, `POST /`, `PATCH /:id`, `DELETE /:id`; admin: `GET /admin/all`, `PATCH /:id/status`, `PATCH /:id/featured`, `DELETE /:id/admin`
- `/api/seller-applications` — user/seller: `POST /`, `GET /me`; admin: `GET /`, `PATCH /:id/review`
- `/api/orders` — buyer: `POST /`, `GET /my-purchases`, `GET /:id`, `PATCH /:id/deliver`, `PATCH /:id/cancel`; seller: `GET /my-sales`, `PATCH /:id/ship`, `PATCH /:id/deliver`; admin: `GET /admin/all`, `PATCH /:id/refund`
- `/api/payments` — `POST /checkout`, `POST /webhook` (raw body), `GET /verify/:sessionId`, `GET /my`, admin: `GET /admin/all`
- `/api/reviews` — public: `GET /featured`, `GET /listing/:listingId`, `GET /seller/:sellerId`; buyer: `POST /`, `GET /me`, `GET /eligible`; admin: `GET /admin/all`, `DELETE /:id`
- `/api/dashboard` — `GET /user`, `GET /seller`, `GET /admin` (MongoDB aggregation pipelines)
- `/api/messages` — `GET /conversations`, `GET /listing/:listingId`, `POST /listing/:listingId`
- `/api/ai` — `POST /assistant` (Layer 1 `gemini-decision-2` gate -> Layer 2 `gemini-helium` grounded reply)

## Environment Variables (Names Only)
- **Frontend:** `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_API_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `MONGODB_URI`, `MONGODB_DB_NAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `IMGBB_API_KEY`
- **Backend:** `PORT`, `NODE_ENV`, `CLIENT_URL`, `BETTER_AUTH_URL`, `MONGODB_URI`, `MONGODB_DB_NAME`, `GEMINI_API_KEY`, `GEMINI_DECISION_MODEL`, `GEMINI_RESPONSE_MODEL`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`

## Open Questions & Blockers
- **Stripe keys missing:** `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` are empty in `ferok-api/.env`. Stripe checkout and webhook routes are implemented strictly against env vars with zero mock fallback; live checkout testing awaits Aminul adding test-mode Stripe keys.
- **Seeded user credentials:** Seed JSON has 9 users without password hashes. BetterAuth credential accounts (`account` collection scrypt hashes) will be provisioned for Admin, Approved Seller, Pending Seller, and Buyer during auth verification.
