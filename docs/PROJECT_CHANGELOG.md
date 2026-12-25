# PGVERSE — Project Changelog (`PROJECT_CHANGELOG.md`)

All notable architectural decisions, documentation updates, schema migrations, and milestone releases are recorded here.

---

## [0.4.0] - 2026-12-25 — Phases 3–8: Leads, Ops, Finance, Integrations, Reports & Hardening

### Added
* **Phase 3 (Leads & Admissions):** `supabase/migrations/20261225000004_leads_admissions_stays.sql` with `leads`, `property_visits`, `reservations`, `residents`, `stays`, `stay_bed_assignments` (`EXCLUDE USING gist` non-overlapping constraint), RLS policies, and atomic RPCs (`submit_public_enquiry`, `create_bed_reservation`, `admit_resident_to_bed`); `LeadsPage.tsx` (`/app/leads`).
* **Phase 4 (Operations):** `supabase/migrations/20261225000005_resident_operations.sql` with `complaints`, `complaint_comments` (hiding `is_internal` from residents via RLS), `visitor_logs`, `parcel_logs`, `announcements`; `OperationsPage.tsx` (`/app/operations`).
* **Phase 5 (Finance Core):** `supabase/migrations/20261225000006_finance_ledger_deposits.sql` with `invoices`, `invoice_items`, `payments`, `payment_allocations`, immutable `ledger_entries`, `payment_webhook_events`, `deposit_transactions`, `checkout_requests`; `billingMath.ts` + Vitest suite; `FinancePage.tsx` (`/app/finance`).
* **Phase 6 (Integrations & Automation):** Edge Functions `razorpay-rent-webhook` (HMAC-SHA256 + idempotency) and `expire-reservations`; isolated adapter registry `src/lib/integrations.ts`.
* **Phases 7–8 (Reports, SaaS Billing & Hardening):** `supabase/migrations/20261225000007_saas_billing_and_reports.sql` (`plans`, `subscriptions`, `support_cases`, `get_property_occupancy_summary` RPC); `ReportsPage.tsx` (`/app/reports`); `docs/PRODUCTION_RUNBOOK.md`.

## [0.3.0] - 2026-12-25 — Phase 2: Property Inventory

### Added
* Added Supabase Phase 2 migration (`supabase/migrations/20261225000003_property_inventory.sql`): `buildings`, `floors`, `rooms`, `beds`, `property_media`, `property_billing_settings`, default-deny RLS policies, and `transition_bed_status` RPC with audit logging.
* Implemented `bedStateMachine.ts` (transition guards + occupancy rate calculation excluding blocked beds) and `inventory/schemas.ts`.
* Built `InventoryPage.tsx` (`/app/inventory`) with visual Bed Map, List View, status filters, occupancy KPI cards, and guarded manual status transitions.
* Added unit tests in `src/features/inventory/__tests__/bedStateMachine.test.ts`.

## [0.2.0] - 2026-12-25 — Phase 1: Foundation

### Added
* Scaffolded React + Vite + TypeScript + Tailwind CSS v4 + React Router + TanStack Query + React Hook Form + Zod + `react-i18next` (`en`, `te`, `hi`).
* Added Supabase Phase 1 migrations:
  * `supabase/migrations/20261225000001_foundation_identity_tenancy.sql`: `profiles`, `organizations`, `organization_members`, `properties`, `property_staff_assignments`, `roles`, `permissions`, `role_permissions`, `user_role_assignments`, `platform_admins`, and append-only `audit_logs`.
  * `supabase/migrations/20261225000002_foundation_rls_and_rpcs.sql`: default-deny RLS policies, `SECURITY DEFINER` tenant/property helpers, and transactional `create_organization_onboarding` RPC.
  * `supabase/seed.sql`: synthetic permission catalog seed.
* Built India-first utilities (`formatINRFromPaise`, `rupeesToPaise`, `formatDateTimeIST`, `formatContractDate`, `normalizeIndianPhone`, `isValidIndianPinCode`) with Vitest unit tests.
* Built portal shell (`/` public, `/app/*` operator, `/resident/*`, `/admin/*`, `/auth/sign-in`) with language switcher and onboarding form.

## [0.1.0] - 2026-12-25 — Phase 0: Discovery & Specification

### Added
* Initialized Git repository and base directory structure (`docs/`, `supabase/migrations/`, `supabase/functions/`).
* Created all 14 required Phase 0 specification documents in `docs/`:
  * `PROJECT_REQUIREMENTS.md`
  * `BUSINESS_RULES.md`
  * `SYSTEM_ARCHITECTURE.md`
  * `DATABASE_SCHEMA.md`
  * `DATABASE_ER_DIAGRAM.md`
  * `USER_ROLES_PERMISSIONS.md`
  * `API_SPECIFICATION.md`
  * `USER_WORKFLOWS.md`
  * `UI_UX_SCREEN_INVENTORY.md`
  * `SECURITY_REQUIREMENTS.md`
  * `TESTING_STRATEGY.md`
  * `DEVELOPMENT_ROADMAP.md`
  * `INTEGRATION_PLAN.md`
  * `PROJECT_CHANGELOG.md`

### Documented Decisions (Safe Defaults)
* **Rent Collection:** Direct operator merchant model (PGVERSE does not hold/route third-party rent funds).
* **Portal Routing:** Single React + Vite SPA with guarded route groups (`/`, `/app/*`, `/resident/*`, `/admin/*`), structured for optional subdomain splitting later.
* **Settings Scope:** Organization-level defaults (`INR`, `Asia/Kolkata`) with property-level overrides for billing cycles, late fees, GST, invoice prefixes, and deposit/notice rules.
* **Public Discovery:** Shared PGVERSE marketplace + operator property slugs (`/pg/:slug`) gated by `listing_status = 'published'`.
