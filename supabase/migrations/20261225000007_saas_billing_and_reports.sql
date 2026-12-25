-- PGVERSE Phase 7: SaaS Plans, Subscriptions, Entitlements & Server-Side Reports

CREATE TABLE IF NOT EXISTS public.plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  price_monthly_paise bigint NOT NULL CHECK (price_monthly_paise >= 0),
  max_properties int NOT NULL DEFAULT 1,
  max_beds int NOT NULL DEFAULT 50,
  max_staff int NOT NULL DEFAULT 5,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES public.plans(id),
  status text NOT NULL DEFAULT 'trial' CHECK (
    status IN ('trial', 'active', 'past_due', 'grace_period', 'suspended', 'cancelled', 'expired')
  ),
  trial_ends_at timestamptz,
  current_period_start timestamptz NOT NULL DEFAULT now(),
  current_period_end timestamptz NOT NULL DEFAULT (now() + interval '30 days'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.support_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  assigned_admin_id uuid REFERENCES public.profiles(id),
  reason text NOT NULL,
  access_expires_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_cases ENABLE ROW LEVEL SECURITY;

CREATE POLICY plans_public_select ON public.plans FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY plans_admin_manage ON public.plans FOR ALL TO authenticated
  USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

CREATE POLICY subs_org_select ON public.subscriptions FOR SELECT TO authenticated
  USING (public.is_org_member(organization_id) OR public.is_platform_admin());
CREATE POLICY subs_admin_manage ON public.subscriptions FOR ALL TO authenticated
  USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

CREATE POLICY support_cases_admin ON public.support_cases FOR ALL TO authenticated
  USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

-- Server-side aggregated occupancy report RPC (avoids downloading all tenant rows to browser)
CREATE OR REPLACE FUNCTION public.get_property_occupancy_summary(p_property_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_org_id uuid;
  v_result jsonb;
BEGIN
  SELECT organization_id INTO v_org_id FROM public.properties WHERE id = p_property_id;
  IF NOT FOUND OR NOT public.has_property_access(v_org_id, p_property_id) THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  SELECT jsonb_build_object(
    'total_beds', count(*),
    'occupied', count(*) FILTER (WHERE status = 'occupied'),
    'vacant', count(*) FILTER (WHERE status = 'vacant'),
    'reserved', count(*) FILTER (WHERE status = 'reserved'),
    'maintenance', count(*) FILTER (WHERE status = 'maintenance'),
    'blocked', count(*) FILTER (WHERE status = 'blocked')
  ) INTO v_result
  FROM public.beds
  WHERE property_id = p_property_id AND archived_at IS NULL;

  RETURN v_result;
END;
$$;
