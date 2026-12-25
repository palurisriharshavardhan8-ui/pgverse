# PGVERSE — Testing & Quality Strategy (`TESTING_STRATEGY.md`)

**Version:** 1.0  
**Date:** 2026-12-25

---

## 1. Test Pyramid & Tooling

| Layer | Scope | Target Tooling |
| :--- | :--- | :--- |
| **Unit Tests** | Rent/proration math (paise), late fees, deposit settlement, allocation math, Zod schemas, state-transition guards, i18n formatting. | Vitest |
| **Database & RLS Tests** | Constraints (`EXCLUDE` bed overlap), migrations, RLS negative tests (cross-tenant, cross-property, resident isolation), RPC atomicity, webhook idempotency. | pgTAP / Vitest against Supabase Postgres |
| **Integration Tests** | Supabase Auth, private Storage signed URLs, Edge Functions, Razorpay sandbox webhooks, WhatsApp/email adapter mocks. | Vitest + Supabase local/dev |
| **UI / Component Tests** | Form validation, role-aware navigation, loading/error/empty states, confirmation dialogs. | Vitest + React Testing Library |
| **End-to-End (E2E)** | Operator onboarding, public enquiry → reservation → admission, monthly rent → payment → receipt, complaint lifecycle, checkout → deposit settlement. | Playwright |

---

## 2. Mandatory Acceptance & Negative Test Cases

1. **Tenant & Property Isolation:** Staff assigned only to Property A receives `0` rows / `403` when querying or mutating Property B or Organization B.
2. **Concurrent Bed Exclusivity:** Two concurrent `admit_resident_to_bed` or `create_bed_reservation` calls for the same `bed_id` and overlapping dates result in exactly 1 success and 1 constraint/lock error.
3. **Webhook Idempotency:** Replaying the same Razorpay `payment.captured` webhook payload twice creates exactly 1 `payments` row, 1 `payment_allocations` effect, and 1 `ledger_entries` row.
4. **Resident Isolation:** Resident A cannot read Resident B's profile, invoices, receipts, documents, or internal staff complaint comments (`is_internal = true`).
5. **Financial Immutability:** Attempting `UPDATE` or `DELETE` on posted `ledger_entries`, `payments`, or issued `invoices` is rejected by RLS/triggers; corrections produce reversal/credit entries.
6. **Checkout Gate:** Attempting to mark a bed `vacant` while an active `stays` or unsettled `checkout_requests` exists is blocked.
7. **Plan Entitlements:** An organization exceeding its plan's bed/property limit is blocked server-side when adding inventory.

---

## 3. Phase Exit Gates
Every phase in `DEVELOPMENT_ROADMAP.md` requires passing:
* `npm run lint` & `npm run typecheck`
* All unit, DB/RLS, and integration tests for the phase
* Updated `docs/` and `PROJECT_CHANGELOG.md`
