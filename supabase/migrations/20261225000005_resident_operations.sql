-- PGVERSE Phase 4: Resident Operations (Complaints, Maintenance, Visitors, Gate, Parcels, Notices)

CREATE TABLE IF NOT EXISTS public.complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  stay_id uuid REFERENCES public.stays(id),
  resident_id uuid REFERENCES public.residents(id),
  category text NOT NULL CHECK (
    category IN ('plumbing', 'electrical', 'cleaning', 'internet', 'furniture', 'pest_control', 'food', 'security', 'billing', 'other')
  ),
  title text NOT NULL,
  description text NOT NULL,
  urgency text NOT NULL DEFAULT 'medium' CHECK (urgency IN ('low', 'medium', 'high', 'critical')),
  status text NOT NULL DEFAULT 'new' CHECK (
    status IN ('new', 'assigned', 'in_progress', 'waiting_for_resident_or_parts', 'resolved', 'closed')
  ),
  assigned_to_user_id uuid REFERENCES public.profiles(id),
  sla_due_at timestamptz,
  resolved_at timestamptz,
  closed_at timestamptz,
  reopen_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.complaint_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  complaint_id uuid NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  author_user_id uuid NOT NULL REFERENCES public.profiles(id),
  is_internal boolean NOT NULL DEFAULT false,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.visitor_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  resident_id uuid REFERENCES public.residents(id),
  visitor_name text NOT NULL,
  visitor_phone_e164 text NOT NULL,
  purpose text NOT NULL,
  entered_at timestamptz NOT NULL DEFAULT now(),
  exited_at timestamptz,
  logged_by uuid REFERENCES public.profiles(id)
);

CREATE TABLE IF NOT EXISTS public.parcel_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  resident_id uuid REFERENCES public.residents(id),
  courier_name text NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  picked_up_at timestamptz,
  received_by_staff_id uuid REFERENCES public.profiles(id),
  notes text
);

CREATE TABLE IF NOT EXISTS public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  property_id uuid REFERENCES public.properties(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL,
  published_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES public.profiles(id)
);

-- RLS
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitor_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parcel_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY complaints_select ON public.complaints FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.residents r WHERE r.id = resident_id AND r.user_id = auth.uid())
    OR public.has_property_access(organization_id, property_id)
  );
CREATE POLICY complaints_insert_resident_or_staff ON public.complaints FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.residents r WHERE r.id = resident_id AND r.user_id = auth.uid())
    OR public.has_property_access(organization_id, property_id)
  );
CREATE POLICY complaints_staff_update ON public.complaints FOR UPDATE TO authenticated
  USING (public.has_property_access(organization_id, property_id));

-- Residents NEVER see internal staff notes (is_internal = true)
CREATE POLICY complaint_comments_select ON public.complaint_comments FOR SELECT TO authenticated
  USING (
    public.is_org_member(organization_id)
    OR (
      is_internal = false
      AND EXISTS (
        SELECT 1 FROM public.complaints c
        JOIN public.residents r ON r.id = c.resident_id
        WHERE c.id = complaint_id AND r.user_id = auth.uid()
      )
    )
  );

CREATE POLICY visitor_logs_staff ON public.visitor_logs FOR ALL TO authenticated
  USING (public.has_property_access(organization_id, property_id))
  WITH CHECK (public.has_property_access(organization_id, property_id));

CREATE POLICY parcel_logs_select ON public.parcel_logs FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.residents r WHERE r.id = resident_id AND r.user_id = auth.uid())
    OR public.has_property_access(organization_id, property_id)
  );

CREATE POLICY announcements_select ON public.announcements FOR SELECT TO authenticated
  USING (
    public.is_org_member(organization_id)
    OR EXISTS (
      SELECT 1 FROM public.stays s JOIN public.residents r ON r.id = s.resident_id
      WHERE s.organization_id = announcements.organization_id
        AND (announcements.property_id IS NULL OR s.property_id = announcements.property_id)
        AND r.user_id = auth.uid()
    )
  );
