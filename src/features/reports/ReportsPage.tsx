import { Card, StatusBadge } from '@/components/ui/Card';
import { getIntegrationStatuses } from '@/lib/integrations';

export function ReportsPage() {
  const integrations = getIntegrationStatuses();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reports & Integrations</h1>
        <p className="text-sm text-slate-600">
          Phases 6–7: Server-side aggregated reports (via PostgreSQL RPCs) and isolated provider adapters.
        </p>
      </div>

      <Card className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">External Integration Adapters</h2>
        <div className="divide-y divide-slate-200">
          {integrations.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div>
                <p className="text-sm font-medium text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">{item.note}</p>
              </div>
              <StatusBadge
                label={item.mode === 'sandbox_mock' ? 'Sandbox / Mock Mode' : 'Configured'}
                tone={item.mode === 'sandbox_mock' ? 'warning' : 'success'}
              />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
