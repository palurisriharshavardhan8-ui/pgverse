# PGVERSE — API Specification (`API_SPECIFICATION.md`)

**Version:** 1.0  
**Date:** 2026-12-25

---

## 1. API Architecture

* **Standard CRUD / Queries:** Direct Supabase PostgREST queries protected by PostgreSQL RLS and typed via generated `Database` TypeScript types.
* **Atomic Business Transactions (PostgreSQL RPCs):** Multi-step state transitions and financial mutations execute inside PostgreSQL `SECURITY DEFINER` functions with explicit caller auth + RBAC verification.
* **External / Privileged Endpoints (Supabase Edge Functions):** Payment webhooks, signed document URLs, bulk CSV/XLSX imports, PDF generation, scheduled jobs, and Super Admin support actions.

---

## 2. Core PostgreSQL RPC Contracts

| RPC Name | Caller Role | Input Parameters | Behavior & Guarantees |
| :--- | :--- | :--- | :--- |
| `create_organization_onboarding` | Authenticated | `legal_name`, `display_name`, `slug` | Creates org, adds caller as `owner`, seeds trial subscription. |
| `submit_public_enquiry` | Public / Anon | `property_id`, `full_name`, `phone_e164`, `move_in_date`, `budget_paise`, `consent` | Validates input, checks duplicate lead within window, inserts `leads` row. |
| `create_bed_reservation` | Front Desk / Mgr / Owner | `property_id`, `bed_id`, `lead_id`, `expected_move_in`, `hold_minutes`, `quoted_rent_paise`, `quoted_deposit_paise` | Locks `beds` row (`FOR UPDATE`), verifies `vacant`, sets `reserved`, inserts `reservations`. |
| `admit_resident_to_bed` | Front Desk / Mgr / Owner | `reservation_id` (opt), `property_id`, `bed_id`, `resident_payload`, `check_in_date`, `agreed_rent_paise`, `agreed_deposit_paise` | Creates/links `residents`, creates `stays` (`active`), inserts `stay_bed_assignments` (protected by `EXCLUDE` constraint), updates `beds.status = 'occupied'`, generates opening invoice if configured. |
| `transfer_resident_bed` | Property Mgr / Owner | `stay_id`, `new_bed_id`, `effective_at`, `reason` | Closes current `stay_bed_assignments.end_at`, opens new assignment on `new_bed_id`, updates both bed statuses atomically. |
| `issue_invoice` | Accountant / Mgr / Owner | `invoice_id` | Transitions `draft` → `issued`, assigns sequential `invoice_number`, writes `charge` to `ledger_entries`. |
| `record_payment_and_allocate` | Accountant / Front Desk / Mgr | `stay_id`, `amount_paise`, `method`, `reference_number`, `allocations[]` | Inserts `payments`, creates `payment_allocations`, updates `invoices.paid_paise` & `status`, writes `ledger_entries`. |
| `approve_checkout_settlement` | Property Mgr / Owner | `checkout_request_id`, `deductions[]`, `refund_amount_paise` | Records `deposit_transactions`, finalizes `checkout_requests`, marks `stays.status = 'completed'`, releases `beds.status = 'vacant'`, writes `audit_logs`. |

---

## 3. Edge Function Endpoints

| Function | Auth / Verification | Purpose |
| :--- | :--- | :--- |
| `POST /functions/v1/razorpay-rent-webhook` | Razorpay HMAC-SHA256 signature | Idempotently processes resident rent/booking payments (`payment_webhook_events`). |
| `POST /functions/v1/razorpay-saas-webhook` | Razorpay SaaS HMAC-SHA256 signature | Idempotently processes PGVERSE SaaS subscription renewals/failures. |
| `POST /functions/v1/create-rent-order` | Resident JWT (`stays.resident_id`) | Creates Razorpay Order using operator's configured merchant adapter. |
| `POST /functions/v1/get-signed-document-url` | Staff/Resident JWT + RBAC check | Verifies access to `resident_documents`, logs `audit_logs` read event, returns 60s signed URL. |
| `POST /functions/v1/generate-monthly-invoices` | Cron / Service Role or Owner JWT | Runs billing cycle calculation, proration, utilities, and creates `draft`/`issued` invoices. |
| `POST /functions/v1/expire-reservations` | Cron / Service Role | Safely expires `held` reservations only if no completed `booking_payments` exist. |
| `POST /functions/v1/import-residents-csv` | Owner / Org Admin JWT | Parses, validates, detects duplicates, and previews/commits bulk onboarding. |
