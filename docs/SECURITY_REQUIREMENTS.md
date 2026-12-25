# PGVERSE — Security, Privacy & Compliance (`SECURITY_REQUIREMENTS.md`)

**Version:** 1.0  
**Date:** 2026-12-25

---

## 1. Threat Model & Trust Boundaries

| Threat Vector | Mitigation |
| :--- | :--- |
| **Cross-Tenant Data Leakage (IDOR)** | Mandatory PostgreSQL RLS on all tenant tables (`organization_id` + `property_id` checks). Never trust client-supplied `organization_id` or `role`. |
| **Privilege Escalation** | Roles stored in `organization_members` / `property_staff_assignments` / `platform_admins`; evaluated in DB helper functions (`is_org_member()`, `has_property_role()`). |
| **Double-Booking / Race Conditions** | PostgreSQL `EXCLUDE` constraint on `stay_bed_assignments` + `SELECT ... FOR UPDATE` inside transactional RPCs. |
| **Payment Webhook Forgery / Replay** | HMAC-SHA256 signature verification against Razorpay webhook secret + unique `provider_event_id` in `payment_webhook_events`. |
| **Sensitive Document Exposure** | Resident IDs and agreements stored in **private** Supabase Storage buckets; accessed only via short-lived (e.g., 60s) signed URLs generated after permission check + audit log write. |
| **Public Form / OTP Abuse** | Rate limiting on public enquiry, visit request, login, and OTP endpoints; input validation via Zod. |

---

## 2. Row Level Security (RLS) Policy Matrix

Every tenant-owned table enables `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` with **default deny** (no policy = no access).

| Table Group | Public (`anon`) | Resident (`authenticated`) | Staff (`authenticated`) | Owner / Org Admin | Super Admin |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`properties` (public fields)** | `SELECT` where `listing_status = 'published'` | `SELECT` published + own property | `SELECT` assigned properties | `ALL` in own org | `SELECT` (audited) |
| **`buildings` / `floors` / `rooms` / `beds`** | `SELECT` summary via safe public view only | `SELECT` own assigned room/bed | `SELECT/MUTATE` assigned properties per role | `ALL` in own org | — |
| **`leads` / `property_visits`** | `INSERT` via rate-limited RPC only | — | `SELECT/UPDATE` assigned properties | `ALL` in own org | — |
| **`residents` / `stays`** | — | `SELECT` where `residents.user_id = auth.uid()` | `SELECT/MUTATE` assigned properties | `ALL` in own org | Audited support case only |
| **`resident_documents`** | — | `SELECT/INSERT` own docs | `SELECT/VERIFY` assigned properties (logged) | `ALL` in own org | — |
| **`invoices` / `payments` / `ledger_entries`** | — | `SELECT` own stay invoices/payments | `SELECT/INSERT` per Accountant/Manager role | `SELECT/INSERT` in own org (no `DELETE`) | — |
| **`complaints`** | — | `SELECT/INSERT` own; cannot see `is_internal = true` comments | `SELECT/UPDATE` assigned properties | `ALL` in own org | — |
| **`audit_logs`** | — | — | — | `SELECT` own org | `SELECT` platform-wide |
| **`plans` / `subscriptions`** | `SELECT` active public plans | — | — | `SELECT` own org subscription | `ALL` |

---

## 3. Secrets, Storage & Privacy Controls

* **Secrets:** `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, and `WHATSAPP_ACCESS_TOKEN` reside exclusively in Supabase Edge Function Secrets / Vault—never in `VITE_*` env vars.
* **Identity Data Caution (India):** PGVERSE **must not require Aadhaar by default**. If an operator collects lawful KYC documents, purpose & consent are recorded in `resident_consents`, access is audited, and retention policies apply.
* **Legal Disclaimer:** Having consent checkboxes and privacy pages does not constitute legal compliance; qualified Indian legal/tax counsel must review privacy, tenancy, GST, and payment obligations prior to production launch.
