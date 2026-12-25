# PGVERSE — User Workflows & Edge Cases (`USER_WORKFLOWS.md`)

**Version:** 1.0  
**Date:** 2026-12-25

---

## A. New Operator Onboarding
1. Owner signs up (email or Indian mobile +91) and verifies contact.
2. Owner creates `organization` (legal/display name, `Asia/Kolkata`, `INR`).
3. Guided checklist: create first `property` → add `buildings`/`floors`/`rooms`/`beds` → configure billing/deposit rules → invite staff (`property_staff_assignments`) → import existing residents (CSV/XLSX) or add manually → configure payment gateway → review & publish public listing.

## B. Public Discovery to Resident Admission
1. Prospect searches `/`: filters by city, locality, PIN, budget, gender policy, room sharing, food, amenities.
2. Prospect views `/pg/:slug` and submits enquiry or visit request (`consent_captured = true`).
3. `leads` row created; routed to property Front Desk.
4. Staff logs calls, schedules `property_visits`, updates pipeline.
5. Staff creates time-limited `reservations` hold on a `vacant` bed (`hold_expires_at`).
6. Prospect pays optional advance; **edge case:** if hold expires simultaneously with a payment webhook, reservation transitions to `review_required` instead of releasing the bed silently.
7. Staff completes `admission_checklists`, captures documents/consent, runs `admit_resident_to_bed`: bed becomes `occupied`, stay becomes `active`, opening invoice & resident portal invite sent.

## C. Monthly Rent Cycle & Reconciliation
1. Scheduled job identifies `active` / `notice_given` stays due per `property_billing_settings`.
2. Calculates rent (using `stays.agreed_rent_paise` + effective-dated `stay_rent_revisions`), proration, utility allocations, add-ons, discounts, and GST.
3. Accountant/Owner previews batch and issues invoices (`issued` + `ledger_entries` charge).
4. Notifications sent (in-app / WhatsApp / email) per resident preferences.
5. Resident pays online via Razorpay/UPI (verified via webhook—never browser redirect alone) or staff records cash/bank transfer.
6. Payment allocated across invoice(s); overpayment stored as `unapplied_paise` credit; receipt PDF generated.
7. Accountant reconciles bank/UPI references against `unmatched`/`matched`/`duplicate`/`exception` states.

## D. Complaint Resolution
1. Resident or staff creates complaint with category, urgency, and photos.
2. Assigned to staff/vendor; SLA timer starts.
3. Staff posts internal notes (`is_internal = true`, hidden from resident) and public updates.
4. Staff marks `resolved` with before/after photos.
5. Resident confirms (`closed`) or requests reopen with mandatory reason (`in_progress`).

## E. Resident Checkout & Deposit Settlement
1. Resident submits `checkout_requests` (`notice_submitted`).
2. Manager confirms notice terms and move-out date (`notice_accepted` → `move_out_confirmed`).
3. Warden completes room/asset inspection and final meter reading.
4. System computes final prorated rent, utility dues, and itemized damage/other deductions (each with category, amount, evidence, reason).
5. Manager/Owner approves final settlement (`settlement_approved`).
6. Refund/recovery processed (`deposit_transactions`), final settlement statement issued, `stays.status = 'completed'`, and `beds.status = 'vacant'` released atomically.
