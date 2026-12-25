# PGVERSE — User Roles & Permissions Matrix (`USER_ROLES_PERMISSIONS.md`)

**Version:** 1.0  
**Date:** 2026-12-25

---

## 1. Identity & Scoping Model

* **Organization-Scoped Membership (`organization_members`):** Links a `profile` (`auth.users.id`) to an `organization_id` with a base role (`owner`, `org_admin`, `accountant`, `staff`).
* **Property-Scoped Assignments (`property_staff_assignments`):** Grants a member a specific role (`property_manager`, `warden`, `front_desk`, `accountant`, `security`, `maintenance`) on one or more `property_id`s.
* **Multi-Org / Multi-Property:** A single user may belong to multiple organizations or hold different roles across properties.
* **Resident Identity (`residents.user_id`):** Links a resident record to an authenticated user; scoped strictly to their own profile, stays, invoices, payments, deposits, documents, and complaints.
* **Platform Super Admin (`platform_admins`):** Separate table and claim check; completely isolated from tenant memberships. Support access to tenant data requires a time-bound, audited `support_cases` session.

---

## 2. Role Permission Matrix

Legend: **O** = Org-wide, **P** = Assigned Properties Only, **S** = Self/Own Records Only, **—** = No Access

| Capability / Action | Owner | Org Admin | Property Mgr | Warden | Front Desk | Accountant | Security | Maintenance | Resident | Super Admin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Org Settings & Billing/Plan** | O | O | — | — | — | View (O) | — | — | — | Platform |
| **Manage Staff & Roles** | O | O | P (non-admin) | — | — | — | — | — | — | — |
| **Properties & Public Listing** | O | O | P | View (P) | View (P) | View (P) | — | — | Public | Moderate |
| **Inventory (Rooms/Beds/Pricing)** | O | O | P | View (P) | View (P) | View (P) | — | View (P) | — | — |
| **Leads & Visits** | O | O | P | View (P) | P | — | — | — | — | — |
| **Reservations & Admissions** | O | O | P | Check-in (P) | P | View (P) | — | — | — | — |
| **Resident Profiles & Docs** | O | O | P | P (limited) | P (onboard) | — | — | — | S | Audited |
| **Invoices & Charges** | O | O | P | — | — | O / P | — | — | S (View) | — |
| **Record Payments & Receipts** | O | O | P | — | Collect (P) | O / P | — | — | S (Pay) | — |
| **Waivers, Refunds & Reversals** | O | O | P (capped) | — | — | O / P | — | — | — | — |
| **Deposits & Checkout Settlement** | O | O | P (approve) | Inspect (P) | — | O / P | — | — | S (View) | — |
| **Expenses & Utilities** | O | O | P | Meter (P) | — | O / P | — | — | S (View own) | — |
| **Complaints & Maintenance** | O | O | P | P | P | Billing (P) | — | Assigned (P) | S | — |
| **Gate, Visitors & Parcels** | O | O | P | P | P | — | P | — | S (Passes) | — |
| **Financial & Ops Reports / Export** | O | O | P | Ops (P) | Leads (P) | O / P | — | — | — | Platform |
| **Audit Logs** | O | O | — | — | — | Fin (O) | — | — | — | Platform |

---

## 3. Sensitive Actions Requiring Elevated Permissions & Audit Events

The following actions **must** verify elevated permissions server-side, prompt for UI confirmation (showing amount/target/consequences), and write an immutable row to `audit_logs`:
1. Issuing a **refund** or **payment reversal**.
2. Approving **deposit deductions** or **checkout settlement**.
3. Waiving **late fees** or issuing **credit notes / voiding invoices**.
4. Changing **staff roles**, **property assignments**, or **revoking access**.
5. Viewing or downloading **resident identity documents** (creates a document-access audit event).
6. Exporting **bulk resident or financial data** (CSV/XLSX/PDF).
7. Changing **payment gateway / bank settings** or **rent revisions** on active stays.
8. **Super Admin** tenant suspension, plan override, or time-bound support impersonation/inspection.
