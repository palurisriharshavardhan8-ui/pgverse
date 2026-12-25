# PGVERSE — UI/UX Screen Inventory (`UI_UX_SCREEN_INVENTORY.md`)

**Version:** 1.0  
**Date:** 2026-12-25

---

## 1. Portal Route Structure

| Portal | Base Path | Auth Guard |
| :--- | :--- | :--- |
| **Public Discovery** | `/` | None (optional user session for saved properties) |
| **Owner & Staff App** | `/app/*` | Authenticated + active `organization_members` |
| **Resident Portal** | `/resident/*` | Authenticated + active/historical `residents` link |
| **Platform Super Admin** | `/admin/*` | Authenticated + `platform_admins` |

---

## 2. Screen Inventory by Area

* **Public (`/`):** Home & Search, Search Results with Filters & Map, Property Detail (`/pg/:slug`), Enquiry & Visit Request Modal, Sign-In / Sign-Up, Saved Properties.
* **Owner / Staff (`/app/*`):**
  * **Overview:** Live Dashboard (KPI cards linking to filtered views), Guided Onboarding Checklist.
  * **Properties & Inventory (`/app/properties`):** Property List, Property Profile & Listing Preview, Buildings/Floors/Rooms List, Visual Bed Map (color + label + icon status), Pricing & Billing Rules.
  * **Leads & Admissions (`/app/leads`, `/app/admissions`):** Lead Inbox, Lead Detail & Activity Timeline, Visit Calendar, Reservations & Expiry Queue, Waitlist, Admission & Handover Wizard.
  * **Residents (`/app/residents`):** Resident Directory, Resident Profile (Stays, Documents with audited viewer, Notes, Transfers, Notice/Checkout).
  * **Finance (`/app/finance`):** Invoices List & Detail, Payment Collection & Ledger, Receipts, Security Deposits, Refunds, Expenses, Utility Meter Readings, UPI/Bank Reconciliation.
  * **Operations (`/app/operations`):** Complaints Inbox & Detail, Maintenance Tasks, Visitor Log, Gate Events & Passes, Parcel Log, Notices & Announcements.
  * **Reports (`/app/reports`):** Occupancy, Availability, Collections, Revenue, Deposits, Expenses, Resident Lifecycle, Leads Funnel, Operations SLA, Utilities, CSV/XLSX/PDF Exports.
  * **Settings (`/app/settings`):** Organization Profile, Staff & Role Matrix, Billing/Tax/Fee Rules, Notification Templates (`en`/`te`/`hi`), Payment & Messaging Integrations, Audit Log, SaaS Subscription.
* **Resident Portal (`/resident/*`):** Dashboard (current bed, next due, announcements), My Stay & Agreement, Invoices & Online Pay, Payment Receipts & Statement, Deposit & Checkout Request, Complaints, Leave/Pass & Transfer Requests, Profile & Consent Preferences.
* **Super Admin (`/admin/*`):** Platform Overview (MRR/Organizations), Organizations Directory, Plans & Entitlements, Subscriptions & Invoices, Support Cases (Audited Access), Feature Flags, Platform Audit Log.

---

## 3. UX & Accessibility Standards
* Mobile-first responsive layouts (wardens/security/residents on mobile; owners/accountants on desktop).
* Every data table supports search, filter, sort, pagination, and clear empty/loading/error/permission-denied states.
* Status badges pair color with text label and icon (never color alone).
* Destructive or financial actions (refunds, voids, deductions, bed release) require an explicit confirmation dialog showing amount, target, and consequences.
