-- PGVERSE Synthetic Seed Data (Development Only)
-- Never use real resident personal data or production credentials in seed files.

INSERT INTO public.permissions (code, module, description) VALUES
  ('org.manage', 'organizations', 'Manage organization settings and billing'),
  ('staff.manage', 'organizations', 'Invite staff and assign property roles'),
  ('property.manage', 'properties', 'Create and update properties and listings'),
  ('inventory.manage', 'inventory', 'Manage buildings, floors, rooms, and beds'),
  ('lead.manage', 'leads', 'View and update leads and property visits'),
  ('admission.manage', 'admissions', 'Create reservations and admit residents'),
  ('finance.view', 'billing', 'View invoices, payments, and financial reports'),
  ('finance.collect', 'billing', 'Record payments and issue receipts'),
  ('finance.refund', 'billing', 'Approve refunds, waivers, and deposit deductions'),
  ('ops.manage', 'operations', 'Manage complaints, maintenance, and gate logs')
ON CONFLICT (code) DO NOTHING;
