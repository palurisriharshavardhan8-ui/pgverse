-- PGVERSE Phase 2: Property Structure, Inventory Hierarchy, Billing Settings & Bed State Machine

-- ---------------------------------------------------------------------------
-- 1. Buildings & Floors
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.buildings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (property_id, name)
);

CREATE TABLE IF NOT EXISTS public.floors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  building_id uuid NOT NULL REFERENCES public.buildings(id) ON DELETE CASCADE,
  name_or_number text NOT NULL,
  description text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (building_id, name_or_number)
);

-- ---------------------------------------------------------------------------
-- 2. Rooms & Beds (Atomic Occupancy Unit)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  floor_id uuid NOT NULL REFERENCES public.floors(id) ON DELETE CASCADE,
  room_number text NOT NULL,
  room_type text NOT NULL DEFAULT 'standard',
  capacity int NOT NULL CHECK (capacity >= 1),
  sharing_type text NOT NULL CHECK (sharing_type IN ('single', 'double', 'triple', 'quad', 'dorm')),
  default_rent_paise bigint NOT NULL CHECK (default_rent_paise >= 0),
  default_deposit_paise bigint NOT NULL DEFAULT 0 CHECK (default_deposit_paise >= 0),
  amenities text[] NOT NULL DEFAULT '{}',
  operational_notes text,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (property_id, room_number)
);

CREATE TABLE IF NOT EXISTS public.beds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  room_id uuid NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  bed_label text NOT NULL,
  status text NOT NULL DEFAULT 'vacant' CHECK (
    status IN ('vacant', 'reserved', 'occupied', 'maintenance', 'blocked')
  ),
  status_reason text,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (room_id, bed_label)
);

CREATE INDEX IF NOT EXISTS idx_beds_property_status ON public.beds(property_id, status) WHERE archived_at IS NULL;

-- ---------------------------------------------------------------------------
-- 3. Property Media & Property-Level Billing Settings
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.property_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  caption text,
  is_cover boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.property_billing_settings (
  property_id uuid PRIMARY KEY REFERENCES public.properties(id) ON DELETE CASCADE,
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  billing_cycle text NOT NULL DEFAULT 'calendar_month' CHECK (
    billing_cycle IN ('calendar_month', 'monthly_anniversary', 'rolling_30', 'weekly', 'daily')
  ),
  billing_day int NOT NULL DEFAULT 1 CHECK (billing_day BETWEEN 1 AND 28),
  due_days int NOT NULL DEFAULT 5 CHECK (due_days BETWEEN 0 AND 30),
  proration_enabled boolean NOT NULL DEFAULT true,
  late_fee_type text NOT NULL DEFAULT 'none' CHECK (late_fee_type IN ('none', 'fixed', 'percent')),
  late_fee_value bigint NOT NULL DEFAULT 0 CHECK (late_fee_value >= 0),
  late_fee_grace_days int NOT NULL DEFAULT 3 CHECK (late_fee_grace_days >= 0),
  late_fee_cap_paise bigint CHECK (late_fee_cap_paise IS NULL OR late_fee_cap_paise >= 0),
  gst_enabled boolean NOT NULL DEFAULT false,
  gst_rate_bps int NOT NULL DEFAULT 0 CHECK (gst_rate_bps BETWEEN 0 AND 2800),
  invoice_prefix text NOT NULL DEFAULT 'INV',
  next_invoice_seq bigint NOT NULL DEFAULT 1 CHECK (next_invoice_seq >= 1),
  notice_period_days int NOT NULL DEFAULT 30 CHECK (notice_period_days >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 4. Enable RLS (Default Deny) & Policies
-- ---------------------------------------------------------------------------
ALTER TABLE public.buildings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.floors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.beds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_billing_settings ENABLE ROW LEVEL SECURITY;

-- Tenant staff/owners can view assigned property inventory
CREATE POLICY buildings_select ON public.buildings FOR SELECT TO authenticated
  USING (public.has_property_access(organization_id, property_id));
CREATE POLICY buildings_manage ON public.buildings FOR ALL TO authenticated
  USING (public.has_org_role(organization_id, ARRAY['owner', 'org_admin']))
  WITH CHECK (public.has_org_role(organization_id, ARRAY['owner', 'org_admin']));

CREATE POLICY floors_select ON public.floors FOR SELECT TO authenticated
  USING (public.has_property_access(organization_id, property_id));
CREATE POLICY floors_manage ON public.floors FOR ALL TO authenticated
  USING (public.has_org_role(organization_id, ARRAY['owner', 'org_admin']))
  WITH CHECK (public.has_org_role(organization_id, ARRAY['owner', 'org_admin']));

CREATE POLICY rooms_select ON public.rooms FOR SELECT TO authenticated
  USING (public.has_property_access(organization_id, property_id));
CREATE POLICY rooms_manage ON public.rooms FOR ALL TO authenticated
  USING (public.has_org_role(organization_id, ARRAY['owner', 'org_admin']))
  WITH CHECK (public.has_org_role(organization_id, ARRAY['owner', 'org_admin']));

CREATE POLICY beds_select ON public.beds FOR SELECT TO authenticated
  USING (public.has_property_access(organization_id, property_id));
CREATE POLICY beds_manage ON public.beds FOR ALL TO authenticated
  USING (public.has_org_role(organization_id, ARRAY['owner', 'org_admin']))
  WITH CHECK (public.has_org_role(organization_id, ARRAY['owner', 'org_admin']));

CREATE POLICY prop_media_public_select ON public.property_media FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_id AND p.listing_status = 'published' AND p.archived_at IS NULL
    )
  );
