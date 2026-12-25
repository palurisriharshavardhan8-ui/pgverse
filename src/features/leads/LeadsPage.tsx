import { useState } from 'react';
import { Mail } from 'lucide-react';
import { Card, StatusBadge } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatINRFromPaise } from '@/lib/currency';
import { formatContractDate } from '@/lib/india';
import {
  buildMailtoEnquiryUrl,
  getOwnerEmail,
  loadLeads,
  setOwnerEmail,
  updateLeadStatus,
  type LeadStage,
  type StoredLead,
} from '@/features/leads/enquiryStore';

export function LeadsPage() {
  const [leads, setLeads] = useState<StoredLead[]>(() => loadLeads());
  const [ownerEmail, setOwnerEmailState] = useState(() => getOwnerEmail());
  const [emailSavedMsg, setEmailSavedMsg] = useState<string | null>(null);

  const advanceLead = (id: string, nextStatus: LeadStage) => {
    setLeads(updateLeadStatus(id, nextStatus));
  };

  const handleSaveEmail = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = ownerEmail.trim();
    if (!trimmed.includes('@')) {
      setEmailSavedMsg('Enter a valid email address.');
      return;
    }
    setOwnerEmail(trimmed);
    setOwnerEmailState(trimmed);
    setEmailSavedMsg(`Saved ${trimmed} as the enquiry receiver email.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Leads & Enquiries Inbox
          </h1>
          <p className="text-sm text-slate-600">
            Live public enquiries from Hyderabad discovery flow directly into this CRM pipeline.
          </p>
        </div>
        <StatusBadge label={`${leads.length} Active Leads`} tone="info" dot />
      </div>

      {/* Owner Email Receiver Config */}
      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <Mail className="h-5 w-5 text-[#3e31f3] shrink-0" />
          <div>
            <p className="text-xs font-semibold text-slate-900">
              Enquiry Receiver Email Address
            </p>
            <p className="text-[11px] text-slate-500">
              Enquiries submitted on the public site can be sent directly to this email address.
            </p>
          </div>
        </div>
        <form onSubmit={handleSaveEmail} className="flex items-center gap-2">
          <input
            type="email"
            value={ownerEmail}
            onChange={(e) => setOwnerEmailState(e.target.value)}
            placeholder="owner@pgverse.in"
            className="h-9 rounded-lg border border-slate-200 px-3 text-xs focus:border-[#3e31f3] focus:outline-none"
          />
          <Button type="submit" size="sm">
            Save Email
          </Button>
        </form>
      </Card>
      {emailSavedMsg && <p className="text-xs text-emerald-700">{emailSavedMsg}</p>}

      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Ref & Prospect</th>
              <th className="px-4 py-3">Property & Area</th>
              <th className="px-4 py-3">Move-in & Sharing</th>
              <th className="px-4 py-3">Budget</th>
              <th className="px-4 py-3">Stage</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {leads.map((lead) => {
              const mailUrl = buildMailtoEnquiryUrl(lead, ownerEmail);
              return (
                <tr key={lead.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{lead.fullName}</p>
                    <p className="font-mono-num text-xs text-slate-500">
                      #{lead.referenceCode} • {lead.phoneE164}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{lead.propertyName}</p>
                    <p className="text-xs text-slate-500">{lead.area}, Hyderabad</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    <p>{formatContractDate(lead.moveInDate)}</p>
                    <p>{lead.sharingPreference} sharing</p>
                  </td>
                  <td className="font-mono-num px-4 py-3 text-slate-900">
                    {formatINRFromPaise(lead.budgetPaise)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      label={lead.status.replace('_', ' ')}
                      tone={lead.status === 'booked' ? 'success' : 'info'}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      {mailUrl && (
                        <a
                          href={mailUrl}
                          className="inline-flex h-8 items-center rounded-md bg-[#3e31f3] px-2.5 text-xs font-medium text-white hover:bg-[#3125d4]"
                        >
                          Email
                        </a>
                      )}
                      {lead.status === 'new' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => advanceLead(lead.id, 'visit_scheduled')}
                        >
                          Schedule Visit
                        </Button>
                      )}
                      {lead.status !== 'booked' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => advanceLead(lead.id, 'booked')}
                        >
                          Convert
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
