-- PGVERSE Phase 3: Leads, Visits, Reservations, Residents, Stays & Non-Overlapping Bed Assignments

-- ---------------------------------------------------------------------------
-- 1. Leads, Visits & Saved Properties
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  phone_e164 text NOT NULL,
  email text,
  move_in_date date,
  budget_paise bigint CHECK (budget_paise IS NULL OR budget_paise >= 0),
  occupancy_pref text,
  source text NOT NULL DEFAULT 'public_discovery',
  status text NOT NULL DEFAULT 'new' CHECK (
    status IN ('new', 'contacted', 'visit_scheduled', 'visit_completed', 'negotiation', 'booked', 'lost', 'not_interested')
  ),
  lost_reason text,
  assigned_to_user_id uuid REFERENCES public.profiles(id),
  next_followup_at timestamptz,
  consent_captured boolean NOT NULL DEFAULT false,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_leads_prop_status ON public.leads(property_id, status);

CREATE TABLE IF NOT EXISTS public.lead_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  lead_id uuid NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  actor_user_id uuid REFERENCES public.profiles(id),
  activity_type text NOT NULL CHECK (activity_type IN ('call', 'note', 'status_change', 'whatsapp', 'visit')),
  notes text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.property_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  lead_id uuid NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  scheduled_start timestamptz NOT NULL,
  scheduled_end timestamptz NOT NULL,
  assigned_staff_id uuid REFERENCES public.profiles(id),
  status text NOT NULL DEFAULT 'scheduled' CHECK (
    status IN ('scheduled', 'completed', 'rescheduled', 'cancelled', 'no_show')
  ),
  outcome_notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.saved_properties (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, property_id)
);

-- ---------------------------------------------------------------------------
-- 2. Reservations, Waitlist & Booking Payments
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  lead_id uuid REFERENCES public.leads(id),
  bed_id uuid NOT NULL REFERENCES public.beds(id),
  prospective_name text NOT NULL,
  prospective_phone_e164 text NOT NULL,
  expected_move_in date NOT NULL,
  quoted_rent_paise bigint NOT NULL CHECK (quoted_rent_paise >= 0),
  quoted_deposit_paise bigint NOT NULL DEFAULT 0 CHECK (quoted_deposit_paise >= 0),
  advance_amount_paise bigint NOT NULL DEFAULT 0 CHECK (advance_amount_paise >= 0),
  hold_expires_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'held' CHECK (
    status IN ('pending_payment', 'held', 'confirmed', 'converted', 'expired', 'cancelled', 'no_show', 'review_required')
  ),
  created_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.waitlist_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  lead_id uuid REFERENCES public.leads(id),
  room_type text,
  desired_move_in date,
  status text NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'notified', 'converted', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.booking_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  reservation_id uuid NOT NULL REFERENCES public.reservations(id) ON DELETE CASCADE,
  amount_paise bigint NOT NULL CHECK (amount_paise > 0),
  method text NOT NULL,
  provider_ref text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'captured', 'failed', 'refunded')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 3. Residents, Documents, Stays & Non-Overlapping Bed Assignments
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.residents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id uuid REFERENCES public.profiles(id),
  full_name text NOT NULL,
  phone_e164 text NOT NULL,
  email text,
  emergency_contact_name text,
  emergency_contact_phone_e164 text,
  guardian_name text,
  guardian_phone_e164 text,
  occupation_or_college text,
  permanent_address text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_residents_user ON public.residents(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_residents_org ON public.residents(organization_id);

CREATE TABLE IF NOT EXISTS public.resident_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  resident_id uuid NOT NULL REFERENCES public.residents(id) ON DELETE CASCADE,
  doc_type text NOT NULL,
  storage_bucket text NOT NULL DEFAULT 'resident-documents',
  storage_path text NOT NULL,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL CHECK (size_bytes > 0),
  verification_status text NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  verified_by uuid REFERENCES public.profiles(id),
  expires_at date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.resident_consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  resident_id uuid NOT NULL REFERENCES public.residents(id) ON DELETE CASCADE,
  consent_type text NOT NULL,
  purpose text NOT NULL,
  granted boolean NOT NULL,
  granted_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.stays (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  resident_id uuid NOT NULL REFERENCES public.residents(id),
  reservation_id uuid REFERENCES public.reservations(id),
  status text NOT NULL DEFAULT 'active' CHECK (
    status IN ('pending', 'confirmed', 'active', 'notice_given', 'checkout_pending', 'completed', 'cancelled')
  ),
  check_in_date date NOT NULL,
  expected_move_out_date date,
  actual_move_out_date date,
  agreed_rent_paise bigint NOT NULL CHECK (agreed_rent_paise >= 0),
  agreed_deposit_paise bigint NOT NULL DEFAULT 0 CHECK (agreed_deposit_paise >= 0),
  billing_cycle text NOT NULL DEFAULT 'calendar_month',
  move_out_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_stays_prop_status ON public.stays(property_id, status);
CREATE INDEX IF NOT EXISTS idx_stays_resident ON public.stays(resident_id);

CREATE TABLE IF NOT EXISTS public.stay_bed_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  stay_id uuid NOT NULL REFERENCES public.stays(id) ON DELETE CASCADE,
  bed_id uuid NOT NULL REFERENCES public.beds(id),
  start_at timestamptz NOT NULL DEFAULT now(),
  end_at timestamptz,
  assignment_reason text NOT NULL DEFAULT 'admission' CHECK (assignment_reason IN ('admission', 'transfer', 'relocation')),
  created_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT no_overlapping_bed_assignments EXCLUDE USING gist (
    bed_id WITH =,
    tstzrange(start_at, COALESCE(end_at, 'infinity'::timestamptz), '[)') WITH &&
  )
);

CREATE TABLE IF NOT EXISTS public.stay_rent_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  stay_id uuid NOT NULL REFERENCES public.stays(id) ON DELETE CASCADE,
  previous_rent_paise bigint NOT NULL,
  new_rent_paise bigint NOT NULL CHECK (new_rent_paise >= 0),
  effective_date date NOT NULL,
  reason text,
  approved_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.admission_checklists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  stay_id uuid NOT NULL REFERENCES public.stays(id) ON DELETE CASCADE,
  items_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  completed_by uuid REFERENCES public.profiles(id),
  completed_at timestamptz
);