CREATE POLICY prop_media_tenant_select ON public.property_media FOR SELECT TO authenticated
  USING (public.has_property_access(organization_id, property_id));
CREATE POLICY prop_media_manage ON public.property_media FOR ALL TO authenticated
  USING (public.has_org_role(organization_id, ARRAY['owner', 'org_admin']))
  WITH CHECK (public.has_org_role(organization_id, ARRAY['owner', 'org_admin']));

CREATE POLICY prop_billing_select ON public.property_billing_settings FOR SELECT TO authenticated
  USING (public.has_property_access(organization_id, property_id));
CREATE POLICY prop_billing_manage ON public.property_billing_settings FOR ALL TO authenticated
  USING (public.has_org_role(organization_id, ARRAY['owner', 'org_admin']))
  WITH CHECK (public.has_org_role(organization_id, ARRAY['owner', 'org_admin']));

-- ---------------------------------------------------------------------------
-- 5. Transactional Bed Status Transition RPC
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.transition_bed_status(
  p_bed_id uuid,
  p_new_status text,
  p_reason text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_bed public.beds%ROWTYPE;
  v_allowed boolean := false;
BEGIN
  SELECT * INTO v_bed FROM public.beds WHERE id = p_bed_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Bed not found';
  END IF;

  IF NOT (
    public.has_org_role(v_bed.organization_id, ARRAY['owner', 'org_admin'])
    OR EXISTS (
      SELECT 1 FROM public.property_staff_assignments
      WHERE property_id = v_bed.property_id
        AND user_id = auth.uid()
        AND is_active = true
        AND role IN ('property_manager', 'warden')
    )
  ) THEN
    RAISE EXCEPTION 'Insufficient permissions to transition bed status';
  END IF;

  IF v_bed.status = p_new_status THEN
    RETURN;
  END IF;

  -- Direct manual transitions allowed for operational states (occupied is controlled by admission/checkout RPCs)
  v_allowed := CASE
    WHEN v_bed.status = 'vacant' AND p_new_status IN ('maintenance', 'blocked') THEN true
    WHEN v_bed.status = 'maintenance' AND p_new_status IN ('vacant', 'blocked') THEN true
    WHEN v_bed.status = 'blocked' AND p_new_status IN ('vacant', 'maintenance') THEN true
    ELSE false
  END;

  IF NOT v_allowed THEN
    RAISE EXCEPTION 'Invalid manual bed status transition from % to %', v_bed.status, p_new_status;
  END IF;

  UPDATE public.beds
  SET status = p_new_status,
      status_reason = p_reason,
      updated_at = now()
  WHERE id = p_bed_id;

  INSERT INTO public.audit_logs (
    organization_id, property_id, actor_user_id, action, target_table, target_id,
    before_summary, after_summary
  )
  VALUES (
    v_bed.organization_id, v_bed.property_id, auth.uid(), 'bed.status_changed', 'beds', p_bed_id,
    jsonb_build_object('status', v_bed.status),
    jsonb_build_object('status', p_new_status, 'reason', p_reason)
  );
END;
$$;
