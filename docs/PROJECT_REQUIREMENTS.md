# PGVERSE — Project Requirements (`PROJECT_REQUIREMENTS.md`)

**Version:** 1.0  
**Date:** 2026-12-25  
**Source of Truth:** [PGVERSE_Project_Blueprint_for_Antigravity.pdf](../PGVERSE_Project_Blueprint_for_Antigravity.pdf)

---

## 1. Vision & Product Positioning

PGVERSE is a production-oriented, India-first, multi-tenant SaaS operating system for Paying Guest (PG) accommodations, hostels, co-living spaces, and managed rental properties. It digitizes the full accommodation lifecycle—from public discovery and lead capture to visit scheduling, reservation, admission, stay management, rent/utility billing, deposits, complaints, gate/visitor operations, checkout settlement, and SaaS subscription management.

### Primary Outcomes
1. Eliminate manual registers, spreadsheets, and ad-hoc WhatsApp payment tracking.
2. Provide owners a live, accurate view of occupancy, collections, vacancies, pending dues, and operational issues.
3. Prevent bed double-booking and preserve an immutable, auditable history of every stay and financial event.
4. Give residents a transparent self-service portal for agreements, invoices, online/UPI payments, receipts, deposits, and complaints.
5. Improve enquiry-to-admission conversion via public discovery and structured lead CRM.
6. Enforce role-based workflows across owners, managers, wardens, front-desk, accountants, security, maintenance, residents, and Super Admins.

---

## 2. Documented Safe Defaults (Architecture & Product Decisions)

| Decision Area | Documented Safe Default | Rationale |
| :--- | :--- | :--- |
| **Rent Collection Model** | **Direct Operator Merchant** (each organization/property connects its own Razorpay merchant account via an isolated adapter). PGVERSE SaaS subscription billing uses PGVERSE's own Razorpay merchant account. | Avoids holding or routing third-party rent funds without a reviewed marketplace/escrow legal and RBI/PA architecture (Blueprint §17). |
| **Portal Routing** | **Single React + Vite SPA** with strict route groups (`/`, `/app/*`, `/resident/*`, `/admin/*`) sharing a component library and Supabase auth/RBAC layer, structured for optional subdomain splitting later (`yourdomain.com`, `app.`, `resident.`, `admin.`). | Accelerates MVP delivery while preserving clean portal boundaries and zero trust in client-side route hiding. |
| **Settings Scope** | **Organization-level defaults** (currency `INR`, timezone `Asia/Kolkata`, financial year, branding, SaaS plan) with **property-level overrides** (rent cycle, billing day, proration, late fees, deposit rules, notice period, GST/tax, invoice prefix, house rules, curfew). | Multi-property operators often run properties with different rules or tax treatments (Blueprint §17). |
| **Public Discovery** | **Shared PGVERSE Marketplace** + **operator public property slugs** (`/pg/:slug`), requiring explicit publication status (`published`) and consent. | Supports both marketplace discovery and direct operator sharing without exposing private tenant data. |
| **Initial Build Target** | Full 8-phase blueprint documented in `docs/`; **MVP (Phases 1–5 core)** prioritized for initial implementation. | Optimizes for trust, tenant isolation, bed exclusivity, and ledger correctness before secondary features (Blueprint §12, §18). |

---

## 3. Personas & Portals

| Portal / Role | Primary Goals & Capabilities |
| :--- | :--- |
| **Public Website** | Search PGs by city/locality/landmark/PIN/budget/gender/sharing/amenities; view property details; submit enquiry or visit request; save favourites. |
| **Owner / Organization Admin** | Full organization & property setup, inventory, pricing, staff & role management, financials, reports, integrations, and SaaS subscription billing. |
| **Property Manager** | Run assigned properties: rooms/beds, admissions, resident lifecycle, collections, complaints, notices, and staff coordination. |
| **Warden / Operations** | Resident check-in/out, gate/attendance operations, complaints, notices, visitor logs, and daily tasks. |
| **Front Desk / Sales** | Lead inbox, follow-ups, visit scheduling, reservations, admission checklists, and onboarding. |
| **Accountant** | Invoices, payment recording, receipts, expenses, deposits, refunds, UPI/bank reconciliation, and financial reports. |
| **Security / Gate Staff** | Visitor entry/exit logs, resident gate events, parcel logs, and authorized pass verification. |
| **Maintenance Staff** | Assigned maintenance tickets, work status updates, material/cost notes, and before/after resolution evidence. |
| **Resident** | View stay, bed, invoices, dues, receipts, statement, deposit balance, agreement, notices; pay online; raise complaints; request transfers/leave/checkout. |
| **Super Admin** | Manage PGVERSE SaaS: organizations, plans, subscriptions, usage, support cases, platform announcements, abuse flags, and audited support access. |

