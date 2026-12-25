# PGVERSE — Database Entity Relationship Diagram (`DATABASE_ER_DIAGRAM.md`)

**Version:** 1.0  
**Date:** 2026-12-25

---

## Core Domain ER Diagram

```mermaid
erDiagram
    organizations ||--o{ organization_members : has
    profiles ||--o{ organization_members : belongs_to
    organizations ||--o{ properties : owns
    properties ||--o{ property_staff_assignments : staffs
    properties ||--o{ buildings : contains
    buildings ||--o{ floors : contains
    floors ||--o{ rooms : contains
    rooms ||--o{ beds : contains

    properties ||--o{ leads : receives
    leads ||--o{ property_visits : schedules
    leads ||--o{ reservations : converts_to
    beds ||--o{ reservations : holds

    organizations ||--o{ residents : manages
    profiles ||--o{ residents : linked_to
    residents ||--o{ resident_documents : uploads
    residents ||--o{ stays : has
    properties ||--o{ stays : hosts
    reservations ||--o| stays : converts_to

    stays ||--o{ stay_bed_assignments : occupies
    beds ||--o{ stay_bed_assignments : assigned_to
    stays ||--o{ stay_rent_revisions : revises

    stays ||--o{ invoices : billed_on
    invoices ||--o{ invoice_items : contains
    residents ||--o{ payments : makes
    payments ||--o{ payment_allocations : allocates
    invoices ||--o{ payment_allocations : settled_by
    stays ||--o{ ledger_entries : records

    stays ||--o{ deposit_transactions : tracks
    stays ||--o| checkout_requests : initiates

    properties ||--o{ expenses : incurs
    properties ||--o{ utility_meters : monitors
    utility_meters ||--o{ meter_readings : logs

    stays ||--o{ complaints : raises
    complaints ||--o{ complaint_comments : has
    properties ||--o{ visitor_logs : logs
    properties ||--o{ parcel_logs : logs

    organizations ||--o{ subscriptions : subscribes
    plans ||--o{ subscriptions : defines
    subscriptions ||--o{ subscription_invoices : bills
```

---

## Key Relationship Guarantees

1. **Non-Overlapping Bed Occupancy:** `stay_bed_assignments` enforces a PostgreSQL `EXCLUDE USING gist` constraint on `(bed_id, tstzrange(start_at, COALESCE(end_at, 'infinity')))` so two stays can never occupy the same bed simultaneously.
2. **Historical Pricing Isolation:** `stays.agreed_rent_paise` and `stay_rent_revisions` decouple active resident contracts from `rooms.default_rent_paise`.
3. **Separate Ledgers:** `payments` / `payment_allocations` / `deposit_transactions` (resident rent & deposits) are completely separate tables from `subscription_invoices` / `subscription_payments` (PGVERSE SaaS billing).
