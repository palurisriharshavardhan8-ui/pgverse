import { useState } from 'react';
import { Card, StatusBadge } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface DemoComplaint {
  id: string;
  title: string;
  category: string;
  room: string;
  urgency: 'low' | 'medium' | 'high';
  status: 'new' | 'assigned' | 'in_progress' | 'resolved';
}

const DEMO_COMPLAINTS: DemoComplaint[] = [
  { id: 'c1', title: 'Wi-Fi router dropping on 2nd floor', category: 'internet', room: '201', urgency: 'high', status: 'in_progress' },
  { id: 'c2', title: 'Bathroom tap leakage', category: 'plumbing', room: '101', urgency: 'medium', status: 'new' },
];

export function OperationsPage() {
  const [complaints, setComplaints] = useState<DemoComplaint[]>(DEMO_COMPLAINTS);

  const resolveComplaint = (id: string) => {
    setComplaints((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'resolved' } : c)));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Property Operations</h1>
        <p className="text-sm text-slate-600">
          Phase 4: Complaints, SLA tracking, visitor/parcel logs, and announcements.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {complaints.map((c) => (
          <Card key={c.id} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-900">{c.title}</p>
                <p className="text-xs text-slate-500 capitalize">
                  {c.category} • Room {c.room} • Urgency: {c.urgency}
                </p>
              </div>
              <StatusBadge
                label={c.status.replace('_', ' ')}
                tone={c.status === 'resolved' ? 'success' : 'warning'}
              />
            </div>
            {c.status !== 'resolved' && (
              <Button size="sm" variant="outline" onClick={() => resolveComplaint(c.id)}>
                Mark Resolved
              </Button>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
