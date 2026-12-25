# PGVERSE — System Architecture (`SYSTEM_ARCHITECTURE.md`)

**Version:** 1.0  
**Date:** 2026-12-25

---

## 1. Architectural Style: Modular Monolith

PGVERSE is architected as a **modular monolith** with strict domain boundaries, avoiding premature microservices. Business logic lives in typed domain services, PostgreSQL constraints/functions, and Supabase Edge Functions—never in React presentation components.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     React + Vite + TypeScript SPA                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌─────────────┐  │
│  │ Public (/)   │  │ Owner/Staff  │  │ Resident     │  │ Super Admin │  │
│  │ Discovery    │  │ (/app/*)     │  │ (/resident/*)│  │ (/admin/*)  │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬──────┘  │
│         └─────────────────┴─────────────────┴─────────────────┘         │
│                                    │                                    │
│        TanStack Query + React Hook Form + Zod + i18next (en/te/hi)      │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ HTTPS (JWT + Anon Key)
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           Supabase Platform                             │
│  ┌────────────────┐  ┌─────────────────────────┐  ┌──────────────────┐  │
│  │ Supabase Auth  │  │   Supabase PostgreSQL   │  │ Supabase Storage │  │
│  │ Email/Phone/MFA│  │  • RLS (Default Deny)   │  │ Private Buckets  │  │
│  └────────────────┘  │  • Exclusion Constraints│  │ + Signed URLs    │  │
│                      │  • Transactional RPCs   │  └──────────────────┘  │
│                      └────────────┬────────────┘                        │
│                                   │                                     │
│  ┌────────────────────────────────┴──────────────────────────────────┐  │
│  │              Supabase Edge Functions (Deno / TypeScript)          │  │
│  │  • Payment Webhooks (Razorpay Rent & SaaS Billing)                │  │
│  │  • Scheduled Jobs (Rent Gen, Expiry, Reminders, SLA)              │  │
│  │  • Privileged Workflows (Imports, PDFs, Signed URLs, Exports)     │  │
│  └──────┬────────────────────┬────────────────────┬──────────────────┘  │
└─────────┼────────────────────┼────────────────────┼─────────────────────┘
          ▼                    ▼                    ▼
   Razorpay API       WhatsApp Cloud API     Email / SMS / Maps
```

---

## 2. Frontend Architecture

* **Core Stack:** React 18+, Vite, TypeScript (strict mode), Tailwind CSS, `shadcn/ui`.
* **Routing & Portals:** React Router v6+ with route guards (`AuthGuard`, `OrgRoleGuard`, `ResidentGuard`, `SuperAdminGuard`). Portals share UI primitives but enforce separate layouts and permission checks.
* **Server State:** TanStack Query for caching, optimistic updates (only where safe), and invalidation.
* **Forms & Validation:** React Hook Form + Zod schemas shared or mirrored with Edge Function validators.
* **Internationalization:** `react-i18next` with `en`, `te` (Telugu), and `hi` (Hindi) namespaces; all UI copy externalized.

### Repository Layout
```text
src/
  app/            # Router, providers, portal shells, error boundaries
  components/     # Shared UI primitives (shadcn/ui, tables, badges, empty states)
  features/       # Domain modules (api/, hooks/, components/, schemas/, types/)
    auth/
    organizations/
    properties/
    inventory/
    leads/
    bookings/
    residents/
    billing/
    deposits/
    expenses/
    operations/
    communications/
    reports/
    subscriptions/
    admin/
  lib/            # supabaseClient, currency (paise->INR), date (Asia/Kolkata), i18n
  hooks/          # Shared utility hooks
  i18n/           # en/, te/, hi/ JSON translation bundles
  types/          # Generated Supabase DB types + shared domain types
supabase/
  migrations/     # Version-controlled SQL migrations
  functions/      # Edge Functions (webhooks, cron jobs, privileged actions)
  seed.sql        # Synthetic development seed data only
docs/             # All 14 living specification documents
```

---

## 3. Backend & Trust Boundaries

1. **Client Browser (Untrusted):** Holds only the Supabase `anon` key and the authenticated user's short-lived JWT. Never holds `service_role` keys, Razorpay secrets, or WhatsApp tokens.
2. **PostgreSQL + RLS (Primary Enforcement):** Every tenant table enforces RLS using `auth.uid()` joined against `organization_members`, `property_staff_assignments`, or `residents`.
3. **Transactional RPCs (`SECURITY DEFINER` with explicit checks):** Multi-table atomic operations (e.g., reserving a bed, admitting a resident, allocating a payment, approving checkout & releasing a bed) run inside PostgreSQL functions with `SET search_path = public` and explicit permission checks.
4. **Supabase Edge Functions (Trusted Server Layer):** Handle external webhooks (signature verification + idempotency), scheduled batch jobs, bulk CSV/XLSX imports, PDF generation, and Super Admin cross-tenant support actions.

---

## 4. Environment & Deployment Strategy

* **Environments:** `local` (Supabase CLI + Docker or dedicated dev project), `staging`, `production`—each with isolated Supabase projects, storage buckets, and sandbox/live provider keys.
* **Secrets Management:** `.env.local` (gitignored) for frontend `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`; Supabase Vault / Edge Function Secrets for `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_*`, `WHATSAPP_*`.
* **Migrations & CI:** All schema changes via `supabase/migrations/*.sql`; CI runs typecheck, lint, unit tests, DB/RLS tests, and secret scanning before deployment.
