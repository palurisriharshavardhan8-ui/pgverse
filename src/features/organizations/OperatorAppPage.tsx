import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import {
  ArrowUpRight,
  BedDouble,
  CheckCircle2,
  IndianRupee,
  Plus,
  UserPlus,
  Wrench,
  X,
} from 'lucide-react';
import { Card, StatusBadge } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/useAuth';
import { onboardingOrgSchema, type OnboardingOrgValues } from '@/features/organizations/schemas';
import { formatINRFromPaise } from '@/lib/currency';
import { normalizeIndianPhone } from '@/lib/india';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

const ONBOARDING_STEPS = [
  { label: 'Create organization & legal profile', done: true },
  { label: 'Add property, floors, rooms & beds', done: true },
  { label: 'Configure rent cycle, late fee & deposit rules', done: true },
  { label: 'Invite property manager, warden & accountant', done: false },
  { label: 'Connect Razorpay merchant & publish listing', done: false },
];

export function OperatorAppPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OnboardingOrgValues>({
    resolver: zodResolver(onboardingOrgSchema),
  });

  const onCreateOrg = async (values: OnboardingOrgValues) => {
    setStatusMessage(null);
    const normalizedPhone = values.contactPhone ? normalizeIndianPhone(values.contactPhone) : null;

    if (!isSupabaseConfigured || !user) {
      const demoId = `org_demo_${Date.now()}`;
      setStatusMessage(
        `Organization "${values.displayName}" created in Local Demo Mode (ID: ${demoId}).`,
      );
      return;
    }

    const { data, error } = await supabase.rpc('create_organization_onboarding', {
      p_legal_name: values.legalName,
      p_display_name: values.displayName,
      p_slug: values.slug,
      p_contact_phone_e164: normalizedPhone,
      p_contact_email: values.contactEmail || null,
    });

    if (error) {
      setStatusMessage(`Error: ${error.message}`);
      return;
    }
    setStatusMessage(`Organization created successfully (ID: ${data}).`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Operations Overview
            </h1>
            <StatusBadge
              label={user ? 'Live Session' : 'Demo Workspace'}
              tone={user ? 'success' : 'info'}
              dot
            />
          </div>
          <p className="mt-0.5 text-sm text-slate-500">
            Sri Sai Co-Living • Madhapur, Hyderabad • December 2026 Rent Cycle
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={() => setShowOnboardingModal(true)}>
            <Plus className="h-4 w-4" />
            New Organization
          </Button>
          <Link to="/app/inventory">
            <Button size="sm">
              <BedDouble className="h-4 w-4" />
              Open Bed Map
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link to="/app/inventory" className="block">
          <Card className="h-full transition-colors hover:border-indigo-300">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Live Occupancy</span>
              <BedDouble className="h-4 w-4 text-indigo-600" />
            </div>
            <p className="font-mono-num mt-2 text-2xl font-bold text-slate-900">84.0%</p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-[84%] rounded-full bg-indigo-600" />
            </div>
            <p className="mt-2 text-xs text-slate-500">42 occupied • 6 vacant • 2 reserved</p>
          </Card>
        </Link>

        <Link to="/app/finance" className="block">
          <Card className="h-full transition-colors hover:border-emerald-300">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Dec Rent Collected</span>
              <IndianRupee className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="font-mono-num mt-2 text-2xl font-bold text-slate-900">
              {formatINRFromPaise(38250000)}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-[90%] rounded-full bg-emerald-600" />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              90% of {formatINRFromPaise(42500000)} billed
            </p>
          </Card>
        </Link>

        <Link to="/app/leads" className="block">
          <Card className="h-full transition-colors hover:border-indigo-300">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Active Leads & Visits</span>
              <UserPlus className="h-4 w-4 text-indigo-600" />
            </div>
            <p className="font-mono-num mt-2 text-2xl font-bold text-slate-900">14</p>
            <p className="mt-2 text-xs text-emerald-700 font-medium">
              4 visits scheduled this week
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Avg response time: 18 mins</p>
          </Card>
        </Link>

        <Link to="/app/operations" className="block">
          <Card className="h-full transition-colors hover:border-amber-300">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Open Tickets</span>
              <Wrench className="h-4 w-4 text-amber-600" />
            </div>
            <p className="font-mono-num mt-2 text-2xl font-bold text-slate-900">3</p>
            <p className="mt-2 text-xs text-amber-700 font-medium">1 high-urgency SLA due today</p>
            <p className="mt-0.5 text-xs text-slate-500">2 plumbing / internet • 1 cleaning</p>
          </Card>
        </Link>
      </div>

      {/* Onboarding Checklist + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Recent Ledger & Stay Events
              </h2>
              <p className="text-xs text-slate-500">
                Immutable audit trail across admissions, UPI collections, and deposits
              </p>
            </div>
            <Link
              to="/app/finance"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              View Ledger <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 text-sm">
            {[
              {
                title: 'Rent Payment Captured (UPI)',
                sub: 'Room 101-A • Aarav Mehta • Ref #UPI482910',
                amount: formatINRFromPaise(950000),
                tone: 'success' as const,
                badge: 'Settled',
              },
              {
                title: 'Bed Reservation Hold Created',
                sub: 'Room 102-A • Karthik Reddy • Expires in 24h',
                amount: formatINRFromPaise(200000),
                tone: 'info' as const,
                badge: 'Held',
              },
              {
                title: 'Security Deposit Held (Liability)',
                sub: 'Room 201-A • Sneha Iyer • Separate from rent revenue',
                amount: formatINRFromPaise(1500000),
                tone: 'neutral' as const,
                badge: 'Liability',
              },
            ].map((row) => (
              <div key={row.title} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="font-medium text-slate-900">{row.title}</p>
                  <p className="text-xs text-slate-500">{row.sub}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono-num font-semibold text-slate-900">{row.amount}</p>
                  <StatusBadge label={row.badge} tone={row.tone} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900">Setup Checklist</h2>
            <span className="font-mono-num text-xs font-semibold text-indigo-600">3 / 5</span>
          </div>
          <div className="space-y-2.5">
            {ONBOARDING_STEPS.map((step) => (
              <div key={step.label} className="flex items-start gap-2.5 text-xs">
                <CheckCircle2
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    step.done ? 'text-emerald-600' : 'text-slate-300'
                  }`}
                />
                <span className={step.done ? 'text-slate-500 line-through' : 'text-slate-800 font-medium'}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Create Organization Modal */}
      {showOnboardingModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <Card className="w-full max-w-lg space-y-4 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {t('onboarding.title')}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowOnboardingModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {statusMessage && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800">
                {statusMessage}
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(onCreateOrg)(e)} className="space-y-3.5">
              <div>
                <label htmlFor="legalName" className="block text-xs font-medium text-slate-700">
                  {t('onboarding.legalName')}
                </label>
                <input
                  id="legalName"
                  {...register('legalName')}
                  placeholder="Sri Sai Residency Pvt Ltd"
                  className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
                {errors.legalName && (
                  <p className="mt-1 text-xs text-rose-600">{errors.legalName.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="displayName" className="block text-xs font-medium text-slate-700">
                  {t('onboarding.displayName')}
                </label>
                <input
                  id="displayName"
                  {...register('displayName')}
                  placeholder="Sri Sai Co-Living"
                  className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
                {errors.displayName && (
                  <p className="mt-1 text-xs text-rose-600">{errors.displayName.message}</p>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="slug" className="block text-xs font-medium text-slate-700">
                    {t('onboarding.slug')}
                  </label>
                  <input
                    id="slug"
                    {...register('slug')}
                    placeholder="sri-sai-coliving"
                    className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                  {errors.slug && (
                    <p className="mt-1 text-xs text-rose-600">{errors.slug.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contactPhone" className="block text-xs font-medium text-slate-700">
                    Contact Mobile (India)
                  </label>
                  <input
                    id="contactPhone"
                    {...register('contactPhone')}
                    placeholder="+91 98765 43210"
                    className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                  {errors.contactPhone && (
                    <p className="mt-1 text-xs text-rose-600">{errors.contactPhone.message}</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowOnboardingModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating...' : t('onboarding.submit')}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
