# PGVERSE — Integration Plan (`INTEGRATION_PLAN.md`)

**Version:** 1.0  
**Date:** 2026-12-25

---

## Integration Principles
* **No Fake Integrations:** When live provider credentials are unavailable, implement an isolated adapter interface with an explicit **sandbox/mock mode** and clear UI/log indicators (`NOT PRODUCTION-CONNECTED`).
* **Secrets Isolation:** All API keys, webhook secrets, and tokens live in Supabase Edge Function Secrets, never in frontend bundles.

---

## 1. Razorpay (Payments & Subscriptions)

* **Flow 1 — Resident Rent & Booking Payments (Direct Operator Merchant):**
  * Each organization/property configures its Razorpay Key ID + encrypted/vaulted secret or merchant reference.
  * Edge Function `create-rent-order` creates an order in paise (`INR`) with metadata (`organization_id`, `property_id`, `stay_id`, `invoice_id`).
  * Webhook `razorpay-rent-webhook` verifies `X-Razorpay-Signature` (HMAC-SHA256), deduplicates via `payment_webhook_events(provider_event_id)`, and records `payments` + `payment_allocations` + `ledger_entries`.
  * **Rule:** Never mark a payment successful based solely on a browser redirect or checkout modal callback.
* **Flow 2 — PGVERSE SaaS Subscription Billing:**
  * Uses PGVERSE's own Razorpay merchant account and separate `razorpay-saas-webhook` endpoint updating `subscriptions` and `subscription_invoices`.

## 2. WhatsApp Business Cloud API
* Used for approved template messages: enquiry acknowledgement, visit reminder, invoice issued, payment receipt, due/overdue reminders, complaint updates.
* Supports `en`, `te`, and `hi` template variants; checks `notification_preferences` opt-out before dispatch; logs `queued → sent → delivered → read / failed` in `message_delivery_logs`.

## 3. Transactional Email & SMS
* **Email Provider (e.g., Resend / Postmark / SES):** Verification, receipts, agreements, invoices, notices.
* **SMS Provider (DLT-compliant Indian provider, e.g., MSG91 / Twilio):** OTP fallback and critical payment/curfew alerts with strict rate limiting.

## 4. Maps & Geocoding
* Property lat/lng pin and nearby landmark/distance search on public discovery (`/`).
* API key restricted by HTTP referrer/domain; never expose private resident addresses.

## 5. PDF & Document Generation
* Versioned HTML/PDF templates for rent invoices, payment receipts, resident agreements, and final checkout settlement statements generated server-side in Edge Functions.