-- ---------------------------------------------------------------------------
-- 4. RLS Policies (Default Deny)
-- ---------------------------------------------------------------------------
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.waitlist_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.residents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resident_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resident_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stay_bed_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stay_rent_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admission_checklists ENABLE ROW LEVEL SECURITY;

CREATE POLICY leads_staff_all ON public.leads FOR ALL TO authenticated
  USING (public.has_property_access(organization_id, property_id))
  WITH CHECK (public.has_property_access(organization_id, property_id));

CREATE POLICY lead_activities_staff_all ON public.lead_activities FOR ALL TO authenticated
  USING (public.is_org_member(organization_id))
  WITH CHECK (public.is_org_member(organization_id));

CREATE POLICY property_visits_staff_all ON public.property_visits FOR ALL TO authenticated
  USING (public.has_property_access(organization_id, property_id))
  WITH CHECK (public.has_property_access(organization_id, property_id));

CREATE POLICY saved_properties_own ON public.saved_properties FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY reservations_staff_all ON public.reservations FOR ALL TO authenticated
  USING (public.has_property_access(organization_id, property_id))
  WITH CHECK (public.has_property_access(organization_id, property_id));

CREATE POLICY waitlist_staff_all ON public.waitlist_entries FOR ALL TO authenticated
  USING (public.has_property_access(organization_id, property_id))
  WITH CHECK (public.has_property_access(organization_id, property_id));

CREATE POLICY booking_payments_staff_all ON public.booking_payments FOR ALL TO authenticated
  USING (public.has_property_access(organization_id, property_id))
  WITH CHECK (public.has_property_access(organization_id, property_id));

CREATE POLICY residents_select ON public.residents FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_org_member(organization_id));
CREATE POLICY residents_staff_mutate ON public.residents FOR ALL TO authenticated
  USING (public.is_org_member(organization_id))
  WITH CHECK (public.is_org_member(organization_id));

CREATE POLICY resident_docs_select ON public.resident_documents FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.residents r WHERE r.id = resident_id AND r.user_id = auth.uid())
    OR public.is_org_member(organization_id)
  );
CREATE POLICY resident_docs_mutate ON public.resident_documents FOR ALL TO authenticated
  USING (public.is_org_member(organization_id))
  WITH CHECK (public.is_org_member(organization_id));

CREATE POLICY resident_consents_select ON public.resident_consents FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.residents r WHERE r.id = resident_id AND r.user_id = auth.uid())
    OR public.is_org_member(organization_id)
  );

CREATE POLICY stays_select ON public.stays FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.residents r WHERE r.id = resident_id AND r.user_id = auth.uid())
    OR public.has_property_access(organization_id, property_id)
  );
CREATE POLICY stays_staff_mutate ON public.stays FOR ALL TO authenticated
  USING (public.has_property_access(organization_id, property_id))
  WITH CHECK (public.has_property_access(organization_id, property_id));

CREATE POLICY stay_bed_assign_select ON public.stay_bed_assignments FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.stays s JOIN public.residents r ON r.id = s.resident_id
      WHERE s.id = stay_id AND r.user_id = auth.uid()
    )
    OR public.has_property_access(organization_id, property_id)
  );

CREATE POLICY stay_rent_rev_select ON public.stay_rent_revisions FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.stays s JOIN public.residents r ON r.id = s.resident_id
      WHERE s.id = stay_id AND r.user_id = auth.uid()
    )
    OR public.is_org_member(organization_id)
  );

