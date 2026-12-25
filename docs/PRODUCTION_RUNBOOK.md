# PGVERSE — Production Hardening & Release Runbook (`PRODUCTION_RUNBOOK.md`)

**Version:** 1.0  
**Date:** 2026-12-25

---

## 1. Pre-Launch Release Checklist (Phase 8)

- [ ] All SQL migrations (`20261225000001` through `20261225000007`) applied to staging and production Supabase projects.
- [ ] PostgreSQL RLS negative tests executed against live Supabase Postgres (cross-tenant, cross-property, resident isolation).
- [ ] Concurrent bed exclusivity test verified against live `stay_bed_assignments` `EXCLUDE USING gist` constraint.
- [ ] Private Storage bucket `resident-documents` configured with `public = false` and signed URL Edge Function.
- [ ] Live Razorpay webhook secrets configured in Supabase Edge Function Secrets; sandbox duplicate/delayed webhook tests passed.
- [ ] Automated daily backups enabled and **restoration drill tested**.
- [ ] Indian legal, privacy, GST/tax, and payment-flow counsel review completed.

---

## 2. Rollback & Incident Response
1. **Frontend Rollback:** Revert to previous immutable Vite build artifact on hosting platform.
2. **Database Migration Rollback:** Never drop financial/audit tables in production; apply forward-fix migrations or restore from point-in-time recovery (PITR) snapshot.
3. **Webhook Outage:** Failed webhook events remain in `payment_webhook_events` (`status = 'failed'`) for idempotent replay.
