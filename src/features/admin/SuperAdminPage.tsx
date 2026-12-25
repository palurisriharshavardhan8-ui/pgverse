import { useMemo, useState } from 'react';
import {
  Activity,
  Building2,
  Eye,
  IndianRupee,
  Search,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { Card, StatusBadge } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatINRFromPaise } from '@/lib/currency';

interface TenantOrg {
  id: string;
  name: string;
  city: string;
  plan: 'Starter' | 'Growth' | 'Enterprise';
  status: 'active' | 'trial' | 'past_due';
  propertiesCount: number;
  bedsUsed: number;
  bedsLimit: number;
  mrrPaise: number;
}

const TENANT_ORGS: TenantOrg[] = [
  {
    id: 'org_01',
    name: 'Sri Sai Residency Pvt Ltd',
    city: 'Hyderabad',
    plan: 'Growth',
    status: 'active',
    propertiesCount: 3,
    bedsUsed: 142,
    bedsLimit: 200,
    mrrPaise: 499900,
  },
  {
    id: 'org_02',
    name: 'Narmada Women’s Hostels',
    city: 'Bengaluru',
    plan: 'Enterprise',
    status: 'active',
    propertiesCount: 6,
    bedsUsed: 410,
    bedsLimit: 500,
    mrrPaise: 1299900,
  },
  {
    id: 'org_03',
    name: 'Deccan Scholar Stays',
    city: 'Pune',
    plan: 'Starter',
    status: 'trial',
    propertiesCount: 1,
    bedsUsed: 38,
    bedsLimit: 50,
    mrrPaise: 0,
  },
  {
    id: 'org_04',
    name: 'Metro Nest Co-Living',
    city: 'Chennai',
    plan: 'Growth',
    status: 'past_due',
    propertiesCount: 2,
    bedsUsed: 96,
    bedsLimit: 200,
    mrrPaise: 499900,
  },
];

export function SuperAdminPage() {
  const [search, setSearch] = useState('');
  const [supportModalOrg, setSupportModalOrg] = useState<TenantOrg | null>(null);
  const [supportReason, setSupportReason] = useState('');
  const [auditNotice, setAuditNotice] = useState<string | null>(null);

  const filteredOrgs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return TENANT_ORGS;
    return TENANT_ORGS.filter(
      (o) => o.name.toLowerCase().includes(q) || o.city.toLowerCase().includes(q),
    );
  }, [search]);

  const totalMrrPaise = TENANT_ORGS.reduce((acc, o) => acc + o.mrrPaise, 0);
  const totalBeds = TENANT_ORGS.reduce((acc, o) => acc + o.bedsUsed, 0);

  const handleOpenSupportCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportModalOrg || supportReason.trim().length < 5) return;
    setAuditNotice(
      `Time-bound support session (30m) logged in audit_logs for "${supportModalOrg.name}" — Reason: "${supportReason.trim()}".`,
    );
    setSupportModalOrg(null);
    setSupportReason('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Platform Super Admin
            </h1>
            <StatusBadge label="Isolated Platform Role" tone="warning" dot />
          </div>
          <p className="mt-0.5 text-sm text-slate-500">
            PGVERSE SaaS control plane: organizations, plans, entitlements, and audited support access.
          </p>
        </div>
      </div>

      {auditNotice && (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs font-medium text-indigo-900"
        >
          <span>{auditNotice}</span>
          <button
            type="button"
            onClick={() => setAuditNotice(null)}
            className="text-indigo-600 hover:text-indigo-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Platform KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Platform MRR</span>
            <IndianRupee className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-bold text-slate-900">
            {formatINRFromPaise(totalMrrPaise)}
          </p>
          <p className="mt-1 text-xs text-emerald-700">Separate from operator rent flows</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Active Organizations</span>
            <Building2 className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-bold text-slate-900">
            {TENANT_ORGS.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">12 properties across 4 cities</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Managed Beds</span>
            <Users className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-bold text-slate-900">{totalBeds}</p>
          <p className="mt-1 text-xs text-slate-500">Enforced by server plan limits</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Webhook & RLS Health</span>
            <Activity className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-bold text-emerald-700">99.98%</p>
          <p className="mt-1 text-xs text-slate-500">0 cross-tenant policy violations</p>
        </Card>
      </div>

      {/* Organizations & Subscriptions Table */}
      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Tenant Organizations & Subscriptions
            </h2>
            <p className="text-xs text-slate-500">
              Tenant data inspection requires a time-bound, reason-logged support case.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter organization or city..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Organization</th>
                <th className="px-5 py-3">Plan</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Bed Utilization</th>
                <th className="px-5 py-3">SaaS MRR</th>
                <th className="px-5 py-3 text-right">Support Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrgs.map((org) => {
                const pct = Math.round((org.bedsUsed / org.bedsLimit) * 100);
                return (
                  <tr key={org.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">{org.name}</p>
                      <p className="text-xs text-slate-500">
                        {org.city} • {org.propertiesCount} properties
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge label={org.plan} tone="info" />
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge
                        label={org.status.replace('_', ' ')}
                        tone={
                          org.status === 'active'
                            ? 'success'
                            : org.status === 'trial'
                              ? 'neutral'
                              : 'danger'
                        }
                        dot
                      />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-indigo-600"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono-num text-xs text-slate-600">
                          {org.bedsUsed}/{org.bedsLimit}
                        </span>
                      </div>
                    </td>
                    <td className="font-mono-num px-5 py-3.5 font-medium text-slate-900">
                      {formatINRFromPaise(org.mrrPaise)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSupportModalOrg(org)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Audited View
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Time-Bound Audited Support Access Modal */}
      {supportModalOrg && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <Card className="w-full max-w-md space-y-4 p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-amber-600" />
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Start Audited Support Access
                  </h3>
                  <p className="text-xs text-slate-500">{supportModalOrg.name}</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setSupportModalOrg(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleOpenSupportCase} className="space-y-3.5">
              <div>
                <label htmlFor="supportReason" className="block text-xs font-medium text-slate-700">
                  Support Ticket / Justification (logged to immutable audit_logs)
                </label>
                <textarea
                  id="supportReason"
                  rows={3}
                  value={supportReason}
                  onChange={(e) => setSupportReason(e.target.value)}
                  placeholder="e.g., Ticket #SUP-412: Assist owner with Razorpay webhook verification."
                  className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSupportModalOrg(null)}
                >
                  Cancel
                </Button>
                <Button type="submit">Grant 30-Min Access</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
