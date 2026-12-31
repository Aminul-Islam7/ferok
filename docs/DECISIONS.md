# Ferok — Architecture Decisions

## 2026-12-31: Two-Layer Gemini AI Pipeline (`@google/genai` Decisions + Interactions API)
- **Status:** Adopted
- **Context:** Assignment mandates an AI shopping assistant grounded in live platform data with no invented listings/prices and no leaked keys.
- **Alternatives Considered:**
  1. Single-call `gemini-2.5-flash` (Rejected: retired model, wastes generation tokens on off-topic prompts).
  2. Two-layer `gemini-decision-2` (Decisions API, `v1beta`, 0 output tokens) → `gemini-helium` (Interactions API, grounded MongoDB context) (Adopted: fast deterministic gating + strict grounding).
- **Outcome:** Confirmed exact SDK signatures via Context7 (`/googleapis/js-genai`). Implemented strictly in `ferok-api/src/modules/ai/`.

## 2026-12-31: Stripe-Only Payments With Webhook Verification
- **Status:** Adopted
- **Context:** User requested Stripe only (no SSLCommerz) with server-side price integrity and idempotency.
- **Outcome:** Checkout reads `listings.price` from MongoDB; webhook mounted with `express.raw` before `express.json()`; duplicate payments prevented via `paymentStatus !== 'paid'` guard + unique `transactionId` and `stripeSessionId` indexes.

## 2026-12-31: Add Zod v4 Request Validation on Express 5 API
- **Status:** Adopted
- **Context:** `velourcomb-api` validated manually in services. Ferok spec requires paired client/server Zod validation.
- **Outcome:** Added `validate.middleware.js` in `ferok-api` handling body/query/params via Zod v4 alongside frontend `react-hook-form` + `zod`.
