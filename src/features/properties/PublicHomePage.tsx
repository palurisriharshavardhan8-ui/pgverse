import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MapPin, ShieldCheck, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { formatINRFromPaise } from '@/lib/currency';
import { normalizeIndianPhone } from '@/lib/india';
import { HeroSection } from '@/features/properties/home/HeroSection';
import { DiscoverySections } from '@/features/properties/home/DiscoverySections';
import { OwnersAndFooterSections } from '@/features/properties/home/OwnersAndFooterSections';
import {
  calculateStayMonthlyRentPaise,
  HYDERABAD_STAYS,
  SHARING_TYPES,
  type HyderabadStay,
  type StayPlanOptions,
} from '@/features/properties/home/hyderabadStays';
import {
  buildMailtoEnquiryUrl,
  dispatchEnquiryEmail,
  getOwnerEmail,
  saveLead,
  setOwnerEmail,
  type StoredLead,
} from '@/features/leads/enquiryStore';

export function PublicHomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [planOptions, setPlanOptions] = useState<StayPlanOptions>({
    sharing: '2-Sharing',
    withFood: true,
    withAc: false,
  });
  const [selectedStay, setSelectedStay] = useState<HyderabadStay | null>(null);
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [moveInDate, setMoveInDate] = useState('2027-01-01');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(true);
  const [ownerEmailInput, setOwnerEmailInput] = useState(() => getOwnerEmail());
  const [emailStatusDetail, setEmailStatusDetail] = useState<string | null>(null);
  const [submittedLead, setSubmittedLead] = useState<StoredLead | null>(null);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);

  const openEnquiryForStay = (stay: HyderabadStay) => {
    setSelectedStay(stay);
    setSubmittedLead(null);
    setEnquiryError(null);
  };

  const handleSearchSubmit = () => {
    document.getElementById('stays')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnquiryError(null);
    if (!selectedStay) return;

    if (leadName.trim().length < 2) {
      setEnquiryError('Please enter your full name.');
      return;
    }
    const normalized = normalizeIndianPhone(leadPhone);
    if (!normalized) {
      setEnquiryError('Enter a valid 10-digit Indian mobile number (+91 optional).');
      return;
    }
    if (!consent) {
      setEnquiryError('Please accept consent so the property owner can contact you.');
      return;
    }

    const selectedMonthlyRentPaise = calculateStayMonthlyRentPaise(selectedStay, planOptions);
    const planLabel = `${planOptions.withFood ? 'With Food' : 'Without Food'}, ${
      planOptions.withAc ? 'AC' : 'Non-AC'
    }`;

    const created = saveLead({
      propertyId: selectedStay.id,
      propertyName: selectedStay.name,
      area: selectedStay.area,
      fullName: leadName.trim(),
      phoneE164: normalized,
      moveInDate,
      budgetPaise: selectedMonthlyRentPaise,
      sharingPreference: `${planOptions.sharing} (${planLabel})`,
      message:
        message.trim() ||
        `Interested in ${planOptions.sharing} (${planLabel}) at ${selectedStay.name}.`,
      consentCaptured: true,
    });

    const delivery = await dispatchEnquiryEmail(created, ownerEmailInput);
    setEmailStatusDetail(delivery.detail);
    setSubmittedLead(created);
    setLeadName('');
    setLeadPhone('');
    setMessage('');
  };

  return (
    <div>
      <HeroSection
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        onSelectStay={openEnquiryForStay}
      />

      <DiscoverySections
        searchQuery={searchQuery}
        planOptions={planOptions}
        onPlanOptionsChange={setPlanOptions}
        onClearSearch={() => setSearchQuery('')}
        onSelectStay={openEnquiryForStay}
        onFilterArea={(area) => {
          setSearchQuery(area);
          document.getElementById('stays')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      <OwnersAndFooterSections onOpenAsk={() => openEnquiryForStay(HYDERABAD_STAYS[0]!)} />

      {/* Property Detail + Enquiry Modal */}
      {selectedStay && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#15171c]/60 p-4 backdrop-blur-xs"
        >
          <Card className="max-h-[90vh] w-full max-w-lg overflow-y-auto p-0 shadow-2xl">
            <div className="relative h-40 w-full overflow-hidden">
              <img
                src={selectedStay.image}
                alt={selectedStay.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#15171c]/85 via-[#15171c]/30 to-transparent" />
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setSelectedStay(null)}
                className="absolute right-3 top-3 cursor-pointer rounded-full bg-white/90 p-1.5 text-slate-700 hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute bottom-3 left-5 right-5 text-white">
                <p className="text-[11px] font-medium text-white/80">
                  {selectedStay.area}, Hyderabad • {selectedStay.badge}
                </p>
                <h3 className="font-display text-lg font-medium">{selectedStay.name}</h3>
              </div>
            </div>

            <div className="space-y-4 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#f8f7f4] p-3 text-xs">
                <div className="flex items-center gap-1.5 text-[#15171c]">
                  <MapPin className="h-3.5 w-3.5 text-[#3e31f3]" />
                  <span>{selectedStay.landmark}</span>
                </div>
                <div className="font-mono-num font-semibold text-[#15171c]">
                  {formatINRFromPaise(calculateStayMonthlyRentPaise(selectedStay, planOptions))}/mo
                  • Deposit {formatINRFromPaise(selectedStay.depositPaise)}
                </div>
              </div>

              {/* 1, 2, 3, 4 Sharing Price Tiers */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-medium text-slate-600">Select Room Sharing</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {SHARING_TYPES.map((sh) => {
                    const price = calculateStayMonthlyRentPaise(selectedStay, {
                      ...planOptions,
                      sharing: sh,
                    });
                    const active = planOptions.sharing === sh;
                    return (
                      <button
                        key={sh}
                        type="button"
                        onClick={() => setPlanOptions((p) => ({ ...p, sharing: sh }))}
                        className={`cursor-pointer rounded-lg border p-2 text-left transition-colors ${
                          active
                            ? 'border-[#3e31f3] bg-indigo-50/70 text-[#15171c]'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <p className="text-[11px] font-semibold">
                          {sh.replace('-Sharing', '-Share')}
                        </p>
                        <p className="font-mono-num text-xs font-bold text-[#15171c]">
                          {formatINRFromPaise(price)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive With/Without Food & AC Plan Selector */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    setPlanOptions((p) => ({ ...p, withFood: !p.withFood }))
                  }
                  className={`cursor-pointer rounded-lg border p-2.5 text-left transition-colors ${
                    planOptions.withFood
                      ? 'border-[#3e31f3] bg-indigo-50/70 text-[#15171c]'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <p className="font-semibold">
                    {planOptions.withFood ? 'With Food ✓' : 'Without Food'}
                  </p>
                  <p className="font-mono-num text-[11px] text-slate-500">
                    {planOptions.withFood
                      ? `+${formatINRFromPaise(selectedStay.foodAddonPaise)}/mo`
                      : `Base (save ${formatINRFromPaise(selectedStay.foodAddonPaise)})`}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setPlanOptions((p) => ({ ...p, withAc: !p.withAc }))}
                  className={`cursor-pointer rounded-lg border p-2.5 text-left transition-colors ${
                    planOptions.withAc
                      ? 'border-[#3e31f3] bg-indigo-50/70 text-[#15171c]'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <p className="font-semibold">
                    {planOptions.withAc ? 'AC Room ✓' : 'Non-AC Room'}
                  </p>
                  <p className="font-mono-num text-[11px] text-slate-500">
                    {planOptions.withAc
                      ? `+${formatINRFromPaise(selectedStay.acAddonPaise)}/mo`
                      : `Base (save ${formatINRFromPaise(selectedStay.acAddonPaise)})`}
                  </p>
                </button>
              </div>

              {submittedLead ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 space-y-2">
                    <div className="flex items-center gap-2 font-semibold">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Enquiry Sent • Ref #{submittedLead.referenceCode}
                    </div>
                    <p className="text-xs text-emerald-800">
                      Your request for <strong>{submittedLead.propertyName}</strong> (
                      {submittedLead.sharingPreference} sharing) has been saved to the property
                      front desk for {submittedLead.phoneE164}.
                    </p>
                  </div>

                  {/* Email Receiver & Instant Send */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
                    {emailStatusDetail && (
                      <p className="text-[11px] text-slate-600">{emailStatusDetail}</p>
                    )}
                    <label
                      htmlFor="ownerEmailInput"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Owner Email to receive this enquiry:
                    </label>
                    <input
                      id="ownerEmailInput"
                      type="email"
                      value={ownerEmailInput}
                      onChange={(e) => {
                        setOwnerEmailInput(e.target.value);
                        if (e.target.value.includes('@')) setOwnerEmail(e.target.value);
                      }}
                      placeholder="owner@pgverse.in"
                      className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs focus:border-[#3e31f3] focus:outline-none"
                    />
                    {(() => {
                      const mailUrl = buildMailtoEnquiryUrl(submittedLead, ownerEmailInput);
                      return mailUrl ? (
                        <a
                          href={mailUrl}
                          className="inline-flex w-full items-center justify-center rounded-lg bg-[#3e31f3] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3125d4]"
                        >
                          Send Enquiry via Email ({ownerEmailInput.trim()}) →
                        </a>
                      ) : (
                        <p className="text-[11px] text-slate-500">
                          Enter a valid owner email address above to send this enquiry by email.
                        </p>
                      );
                    })()}
                  </div>

                  <div className="flex gap-2">
                    <Link to="/app/leads" className="flex-1">
                      <Button variant="outline" className="w-full">
                        View in Operator Leads CRM →
                      </Button>
                    </Link>
                    <Button className="flex-1" onClick={() => setSelectedStay(null)}>
                      Done
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={(e) => void handleEnquirySubmit(e)} className="space-y-3.5">
                  <ul className="space-y-1 text-[11px] text-[#63676f]">
                    {selectedStay.houseRules.map((rule) => (
                      <li key={rule} className="flex items-center gap-1.5">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#3e31f3]" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>

                  {enquiryError && (
                    <p className="rounded-md bg-rose-50 p-2.5 text-xs text-rose-700">
                      {enquiryError}
                    </p>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="leadName" className="block text-xs font-medium text-slate-700">
                        Full Name
                      </label>
                      <input
                        id="leadName"
                        value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        placeholder="e.g., Karthik Reddy"
                        className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#3e31f3] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="leadPhone" className="block text-xs font-medium text-slate-700">
                        Indian Mobile Number
                      </label>
                      <input
                        id="leadPhone"
                        value={leadPhone}
                        onChange={(e) => setLeadPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#3e31f3] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="moveIn" className="block text-xs font-medium text-slate-700">
                      Expected Move-in Date
                    </label>
                    <input
                      id="moveIn"
                      type="date"
                      value={moveInDate}
                      onChange={(e) => setMoveInDate(e.target.value)}
                      className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#3e31f3] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="leadMsg" className="block text-xs font-medium text-slate-700">
                      Question for the owner (optional)
                    </label>
                    <input
                      id="leadMsg"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Ask about food menu, parking, or Saturday visit slot..."
                      className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#3e31f3] focus:outline-none"
                    />
                  </div>

                  <label className="flex items-start gap-2 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-[#3e31f3]"
                    />
                    <span>
                      I consent to the property owner contacting me via phone/WhatsApp regarding
                      this enquiry.
                    </span>
                  </label>

                  <Button type="submit" className="w-full bg-[#3e31f3] hover:bg-[#3125d4]">
                    Send Enquiry to Owner
                  </Button>
                </form>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
