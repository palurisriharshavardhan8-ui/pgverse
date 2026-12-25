# PGVERSE — Database Schema (`DATABASE_SCHEMA.md`)

**Version:** 1.0  
**Date:** 2026-12-25  
**Database:** PostgreSQL 15+ (Supabase)

---

## 1. Global Schema Conventions

* **Primary Keys:** `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
* **Tenant Scoping:** Tenant-owned tables include `organization_id uuid NOT NULL REFERENCES organizations(id)` and, where property-scoped, `property_id uuid REFERENCES properties(id)`.
* **Money:** All monetary values stored as `bigint` in **paise** (`100` = ₹1.00). Never `float` or `double precision`.
* **Timestamps & Dates:** All timestamps use `timestamptz NOT NULL DEFAULT now()` (UTC). Contractual dates (move-in, billing period, due date) use `date`.
* **Soft Archive vs. Immutable History:** Master data (`properties`, `rooms`, `beds`, `service_catalog`) may use `archived_at timestamptz`. Financial/stay/audit tables (`invoices`, `payments`, `ledger_entries`, `deposit_transactions`, `stays`, `audit_logs`) are **never deleted or soft-deleted**.

---

## 2. Core Tables by Domain

### Domain 1: Identity & Tenancy
* **`profiles`**: `id (uuid PK -> auth.users.id)`, `full_name (text)`, `email (text)`, `phone_e164 (text)`, `avatar_url (text)`, `preferred_locale (text DEFAULT 'en')`, `created_at`, `updated_at`.
* **`organizations`**: `id`, `legal_name`, `display_name`, `slug (unique)`, `owner_user_id (-> profiles)`, `gstin (text)`, `pan (text)`, `timezone (text DEFAULT 'Asia/Kolkata')`, `currency (text DEFAULT 'INR')`, `financial_year_start_month (int DEFAULT 4)`, `status (active|suspended|closed)`, `created_at`.
* **`organization_members`**: `id`, `organization_id`, `user_id`, `role (owner|org_admin|accountant|staff)`, `status (invited|active|suspended)`, `UNIQUE(organization_id, user_id)`.
* **`properties`**: `id`, `organization_id`, `name`, `slug (unique)`, `category (pg|hostel|co_living|student|working_professional|managed_rental)`, `gender_policy (male|female|co_ed)`, `address_line1`, `locality`, `landmark`, `city`, `district`, `state`, `pin_code`, `lat (numeric)`, `lng (numeric)`, `timezone (text DEFAULT 'Asia/Kolkata')`, `listing_status (draft|pending_review|published|paused|archived)`, `operating_status (active|inactive)`, `archived_at`.
* **`property_staff_assignments`**: `id`, `organization_id`, `property_id`, `user_id`, `role (property_manager|warden|front_desk|accountant|security|maintenance)`, `is_active (bool)`, `UNIQUE(property_id, user_id, role)`.
* **`roles` / `permissions` / `role_permissions` / `user_role_assignments`**: Normalized RBAC definitions supporting predefined roles and optional custom permission bundles.
* **`platform_admins`**: `user_id (PK -> profiles)`, `role (super_admin|support_agent)`, `is_active (bool)`, `created_at`.

### Domain 2: Property Structure & Inventory
* **`buildings`**: `id`, `organization_id`, `property_id`, `name`, `sort_order (int)`, `UNIQUE(property_id, name)`.
* **`floors`**: `id`, `organization_id`, `property_id`, `building_id`, `name_or_number`, `sort_order (int)`, `UNIQUE(building_id, name_or_number)`.
* **`rooms`**: `id`, `organization_id`, `property_id`, `floor_id`, `room_number`, `room_type`, `capacity (int)`, `sharing_type (single|double|triple|quad|dorm)`, `default_rent_paise (bigint)`, `default_deposit_paise (bigint)`, `amenities (text[])`, `archived_at`, `UNIQUE(property_id, room_number)`.
* **`beds`**: `id`, `organization_id`, `property_id`, `room_id`, `bed_label`, `status (vacant|reserved|occupied|maintenance|blocked)`, `status_reason (text)`, `archived_at`, `UNIQUE(room_id, bed_label)`.
* **`property_media`**: `id`, `organization_id`, `property_id`, `storage_path`, `caption`, `is_cover (bool)`, `sort_order (int)`.
* **`property_billing_settings`**: `property_id (PK)`, `organization_id`, `billing_cycle (calendar_month|anniversary|rolling_30|weekly|daily)`, `billing_day (int)`, `due_days (int)`, `proration_enabled (bool)`, `late_fee_type (none|fixed|percent)`, `late_fee_value (bigint)`, `late_fee_grace_days (int)`, `late_fee_cap_paise (bigint)`, `gst_enabled (bool)`, `gst_rate_bps (int)`, `invoice_prefix (text)`, `next_invoice_seq (bigint)`, `notice_period_days (int)`.

### Domain 3: Leads & Public Discovery
* **`leads`**: `id`, `organization_id`, `property_id`, `full_name`, `phone_e164`, `email`, `move_in_date (date)`, `budget_paise (bigint)`, `occupancy_pref`, `source_id`, `status (new|contacted|visit_scheduled|visit_completed|negotiation|booked|lost|not_interested)`, `lost_reason`, `assigned_to_user_id`, `next_followup_at (timestamptz)`, `consent_captured (bool)`, `created_at`.
* **`lead_activities`**: `id`, `organization_id`, `lead_id`, `actor_user_id`, `activity_type (call|note|status_change|whatsapp|visit)`, `notes`, `created_at`.
* **`property_visits`**: `id`, `organization_id`, `property_id`, `lead_id`, `scheduled_start (timestamptz)`, `scheduled_end (timestamptz)`, `assigned_staff_id`, `status (scheduled|completed|rescheduled|cancelled|no_show)`, `outcome_notes`.
* **`saved_properties`**: `user_id`, `property_id`, `created_at`, `PRIMARY KEY(user_id, property_id)`.

### Domain 4: Booking & Admission
* **`reservations`**: `id`, `organization_id`, `property_id`, `lead_id`, `bed_id`, `prospective_name`, `prospective_phone`, `expected_move_in (date)`, `quoted_rent_paise (bigint)`, `quoted_deposit_paise (bigint)`, `advance_amount_paise (bigint)`, `hold_expires_at (timestamptz)`, `status (pending_payment|held|confirmed|converted|expired|cancelled|no_show|review_required)`, `created_at`.
* **`waitlist_entries`**: `id`, `organization_id`, `property_id`, `lead_id`, `room_type`, `desired_move_in (date)`, `status`.
* **`admission_checklists`**: `id`, `organization_id`, `property_id`, `stay_id`, `items_json (jsonb)`, `completed_by`, `completed_at`.
* **`booking_payments`**: `id`, `organization_id`, `property_id`, `reservation_id`, `amount_paise (bigint)`, `method`, `provider_ref`, `status`, `created_at`.

### Domain 5: Residents & Stays
* **`residents`**: `id`, `organization_id`, `user_id (nullable -> profiles)`, `full_name`, `phone_e164`, `email`, `emergency_contact_name`, `emergency_contact_phone`, `guardian_name`, `guardian_phone`, `occupation_or_college`, `permanent_address`, `created_at`.
* **`resident_documents`**: `id`, `organization_id`, `resident_id`, `doc_type`, `storage_bucket`, `storage_path`, `mime_type`, `size_bytes (bigint)`, `verification_status (pending|verified|rejected)`, `verified_by`, `expires_at (date)`, `created_at`.
* **`stays`**: `id`, `organization_id`, `property_id`, `resident_id`, `reservation_id`, `status (pending|confirmed|active|notice_given|checkout_pending|completed|cancelled)`, `check_in_date (date)`, `expected_move_out_date (date)`, `actual_move_out_date (date)`, `agreed_rent_paise (bigint)`, `agreed_deposit_paise (bigint)`, `billing_cycle`, `move_out_reason`, `created_at`.
* **`stay_bed_assignments`**: `id`, `organization_id`, `property_id`, `stay_id`, `bed_id`, `start_at (timestamptz NOT NULL)`, `end_at (timestamptz)`, `assignment_reason (admission|transfer|relocation)`, `created_by`.
  * **Critical Constraint:** PostgreSQL `EXCLUDE USING gist (bed_id WITH =, tstzrange(start_at, COALESCE(end_at, 'infinity'::timestamptz), '[)') WITH &&)` to guarantee **zero overlapping bed assignments** at the database level (`btree_gist` extension).
* **`stay_rent_revisions`**: `id`, `organization_id`, `stay_id`, `previous_rent_paise`, `new_rent_paise`, `effective_date (date)`, `reason`, `approved_by`, `created_at`.

### Domain 6: Billing & Immutable Ledger
* **`invoices`**: `id`, `organization_id`, `property_id`, `stay_id`, `resident_id`, `invoice_number (text)`, `period_start (date)`, `period_end (date)`, `due_date (date)`, `subtotal_paise (bigint)`, `tax_paise (bigint)`, `discount_paise (bigint)`, `total_paise (bigint)`, `paid_paise (bigint DEFAULT 0)`, `status (draft|issued|partially_paid|paid|overdue|void)`, `issued_at (timestamptz)`, `UNIQUE(organization_id, invoice_number)`.
* **`invoice_items`**: `id`, `organization_id`, `invoice_id`, `item_type (rent|food|electricity|laundry|parking|maintenance|late_fee|one_time|discount|tax|adjustment)`, `description`, `quantity (numeric)`, `unit_price_paise (bigint)`, `amount_paise (bigint)`.
* **`payments`**: `id`, `organization_id`, `property_id`, `resident_id`, `stay_id`, `amount_paise (bigint)`, `unapplied_paise (bigint)`, `method (razorpay|upi|bank_transfer|cash|other)`, `provider_payment_id (text)`, `reference_number`, `received_at (timestamptz)`, `status (pending|captured|failed|reversed|refunded)`, `recorded_by`.
* **`payment_allocations`**: `id`, `organization_id`, `payment_id`, `invoice_id`, `allocated_paise (bigint)`, `created_at`.
* **`refunds` / `credit_notes` / `waivers`**: Explicit immutable records linked to `payment_id` or `invoice_id` with `reason` and `approved_by`.
* **`ledger_entries`**: `id`, `organization_id`, `property_id`, `resident_id`, `stay_id`, `entry_type (charge|payment|allocation|refund|waiver|credit_note|reversal|deposit_held|deposit_deduction|deposit_refund)`, `direction (debit|credit)`, `amount_paise (bigint)`, `reference_table`, `reference_id`, `created_at`.
* **`payment_webhook_events`**: `id`, `provider (razorpay)`, `provider_event_id (text UNIQUE)`, `event_type`, `payload (jsonb)`, `processed_at (timestamptz)`, `status (received|processed|ignored|failed)`.

### Domain 7: Deposits & Checkout
* **`deposit_transactions`**: `id`, `organization_id`, `property_id`, `stay_id`, `resident_id`, `txn_type (received|deduction|refund|forfeit)`, `amount_paise (bigint)`, `category`, `reason`, `evidence_path`, `approved_by`, `created_at`.
* **`checkout_requests`**: `id`, `organization_id`, `property_id`, `stay_id`, `resident_id`, `requested_move_out_date (date)`, `confirmed_move_out_date (date)`, `status`, `inspection_notes`, `final_meter_reading (numeric)`, `settlement_approved_by`, `settled_at`.

### Domain 8: Expenses & Utilities
* **`expense_categories` / `vendors` / `expenses`**: Property/org expense tracking with `amount_paise`, `receipt_path`, `is_recurring`, `approved_by`.
* **`utility_meters` / `meter_readings` / `utility_allocations`**: Meter ID, previous/current reading, photo proof path, allocation method (`sub_meter|per_person|fixed|manual`).
* **`service_catalog` / `resident_service_charges`**: Configurable food/mess, laundry, parking add-ons.

### Domain 9: Operations
* **`complaints`**: `id`, `organization_id`, `property_id`, `stay_id`, `resident_id`, `category`, `title`, `description`, `urgency`, `status`, `assigned_to_user_id`, `sla_due_at`, `resolved_at`, `closed_at`, `reopen_reason`.
* **`complaint_comments`**: `id`, `organization_id`, `complaint_id`, `author_user_id`, `is_internal (bool)`, `body`, `created_at`.
* **`maintenance_tasks` / `visitor_logs` / `gate_events` / `pass_requests` / `parcel_logs`**: Operational logs scoped by `organization_id` and `property_id`.

### Domain 10: Communication
* **`notification_templates` / `notification_preferences` / `notifications` / `message_delivery_logs` / `announcements`**: Multi-channel (`in_app`, `email`, `whatsapp`, `sms`, `push`), locale variants (`en`, `te`, `hi`), delivery state tracking.

### Domain 11: SaaS Billing & Governance
* **`plans` / `plan_features` / `subscriptions` / `subscription_invoices` / `subscription_payments` / `coupons` / `usage_counters`**: PGVERSE SaaS commercial tables.
* **`audit_logs`**: `id`, `organization_id (nullable for platform)`, `property_id`, `actor_user_id`, `action`, `target_table`, `target_id`, `before_summary (jsonb)`, `after_summary (jsonb)`, `request_context (jsonb)`, `created_at`.
* **`support_cases` / `data_export_jobs` / `retention_policies` / `platform_settings` / `feature_flags`**.