---

## 4. Functional Scope (14 Core Modules)

1. **Organization, Onboarding & Setup:** Email/Indian mobile auth, optional MFA, org profile, India-first defaults (`Asia/Kolkata`, `INR`), guided onboarding checklist, CSV/XLSX bulk import with validation preview.
2. **Property & Public Listing Management:** Property profile, category (PG, hostel, co-living, student, working-professional, managed rental), gender policy, food/amenities, house rules, curfew, media in private/controlled Storage, SEO slug, visibility lifecycle (`draft`, `pending_review`, `published`, `paused`, `archived`).
3. **Inventory Hierarchy & Bed Management:** `Organization → Property → Building/Block → Floor → Room → Bed`. Bed states (`Vacant`, `Reserved`, `Occupied`, `Maintenance`, `Blocked`), room default pricing vs. effective-dated resident contract rent, visual bed map, overlap prevention.
4. **Leads, Enquiries & Public Discovery:** Geo/text/filter search, lead capture with consent & spam/rate protection, pipeline (`New → Contacted → Visit Scheduled → Visit Completed → Negotiation → Booked / Lost / Not Interested`), visit slots, staff assignment.
5. **Booking, Reservation & Admission:** Eligibility check, quote, time-limited reservation with atomic bed hold & expiry check, document checklist, agreement acknowledgement, bed assignment, stay activation, opening invoice.
6. **Resident CRM & Stay Lifecycle:** Resident profile, emergency/guardian contacts, secure private documents with access audit, multiple historical stays, check-in handover checklist, transfers, rent revisions with effective dates, leave/out-pass.
7. **Rent, Invoices & Resident Payments:** Configurable billing cycles (calendar month, anniversary, 30-day, weekly, daily, custom), proration, line items, draft/issue/paid/overdue/void states, online (Razorpay/UPI) & offline (cash/bank/UPI) payments, partial/advance/unapplied credits, late fees, waivers, immutable ledger events, reconciliation.
8. **Security Deposits & Checkout Settlement:** Deposits tracked as liabilities separate from rent revenue; 10-step checkout workflow (notice → confirmation → inspection → final meter reading → final dues → itemized deductions with evidence → settlement approval → refund/payment → bed release).
9. **Expenses & Business Finance:** Categorized property/org expenses, vendor tracking, receipt attachments, P&L / cash flow summaries separated from deposits and SaaS billing.
10. **Electricity, Utilities & Add-On Services:** Meter readings with photo evidence, sub-meter/per-person/fixed/manual allocation, food/mess plans, laundry, parking.
11. **Complaints, Maintenance & Tasks:** Resident/staff tickets, categories, SLA tracking, internal vs. resident-visible comments, before/after photos, reopen with reason.
12. **Gate, Visitors, Parcels & Resident Movement:** Visitor log, parcel log with proof, optional pass/curfew alerts, short-lived signed QR tokens (later phase), non-invasive tracking.
13. **Communication & Notifications:** In-app, email, WhatsApp Business Cloud API, SMS, optional web push; template variables, English/Telugu/Hindi variants, consent/opt-out, delivery & retry logs.
14. **Reports, Analytics & SaaS Admin:** Server-side aggregated reports (occupancy, availability, collections, revenue, deposits, expenses, lifecycle, leads, operations, utilities, SaaS platform) with CSV/XLSX/PDF export; plan catalog, entitlements, subscription lifecycle, audited Super Admin support access.

---

## 5. Non-Functional Requirements

* **Multi-Tenancy & Security:** Default-deny PostgreSQL RLS on every tenant-owned table; server-side permission checks; zero trust in client-supplied `organization_id` or role claims.
* **Financial Precision:** Integer paise (`BIGINT`) for all monetary amounts; `INR` formatting (`en-IN`); UTC `timestamptz` in DB displayed in `Asia/Kolkata` (or property timezone).
* **Internationalization (i18n):** Externalized UI strings supporting **English (`en`)**, **Telugu (`te`)**, and **Hindi (`hi`)** from Phase 1.
* **Privacy & Compliance:** Data minimization; **do not require Aadhaar by default**; private storage buckets with short-lived signed URLs and audit logging for sensitive documents.
* **Responsiveness & Accessibility:** Mobile-first for wardens/reception/residents; desktop-optimized for owners/accountants; keyboard navigation and WCAG-compliant contrast.
