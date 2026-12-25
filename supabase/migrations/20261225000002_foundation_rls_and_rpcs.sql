-- PGVERSE Phase 1: Default-Deny RLS Policies, Helper Functions & Onboarding RPC

-- ---------------------------------------------------------------------------
-- 1. Security Helper Functions (SECURITY DEFINER, safe search_path)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_platform_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.platform_admins
    WHERE user_id = auth.uid() AND is_active = true
  );
$$;

CREATE OR REPLACE FUNCTION public.is_org_member(p_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.organization_members
    WHERE organization_id = p_org_id
      AND user_id = auth.uid()
      AND status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.has_org_role(p_org_id uuid, p_roles text[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.organization_members
    WHERE organization_id = p_org_id
      AND user_id = auth.uid()
      AND status = 'active'
      AND role = ANY(p_roles)
  );
$$;

CREATE OR REPLACE FUNCTION public.has_property_access(p_org_id uuid, p_property_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.has_org_role(p_org_id, ARRAY['owner', 'org_admin'])
    OR EXISTS (
      SELECT 1 FROM public.property_staff_assignments
      WHERE organization_id = p_org_id
        AND property_id = p_property_id
        AND user_id = auth.uid()
        AND is_active = true
    );
$$;

-- ---------------------------------------------------------------------------
-- 2. Enable RLS on All Foundation Tables (Default Deny)
-- ---------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_staff_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_role_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: users read/update only their own profile; org admins can view members' profiles
CREATE POLICY profiles_select_own ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_platform_admin());

CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Organizations: active members can view; owners/org_admins can update
CREATE POLICY orgs_select_member ON public.organizations
  FOR SELECT TO authenticated
  USING (public.is_org_member(id) OR public.is_platform_admin());

CREATE POLICY orgs_update_owner ON public.organizations
  FOR UPDATE TO authenticated
  USING (public.has_org_role(id, ARRAY['owner', 'org_admin']))
  WITH CHECK (public.has_org_role(id, ARRAY['owner', 'org_admin']));

-- Organization members: members view own org; owners/org_admins manage
CREATE POLICY org_members_select ON public.organization_members
  FOR SELECT TO authenticated
  USING (public.is_org_member(organization_id) OR public.is_platform_admin());

CREATE POLICY org_members_manage ON public.organization_members
  FOR ALL TO authenticated
  USING (public.has_org_role(organization_id, ARRAY['owner', 'org_admin']))
  WITH CHECK (public.has_org_role(organization_id, ARRAY['owner', 'org_admin']));

-- Properties: published properties are publicly readable; staff see assigned; owners/admins manage
CREATE POLICY properties_public_select ON public.properties
  FOR SELECT TO anon, authenticated
  USING (listing_status = 'published' AND archived_at IS NULL);

CREATE POLICY properties_tenant_select ON public.properties
  FOR SELECT TO authenticated
  USING (public.has_property_access(organization_id, id) OR public.is_platform_admin());

CREATE POLICY properties_owner_manage ON public.properties
  FOR ALL TO authenticated
  USING (public.has_org_role(organization_id, ARRAY['owner', 'org_admin']))
  WITH CHECK (public.has_org_role(organization_id, ARRAY['owner', 'org_admin']));

-- Property staff assignments
CREATE POLICY prop_staff_select ON public.property_staff_assignments
  FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR public.has_org_role(organization_id, ARRAY['owner', 'org_admin'])
  );

CREATE POLICY prop_staff_manage ON public.property_staff_assignments
  FOR ALL TO authenticated
  USING (public.has_org_role(organization_id, ARRAY['owner', 'org_admin']))
  WITH CHECK (public.has_org_role(organization_id, ARRAY['owner', 'org_admin']));

-- Platform admins: only self-check or platform admin
CREATE POLICY platform_admins_select ON public.platform_admins
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_platform_admin());

-- Audit logs: read-only for org owner/org_admin/accountant or platform_admin; never client-writable directly
CREATE POLICY audit_logs_select ON public.audit_logs
  FOR SELECT TO authenticated
  USING (
    public.is_platform_admin()
    OR (organization_id IS NOT NULL AND public.has_org_role(organization_id, ARRAY['owner', 'org_admin', 'accountant']))
  );

-- ---------------------------------------------------------------------------
-- 3. Transactional Onboarding RPC
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_organization_onboarding(
  p_legal_name text,
  p_display_name text,
  p_slug text,
  p_contact_phone_e164 text DEFAULT NULL,
  p_contact_email text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_org_id uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  INSERT INTO public.organizations (
    legal_name,
    display_name,
    slug,
    owner_user_id,
    contact_phone_e164,
    contact_email
  )
  VALUES (
    trim(p_legal_name),
    trim(p_display_name),
    lower(trim(p_slug)),
    v_user_id,
    p_contact_phone_e164,
    p_contact_email
  )
  RETURNING id INTO v_org_id;

  INSERT INTO public.organization_members (organization_id, user_id, role, status)
  VALUES (v_org_id, v_user_id, 'owner', 'active');

  INSERT INTO public.audit_logs (
    organization_id,
    actor_user_id,
    action,
    target_table,
    target_id,
    after_summary
  )
  VALUES (
    v_org_id,
    v_user_id,
    'organization.created',
    'organizations',
    v_org_id,
    jsonb_build_object('display_name', trim(p_display_name), 'slug', lower(trim(p_slug)))
  );

  RETURN v_org_id;
END;
$$;
