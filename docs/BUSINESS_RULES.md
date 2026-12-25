# PGVERSE — Business Rules & Non-Negotiable Invariants (`BUSINESS_RULES.md`)

**Version:** 1.0  
**Date:** 2026-12-25

---

## 1. The 14 Non-Negotiable Invariants

1. **Tenant Isolation:** Every tenant-owned record must be scoped to an `organization_id` (and `property_id` where applicable). Cross-tenant reads or writes are strictly forbidden.
2. **Bed Exclusivity:** A bed cannot have overlapping `confirmed` or `active` assignments/holds. Enforced at the PostgreSQL constraint/transaction level, never solely in the UI.
3. **Reservation Expiry Safety:** Temporary bed holds expire atomically. Before releasing a bed from `Reserved` to `Vacant`, the system must verify there is no completed payment or active admission requiring manual review.
4. **Historical Financial Truth:** Posted invoices, payments, allocations, refunds, deposit events, stays, and audit logs are **never silently edited or deleted**. Corrections must use `void`, `credit_note`, `reversal`, or `adjustment` ledger entries.
5. **Pricing History Preservation:** Updating a room's `default_rent_paise` must never retroactively or silently alter existing stays' `agreed_rent_paise`. Rent revisions require an explicit `effective_date` and record.
6. **Invoice vs. Payment Separation:** Issuing an invoice creates a receivable charge event. Payment receipt and payment allocation to invoice(s) are distinct events.
7. **Partial Payment & Unapplied Credit:** A single payment may partially pay an invoice, span multiple invoices, or leave an unapplied advance/overpayment credit—all fully traceable via `payment_allocations`.
8. **Deposit Accounting Separation:** Security deposits are **liabilities held**, never ordinary rental income. Deductions and refunds are explicit ledger/deposit events.
9. **Refund Integrity:** Total refunds against a payment or deposit cannot exceed the eligible captured/held amount and require elevated permission + approval.
10. **Webhook Idempotency:** Duplicate payment gateway callbacks (same provider event ID) must be deduplicated and never create duplicate payments, allocations, or subscription activations.
11. **Controlled Checkout & Bed Release:** A bed cannot transition to `Vacant` on checkout until required inspection, final charges, deposit settlement approval, and inventory release rules are satisfied. Historical stay records remain intact.
12. **Server-Enforced Authorization:** Hiding UI elements is not security. All permissions are enforced via Supabase RLS policies and trusted server-side RPCs/Edge Functions.
13. **Comprehensive Audit Trail:** Sensitive operations (refunds, deposit deductions, role changes, document access, exports, suspensions, Super Admin support access) must record actor, tenant, property, action, target, timestamp, and before/after summary.
14. **Data Minimization:** Collect only necessary resident data; do not require Aadhaar by default; enforce retention and signed URL expiry on sensitive files.

---

## 2. Entity State Machines & Allowed Transitions

### 2.1 Bed Status (`beds.status`)
* **States:** `vacant`, `reserved`, `occupied`, `maintenance`, `blocked`
* **Allowed Transitions:**
  * `vacant` → `reserved` (on active reservation hold), `occupied` (walk-in/direct admission), `maintenance`, `blocked`
  * `reserved` → `occupied` (admission check-in), `vacant` (reservation cancelled/expired with no payment/admission conflict), `maintenance`, `blocked`
  * `occupied` → `vacant` (only via approved checkout settlement or completed transfer), `maintenance` (after checkout/transfer)
  * `maintenance` → `vacant`, `blocked`
  * `blocked` → `vacant`, `maintenance`
* **Rule:** `occupied` and `reserved` states must correspond to an active `stay_bed_assignments` or non-expired `reservations` row.

### 2.2 Lead Status (`leads.status`)
* **Pipeline:** `new` → `contacted` → `visit_scheduled` → `visit_completed` → `negotiation` → `booked` | `lost` | `not_interested`
* **Rule:** `lost` and `not_interested` require a `lost_reason`. A lead is distinct from a `resident` until admission/conversion.

### 2.3 Reservation Status (`reservations.status`)
* **States:** `pending_payment`, `held`, `confirmed`, `converted`, `expired`, `cancelled`, `no_show`, `review_required`
* **Rule:** Expiry job transitions `held` / `pending_payment` → `expired` only if no completed `booking_payments` exist; if a late webhook/payment is detected, transition to `review_required` and alert staff.

### 2.4 Stay Status (`stays.status`)
* **States:** `pending`, `confirmed`, `active`, `notice_given`, `checkout_pending`, `completed`, `cancelled`
* **Allowed Transitions:**
  * `pending` → `confirmed`, `cancelled`
  * `confirmed` → `active` (check-in completed), `cancelled`
  * `active` → `notice_given` (notice submitted/accepted), `checkout_pending` (immediate/approved checkout)
  * `notice_given` → `checkout_pending`, `active` (notice withdrawn with manager approval)
  * `checkout_pending` → `completed` (settlement approved & bed released)

### 2.5 Invoice Status (`invoices.status`)
* **States:** `draft`, `issued`, `partially_paid`, `paid`, `overdue`, `void`
* **Rule:** `draft` invoices do not affect resident receivable balance until `issued`. `void` reverses uncollected charges or pairs with a `credit_note` if previously issued.

### 2.6 Complaint / Maintenance Status (`complaints.status`)
* **States:** `new` → `assigned` → `in_progress` → `waiting_for_resident_or_parts` → `resolved` → `closed`
* **Rule:** `resolved` → `closed` (resident confirmation or auto-close policy) or `resolved` → `in_progress` (reopened with mandatory `reopen_reason`).

### 2.7 Checkout Request Status (`checkout_requests.status`)
* **Flow:** `notice_submitted` → `notice_accepted` → `move_out_confirmed` → `inspection_done` → `final_dues_calculated` → `settlement_approved` → `settled_and_released` (or `cancelled`).

### 2.8 SaaS Subscription Status (`subscriptions.status`)
* **States:** `trial`, `active`, `past_due`, `grace_period`, `suspended`, `cancelled`, `expired`
* **Rule:** `suspended` blocks write operations for new admissions/invoices while preserving read/export access per retention policy.

---

## 3. Billing, Proration & Financial Rules

* **Monetary Units:** All money stored as `BIGINT` in **paise** (1 INR = 100 paise). Rounding mode (e.g., `half_up` to nearest rupee or paise) is configurable per property.
* **Billing Cycles:** `calendar_month` (1st to end of month), `monthly_anniversary` (based on check-in day), `rolling_30_day`, `weekly`, `daily`, `custom`.
* **Proration:** Partial first/last periods calculate `daily_rate = round(monthly_rent / days_in_period)` × `occupied_days` (inclusive of check-in day, configurable for move-out day).
* **Late Fees:** Configurable per property: `fixed_paise` or `percentage_bps` (basis points), `grace_days`, `max_cap_paise`. Waivers require `waive_fee` permission and mandatory `reason`.
* **Occupancy Metric Definition:**
  * `Total Sellable Beds = Total Beds - Blocked Beds` (configurable whether `Maintenance` beds are included in denominator; documented on report UI).
  * `Occupancy Rate = Occupied Beds / Total Sellable Beds`.
