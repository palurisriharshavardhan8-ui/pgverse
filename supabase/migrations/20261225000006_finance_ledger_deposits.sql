-- PGVERSE Phase 5: Finance Core (Invoices, Immutable Ledger, Payments, Deposits & Checkout)

-- ---------------------------------------------------------------------------
-- 1. Invoices & Line Items
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  stay_id uuid NOT NULL REFERENCES public.stays(id),
  resident_id uuid NOT NULL REFERENCES public.residents(id),
  invoice_number text NOT NULL,
  period_start date NOT NULL,
  period_end date NOT NULL,
  due_date date NOT NULL,
  subtotal_paise bigint NOT NULL CHECK (subtotal_paise >= 0),
  tax_paise bigint NOT NULL DEFAULT 0 CHECK (tax_paise >= 0),
  discount_paise bigint NOT NULL DEFAULT 0 CHECK (discount_paise >= 0),
  total_paise bigint NOT NULL CHECK (total_paise >= 0),
  paid_paise bigint NOT NULL DEFAULT 0 CHECK (paid_paise >= 0),
  status text NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft', 'issued', 'partially_paid', 'paid', 'overdue', 'void')
  ),
  issued_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, invoice_number)
);

CREATE TABLE IF NOT EXISTS public.invoice_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  invoice_id uuid NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  item_type text NOT NULL CHECK (
    item_type IN ('rent', 'food', 'electricity', 'laundry', 'parking', 'maintenance', 'late_fee', 'one_time', 'discount', 'tax', 'adjustment')
  ),
  description text NOT NULL,
  quantity numeric(10, 2) NOT NULL DEFAULT 1,
  unit_price_paise bigint NOT NULL,
  amount_paise bigint NOT NULL
);

-- ---------------------------------------------------------------------------
-- 2. Payments, Allocations, Webhooks & Immutable Ledger
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  resident_id uuid NOT NULL REFERENCES public.residents(id),
  stay_id uuid NOT NULL REFERENCES public.stays(id),
  amount_paise bigint NOT NULL CHECK (amount_paise > 0),
  unapplied_paise bigint NOT NULL DEFAULT 0 CHECK (unapplied_paise >= 0),
  method text NOT NULL CHECK (method IN ('razorpay', 'upi', 'bank_transfer', 'cash', 'other')),
  provider_payment_id text,
  reference_number text,
  received_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'captured' CHECK (status IN ('pending', 'captured', 'failed', 'reversed', 'refunded')),
  recorded_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.payment_allocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  payment_id uuid NOT NULL REFERENCES public.payments(id),
  invoice_id uuid NOT NULL REFERENCES public.invoices(id),
  allocated_paise bigint NOT NULL CHECK (allocated_paise > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ledger_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  resident_id uuid NOT NULL REFERENCES public.residents(id),
  stay_id uuid NOT NULL REFERENCES public.stays(id),
  entry_type text NOT NULL CHECK (
    entry_type IN ('charge', 'payment', 'allocation', 'refund', 'waiver', 'credit_note', 'reversal', 'deposit_held', 'deposit_deduction', 'deposit_refund')
  ),
  direction text NOT NULL CHECK (direction IN ('debit', 'credit')),
  amount_paise bigint NOT NULL CHECK (amount_paise > 0),
  reference_table text NOT NULL,
  reference_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.prevent_ledger_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'ledger_entries is immutable; use reversal or credit_note entries';
END;
$$;

DROP TRIGGER IF EXISTS trg_ledger_immutable ON public.ledger_entries;
CREATE TRIGGER trg_ledger_immutable
  BEFORE UPDATE OR DELETE ON public.ledger_entries
  FOR EACH ROW EXECUTE FUNCTION public.prevent_ledger_mutation();

CREATE TABLE IF NOT EXISTS public.payment_webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL DEFAULT 'razorpay',
  provider_event_id text NOT NULL UNIQUE,
  event_type text NOT NULL,
  payload jsonb NOT NULL,
  status text NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'processed', 'ignored', 'failed')),
  processed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 3. Security Deposits (Liabilities) & Checkout Settlement
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.deposit_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  stay_id uuid NOT NULL REFERENCES public.stays(id),
  resident_id uuid NOT NULL REFERENCES public.residents(id),
  txn_type text NOT NULL CHECK (txn_type IN ('received', 'deduction', 'refund', 'forfeit')),
  amount_paise bigint NOT NULL CHECK (amount_paise > 0),
  category text,
  reason text,
  approved_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.checkout_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  stay_id uuid NOT NULL REFERENCES public.stays(id) UNIQUE,
  resident_id uuid NOT NULL REFERENCES public.residents(id),
  requested_move_out_date date NOT NULL,
  confirmed_move_out_date date,
  status text NOT NULL DEFAULT 'notice_submitted' CHECK (
    status IN ('notice_submitted', 'notice_accepted', 'move_out_confirmed', 'inspection_done', 'final_dues_calculated', 'settlement_approved', 'settled_and_released', 'cancelled')
  ),
  inspection_notes text,
  final_meter_reading numeric(12, 2),
  settlement_approved_by uuid REFERENCES public.profiles(id),
  settled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 4. RLS Policies
-- ---------------------------------------------------------------------------
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ledger_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deposit_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checkout_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY invoices_select ON public.invoices FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.residents r WHERE r.id = resident_id AND r.user_id = auth.uid())
    OR public.has_property_access(organization_id, property_id)
  );

CREATE POLICY invoice_items_select ON public.invoice_items FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.invoices i JOIN public.residents r ON r.id = i.resident_id
      WHERE i.id = invoice_id AND r.user_id = auth.uid()
    )
    OR public.is_org_member(organization_id)
  );

CREATE POLICY payments_select ON public.payments FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.residents r WHERE r.id = resident_id AND r.user_id = auth.uid())
    OR public.has_property_access(organization_id, property_id)
  );

CREATE POLICY ledger_select ON public.ledger_entries FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.residents r WHERE r.id = resident_id AND r.user_id = auth.uid())
    OR public.has_property_access(organization_id, property_id)
  );

CREATE POLICY deposit_txns_select ON public.deposit_transactions FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.residents r WHERE r.id = resident_id AND r.user_id = auth.uid())
    OR public.has_property_access(organization_id, property_id)
  );

CREATE POLICY checkout_select ON public.checkout_requests FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.residents r WHERE r.id = resident_id AND r.user_id = auth.uid())
    OR public.has_property_access(organization_id, property_id)
  );
