import { useState } from 'react';
import {
  BedDouble,
  Bell,
  CheckCircle2,
  FileText,
  IndianRupee,
  MessageSquarePlus,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import { Card, StatusBadge } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatINRFromPaise } from '@/lib/currency';
import { formatContractDate } from '@/lib/india';

interface ResidentComplaint {
  id: string;
  title: string;
  category: string;
  status: 'new' | 'in_progress' | 'resolved';
  createdAt: string;
}

export function ResidentPortalPage() {
  const [invoicePaid, setInvoicePaid] = useState(false);
  const [complaints, setComplaints] = useState<ResidentComplaint[]>([
    {
      id: 'CMP-104',
      title: 'Bathroom geyser thermostat check',
      category: 'Electrical',
      status: 'in_progress',
      createdAt: '2026-12-22',
    },
  ]);
  const [newComplaintTitle, setNewComplaintTitle] = useState('');
  const [newComplaintCategory, setNewComplaintCategory] = useState('Plumbing');

  const handleAddComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComplaintTitle.trim().length < 4) return;
    setComplaints((prev) => [
      {
        id: `CMP-${Math.floor(105 + Math.random() * 800)}`,
        title: newComplaintTitle.trim(),
        category: newComplaintCategory,
        status: 'new',
        createdAt: '2026-12-25',
      },
      ...prev,
    ]);
    setNewComplaintTitle('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Welcome back, Aarav Mehta
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Sri Sai Executive Co-Living • Madhapur, Hyderabad
          </p>
        </div>
        <StatusBadge label="Active Stay • Bed 101-A" tone="success" dot />
      </div>

      {/* Stay & Billing Summary */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              My Stay Details
            </span>
            <BedDouble className="h-4.5 w-4.5 text-indigo-600" />
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Room / Bed</span>
              <span className="font-semibold text-slate-900">Room 101 • Bed 101-A</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Check-in Date</span>
              <span className="font-medium text-slate-900">{formatContractDate('2026-08-01')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Agreed Rent</span>
              <span className="font-mono-num font-semibold text-slate-900">
                {formatINRFromPaise(950000)}/mo
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Security Deposit Held</span>
              <span className="font-mono-num font-semibold text-emerald-700">
                {formatINRFromPaise(1500000)}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <FileText className="h-3.5 w-3.5 text-slate-400" />
            <span>Agreement v1.2 acknowledged</span>
          </div>
        </Card>

        <Card className="lg:col-span-2 flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono-num text-xs font-semibold text-slate-500">
                  INV-2026-1201
                </span>
                <StatusBadge
                  label={invoicePaid ? 'Paid (Sandbox)' : 'Due 05 Dec 2026'}
                  tone={invoicePaid ? 'success' : 'warning'}
                  dot
                />
              </div>
              <h2 className="font-display mt-1 text-lg font-bold text-slate-900">
                December 2026 Monthly Rent & Mess
              </h2>
              <p className="text-xs text-slate-500">
                Accommodation Rent ({formatINRFromPaise(800000)}) + 3-Time Mess Plan (
                {formatINRFromPaise(150000)})
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Total Payable</p>
              <p className="font-mono-num text-2xl font-bold text-slate-900">
                {formatINRFromPaise(invoicePaid ? 0 : 950000)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Webhook-verified Razorpay / UPI settlement</span>
            </div>
            {invoicePaid ? (
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Payment recorded • Receipt #RCPT-8841 ready
              </div>
            ) : (
              <Button onClick={() => setInvoicePaid(true)}>
                <IndianRupee className="h-4 w-4" />
                Pay {formatINRFromPaise(950000)} via UPI / Razorpay
              </Button>
            )}
          </div>
        </Card>
      </div>

      {/* Complaints & Notices */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900">
              Support & Maintenance Requests
            </h2>
            <MessageSquarePlus className="h-4 w-4 text-indigo-600" />
          </div>

          <form onSubmit={handleAddComplaint} className="flex flex-col gap-2 sm:flex-row">
            <select
              aria-label="Complaint category"
              value={newComplaintCategory}
              onChange={(e) => setNewComplaintCategory(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700"
            >
              <option>Plumbing</option>
              <option>Electrical</option>
              <option>Internet</option>
              <option>Cleaning</option>
            </select>
            <input
              value={newComplaintTitle}
              onChange={(e) => setNewComplaintTitle(e.target.value)}
              placeholder="Describe an issue (e.g., AC filter cleaning)..."
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <Button type="submit" size="sm">
              Submit
            </Button>
          </form>

          <div className="divide-y divide-slate-100">
            {complaints.map((c) => (
              <div key={c.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-900">{c.title}</p>
                  <p className="text-xs text-slate-500">
                    {c.id} • {c.category} • {formatContractDate(c.createdAt)}
                  </p>
                </div>
                <StatusBadge
                  label={c.status.replace('_', ' ')}
                  tone={c.status === 'resolved' ? 'success' : 'warning'}
                />
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900">
              Property Notices & Receipts
            </h2>
            <Bell className="h-4 w-4 text-slate-400" />
          </div>
          <div className="space-y-3">
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-900">
                  RO Water Filter Servicing
                </p>
                <span className="text-[11px] text-slate-400">24 Dec 2026</span>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Scheduled maintenance on 2nd floor pantry between 11:00 AM and 12:30 PM IST.
              </p>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-slate-200/80 p-3.5 text-sm">
              <div className="flex items-center gap-2.5">
                <Receipt className="h-4 w-4 text-indigo-600" />
                <div>
                  <p className="font-medium text-slate-900">November 2026 Rent Receipt</p>
                  <p className="text-xs text-slate-500">#RCPT-8712 • Paid via UPI</p>
                </div>
              </div>
              <span className="font-mono-num text-xs font-semibold text-slate-700">
                {formatINRFromPaise(950000)}
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
