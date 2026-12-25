# PGVERSE — Development Roadmap (`DEVELOPMENT_ROADMAP.md`)

**Version:** 1.0  
**Date:** 2026-12-25

---

## Phased Delivery Plan

| Phase | Scope | Key Deliverables | Exit Gate |
| :--- | :--- | :--- | :--- |
| **0. Discovery & Specification** *(Current)* | Repo inspection, requirements, business rules, schema, ER diagram, RBAC, RLS, API, workflows, UI inventory, threat model, roadmap. | All 14 `docs/*.md` files; documented safe defaults. | Reviewed docs; no unresolved core-domain blockers. |
| **1. Foundation** | Vite + React + TS + Tailwind + `shadcn/ui`, `i18n` (`en`/`te`/`hi`), Supabase migrations, `organizations`, `profiles`, `organization_members`, `property_staff_assignments`, `audit_logs`, RLS helpers, CI checks. | App shell, auth flows, org onboarding, RBAC & RLS test suite. | Tenant isolation negative tests pass; lint/typecheck/CI green. |
| **2. Property Inventory** | `properties`, `buildings`, `floors`, `rooms`, `beds`, `property_billing_settings`, `property_media`, visual bed map, public listing controls. | Inventory CRUD, bed state machine, overlap prevention. | No duplicate bed assignments; status transitions & RLS verified. |
| **3. Leads & Admissions** *(MVP)* | Public discovery (`/` & `/pg/:slug`), lead capture & CRM, visit scheduling, time-limited `reservations`, `residents`, `stays`, `stay_bed_assignments`, admission wizard. | End-to-end enquiry → reservation → bed admission flow. | Concurrent bed hold/admission race tests & E2E flow pass. |
| **4. Resident Operations** *(MVP)* | Resident portal (`/resident/*`), stay view, `complaints` & maintenance workflow, `notices`, basic visitor/parcel logs. | Resident self-service + staff complaint/ops inbox. | Resident sees only own records; internal notes hidden. |
| **5. Finance Core** *(MVP)* | `invoices`, `invoice_items`, `payments`, `payment_allocations`, `ledger_entries`, `deposit_transactions`, `checkout_requests`, `expenses`, receipts. | Rent cycle math, proration, offline/online recording, checkout settlement. | Financial calculation, immutability & reconciliation tests pass. |
| **6. Integrations & Automation** | Razorpay (rent & SaaS adapters), WhatsApp Cloud API, Email/SMS adapters, scheduled Edge Functions (rent gen, expiry, reminders), PDF receipts, Maps. | Isolated adapters with sandbox/mock mode + webhook idempotency. | Sandbox integration & duplicate webhook tests pass. |
| **7. Reports & SaaS Billing** | Server-side aggregated reports & CSV/XLSX/PDF exports; `plans`, `subscriptions`, entitlements enforcement, Super Admin portal (`/admin/*`). | Operational/financial reports + SaaS subscription lifecycle. | Tenant-scoped reports & server-side plan limits pass. |
| **8. Hardening & Launch** | Performance tuning, accessibility audit, security review, backup/restore drill, monitoring/alerting, legal/tax review, runbooks. | Production readiness checklist & incident runbooks. | Release checklist signed off; zero P0/P1 security findings. |

---

## MVP Scope Note
Phases **1 through 5** (plus Razorpay sandbox in Phase 6) form the core **MVP**: tenant-isolated inventory, leads/admissions, resident portal, rent/deposit ledger, receipts, complaints, and core occupancy/collections dashboards. Advanced QR passes, meal/mess management, and AI assistant are deferred to post-MVP phases.