CREATE POLICY admission_checklists_staff ON public.admission_checklists FOR ALL TO authenticated
  USING (public.has_property_access(organization_id, property_id))
  WITH CHECK (public.has_property_access(organization_id, property_id));

-- ---------------------------------------------------------------------------
-- 5. Atomic RPCs: Public Enquiry, Reservation Hold & Resident Admission
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.submit_public_enquiry(
  p_property_id uuid,
  p_full_name text,
  p_phone_e164 text,
  p_email text DEFAULT NULL,
  p_move_in_date date DEFAULT NULL,
  p_budget_paise bigint DEFAULT NULL,
  p_consent boolean DEFAULT false
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_org_id uuid;
  v_lead_id uuid;
BEGIN
  IF NOT p_consent THEN
    RAISE EXCEPTION 'Consent is required to submit an enquiry';
  END IF;

  SELECT organization_id INTO v_org_id
  FROM public.properties
  WHERE id = p_property_id AND listing_status = 'published' AND archived_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Published property not found';
  END IF;

  INSERT INTO public.leads (
    organization_id, property_id, full_name, phone_e164, email,
    move_in_date, budget_paise, consent_captured
  )
  VALUES (
    v_org_id, p_property_id, trim(p_full_name), trim(p_phone_e164), p_email,
    p_move_in_date, p_budget_paise, true
  )
  RETURNING id INTO v_lead_id;

  RETURN v_lead_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_bed_reservation(
  p_bed_id uuid,
  p_prospective_name text,
  p_prospective_phone_e164 text,
  p_expected_move_in date,
  p_hold_minutes int DEFAULT 1440,
  p_quoted_rent_paise bigint DEFAULT 0,
  p_quoted_deposit_paise bigint DEFAULT 0,
  p_lead_id uuid DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_bed public.beds%ROWTYPE;
  v_res_id uuid;
BEGIN
  SELECT * INTO v_bed FROM public.beds WHERE id = p_bed_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Bed not found';
  END IF;

  IF NOT public.has_property_access(v_bed.organization_id, v_bed.property_id) THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  IF v_bed.status <> 'vacant' THEN
    RAISE EXCEPTION 'Bed is not vacant (current status: %)', v_bed.status;
  END IF;

  INSERT INTO public.reservations (
    organization_id, property_id, lead_id, bed_id,
    prospective_name, prospective_phone_e164, expected_move_in,
    quoted_rent_paise, quoted_deposit_paise, hold_expires_at,
    status, created_by
  )
  VALUES (
    v_bed.organization_id, v_bed.property_id, p_lead_id, p_bed_id,
    trim(p_prospective_name), trim(p_prospective_phone_e164), p_expected_move_in,
    p_quoted_rent_paise, p_quoted_deposit_paise, now() + make_interval(mins => p_hold_minutes),
    'held', auth.uid()
  )
  RETURNING id INTO v_res_id;

  UPDATE public.beds SET status = 'reserved', updated_at = now() WHERE id = p_bed_id;

  RETURN v_res_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.admit_resident_to_bed(
  p_bed_id uuid,
  p_full_name text,
  p_phone_e164 text,
  p_check_in_date date,
  p_agreed_rent_paise bigint,
  p_agreed_deposit_paise bigint DEFAULT 0,
  p_reservation_id uuid DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_bed public.beds%ROWTYPE;
  v_resident_id uuid;
  v_stay_id uuid;
BEGIN
  SELECT * INTO v_bed FROM public.beds WHERE id = p_bed_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Bed not found';
  END IF;

  IF NOT public.has_property_access(v_bed.organization_id, v_bed.property_id) THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  IF v_bed.status NOT IN ('vacant', 'reserved') THEN
    RAISE EXCEPTION 'Bed is not available for admission (status: %)', v_bed.status;
  END IF;

  INSERT INTO public.residents (organization_id, full_name, phone_e164)
  VALUES (v_bed.organization_id, trim(p_full_name), trim(p_phone_e164))
  RETURNING id INTO v_resident_id;

  INSERT INTO public.stays (
    organization_id, property_id, resident_id, reservation_id,
    status, check_in_date, agreed_rent_paise, agreed_deposit_paise
  )
  VALUES (
    v_bed.organization_id, v_bed.property_id, v_resident_id, p_reservation_id,
    'active', p_check_in_date, p_agreed_rent_paise, p_agreed_deposit_paise
  )
  RETURNING id INTO v_stay_id;

  INSERT INTO public.stay_bed_assignments (
    organization_id, property_id, stay_id, bed_id, start_at, assignment_reason, created_by
  )
  VALUES (
    v_bed.organization_id, v_bed.property_id, v_stay_id, p_bed_id, now(), 'admission', auth.uid()
  );

  UPDATE public.beds SET status = 'occupied', updated_at = now() WHERE id = p_bed_id;

  IF p_reservation_id IS NOT NULL THEN
    UPDATE public.reservations SET status = 'converted', updated_at = now() WHERE id = p_reservation_id;
  END IF;

  RETURN v_stay_id;
END;
$$;
