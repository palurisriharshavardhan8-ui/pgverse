import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp, Check, ChevronDown, MessageCircle, Shield } from 'lucide-react';

const OWNER_ROWS = [
  { room: 'Room 204', initials: 'RK', meta: 'Bed A · ₹8,500', badge: 'Reminded', tone: 'indigo', bucket: 'Due' },
  { room: 'Room 205', initials: 'SA', meta: 'Bed B · ₹9,500', badge: 'Paid', tone: 'green', bucket: 'Paid' },
  { room: 'Room 206', initials: 'MV', meta: 'Bed A · ₹8,500', badge: 'Due', tone: 'amber', bucket: 'Due' },
  { room: 'Room 207', initials: 'PN', meta: 'Bed C · ₹7,500', badge: 'Overdue', tone: 'red', bucket: 'Overdue' },
  { room: 'Room 208', initials: 'AK', meta: 'Bed A · ₹11,000', badge: 'Paid', tone: 'green', bucket: 'Paid' },
  { room: 'Room 209', initials: 'TR', meta: 'Bed B · ₹9,500', badge: 'Paid', tone: 'green', bucket: 'Receipts' },
  { room: 'Room 301', initials: 'VR', meta: 'Bed A · ₹8,500', badge: 'Due', tone: 'amber', bucket: 'Due' },
] as const;

const FAQ_ITEMS = [
  {
    q: 'Is PGVERSE free for residents to search and enquire?',
    a: 'Yes. Searching Hyderabad stays, checking free beds and sending a viewing enquiry to the owner is completely free with zero brokerage.',
  },
  {
    q: 'Are the free beds and monthly rents updated live?',
    a: 'Yes. Every property uses PGVERSE’s bed-level inventory, so occupied, reserved and vacant beds reflect real admissions and notice periods.',
  },
  {
    q: 'What is the difference between a PG, a hostel and a co-living stay?',
    a: 'PGs usually include home-style meals and shared rooms; hostels focus on student or budget beds; co-living offers flexible private or twin rooms with modern shared lounges.',
    linkLabel: 'Explore Hyderabad stays →',
    linkHref: '#stays',
  },
  {
    q: 'Do I have to pay a deposit before seeing the room?',
    a: 'No. You can schedule a visit and ask the owner about deposit, notice period and house rules before paying any advance.',
  },
  {
    q: 'How do owners collect monthly rent and issue receipts?',
    a: 'Operators send automated WhatsApp and in-app payment links via UPI/Razorpay, and residents receive instant downloadable receipts in their portal.',
  },
];

export function OwnersAndFooterSections({ onOpenAsk }: { onOpenAsk: () => void }) {
  const [activeOwnerNav, setActiveOwnerNav] = useState<'Due' | 'Paid' | 'Overdue' | 'Receipts'>('Due');
  const [selectedRoom, setSelectedRoom] = useState<string>('Room 204');
  const [ownerDraft, setOwnerDraft] = useState('');
  const [sentReplies, setSentReplies] = useState<string[]>([]);
  const [complaintAssigned, setComplaintAssigned] = useState(false);

  const visibleRows = useMemo(() => {
    if (activeOwnerNav === 'Receipts') return OWNER_ROWS;
    return OWNER_ROWS.filter((r) => r.bucket === activeOwnerNav);
  }, [activeOwnerNav]);

  const activeRow = OWNER_ROWS.find((r) => r.room === selectedRoom) ?? OWNER_ROWS[0]!;

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerDraft.trim()) return;
    setSentReplies((prev) => [...prev, ownerDraft.trim()]);
    setOwnerDraft('');
  };

  return (
    <>
      {/* Section 6: Editorial Statement Band (#for-owners) */}
      <section id="for-owners" className="bg-[#f8f7f4] py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <p className="text-xs font-medium uppercase tracking-wider text-[#63676f]">
            For owners
          </p>
          <p className="font-display mt-4 max-w-5xl text-3xl font-medium leading-[1.18] tracking-[-0.03em] text-[#15171c] sm:text-5xl">
            Owners run their PG on PGVERSE as{' '}
            <span className="text-[#3e31f3]">one app</span>: rent raised every month, reminders on
            WhatsApp, a bed map by floor, complaints from the resident app and a gate pass with an
            SOS button.
          </p>
        </div>
      </section>

      {/* Section 7: Dark Owner App Showcase (#owners) */}
      <section id="owners" className="ground-inverse py-20 sm:py-28">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#f8f7f4] sm:text-4xl">
                Rent, beds and residents in one window
              </h2>
            </div>
            <div className="lg:col-span-6 lg:col-start-7 space-y-3">
              <p className="text-sm leading-relaxed text-[#99999a] sm:text-base">
                No spreadsheets or scattered WhatsApp groups. Track due invoices, send UPI payment
                links and reconcile receipts from a single workspace.
              </p>
              <Link
                to="/app"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#f8f7f4] underline decoration-white/30 underline-offset-4 hover:decoration-white"
              >
                See the owner app →
              </Link>
            </div>
          </div>

          {/* 3-Pane Dark Window Mockup */}
          <div className="mt-12 overflow-hidden rounded-2xl border border-white/10 bg-[#222428] shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
            <div className="flex items-center justify-between border-b border-white/8 bg-[#1a1c20] px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="ml-3 text-xs font-medium text-white/80">
                  PGVERSE · Rent / December
                </span>
              </div>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-[#99999a]">
                Madhapur • Block A
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Nav Pane */}
              <div className="border-b border-white/8 p-4 lg:col-span-3 lg:border-b-0 lg:border-r">
                <div className="space-y-1 text-xs">
                  {(
                    [
                      ['Due', '3'],
                      ['Paid', '3'],
                      ['Overdue', '1'],
                      ['Receipts', '7'],
                    ] as const
                  ).map(([label, count]) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setActiveOwnerNav(label)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 font-medium transition-colors ${
                        activeOwnerNav === label
                          ? 'bg-[#5a4ff5]/25 text-white'
                          : 'text-[#99999a] hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span>{label}</span>
                      <span className="font-mono-num text-[11px] opacity-75">{count}</span>
                    </button>
                  ))}
                </div>
                <p className="mt-6 px-3 text-[10px] font-semibold uppercase tracking-wider text-[#99999a]/70">
                  Buildings
                </p>
                <div className="mt-2 space-y-1 px-3 text-xs text-[#99999a]">
                  <p># Block A (Madhapur)</p>
                  <p># Block B (Gachibowli)</p>
                </div>
              </div>

              {/* Middle Resident List */}
              <div className="border-b border-white/8 divide-y divide-white/6 lg:col-span-4 lg:border-b-0 lg:border-r">
                {visibleRows.map((row) => (
                  <button
                    key={row.room}
                    type="button"
                    onClick={() => setSelectedRoom(row.room)}
                    className={`flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-xs transition-colors ${
                      activeRow.room === row.room ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 font-mono-num text-[10px] font-medium text-white">
                        {row.initials}
                      </span>
                      <div>
                        <p className="font-medium text-white">{row.room}</p>
                        <p className="font-mono-num text-[11px] text-[#99999a]">{row.meta}</p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        row.tone === 'green'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : row.tone === 'indigo'
                            ? 'bg-[#5a4ff5]/25 text-indigo-200'
                            : row.tone === 'amber'
                              ? 'bg-amber-500/15 text-amber-300'
                              : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {row.badge}
                    </span>
                  </button>
                ))}
              </div>

              {/* Right WhatsApp Detail Pane */}
              <div className="flex flex-col justify-between bg-[#1b1d21] p-5 lg:col-span-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/8 pb-3 text-xs">
                    <span className="font-medium text-white">
                      {activeRow.room} · WhatsApp • {activeRow.badge}
                    </span>
                    <span className="text-[11px] text-[#99999a]">Today, 9:00</span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="max-w-[85%] rounded-xl bg-white/8 px-3.5 py-2.5 text-white/90">
                      Hi, can you resend the UPI link for December rent ({activeRow.meta})?
                    </div>
                    <div className="ml-auto max-w-[90%] space-y-2 rounded-xl border border-[#5a4ff5]/30 bg-[#3e31f3]/25 px-3.5 py-2.5 text-white">
                      <p>Here is your December rent invoice and instant UPI link:</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="rounded-md bg-white/10 px-2 py-1 text-[11px]">
                          Invoice for December
                        </span>
                        <span className="rounded-md bg-[#5a4ff5] px-2 py-1 text-[11px] font-medium">
                          UPI link
                        </span>
                      </div>
                    </div>
                    {sentReplies.map((msg, idx) => (
                      <div
                        key={idx}
                        className="ml-auto max-w-[90%] rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-2.5 text-emerald-200"
                      >
                        {msg}
                      </div>
                    ))}
                  </div>
                </div>

                <form
                  onSubmit={handleSendReply}
                  className="mt-5 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#222428] px-3.5 py-2 text-xs"
                >
                  <input
                    value={ownerDraft}
                    onChange={(e) => setOwnerDraft(e.target.value)}
                    placeholder="Write a WhatsApp update..."
                    className="flex-1 bg-transparent text-white placeholder:text-[#99999a] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-[#3e31f3] text-white hover:bg-[#5a4ff5]"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: Owner Front Desk Bento Grid (#tools) */}
      <section id="tools" className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#15171c] sm:text-4xl">
              The front desk in one app.
            </h2>
            <span className="text-lg text-[#63676f]">Four jobs staff do every day.</span>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* Bento 1: Occupancy Bar Chart */}
            <div className="space-y-4">
              <div>
                <h3 className="font-display text-xl font-medium text-[#15171c]">
                  Shows occupancy month by month
                </h3>
                <p className="mt-1 text-sm text-[#63676f]">
                  Track filled beds, upcoming checkouts and vacancy trends across Hyderabad buildings.
                </p>
              </div>
              <div className="stage-card rounded-2xl p-6">
                <div className="rounded-xl bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between text-xs text-[#63676f]">
                    <span className="font-medium text-[#15171c]">Beds filled</span>
                    <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-0.5">
                      This month <ChevronDown className="h-3 w-3" />
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-2.5">
                    <span className="font-mono-num text-3xl font-medium text-[#15171c]">91%</span>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                      ↑ 4 beds
                    </span>
                    <span className="text-xs text-[#63676f]">vs. last month</span>
                  </div>
                  <div className="mt-5 flex h-24 items-end gap-1.5">
                    {[55, 62, 58, 66, 70, 68, 74, 72, 78, 80, 82, 85, 87, 91].map((h, i) => (
                      <div
                        key={i}
                        style={{ height: `${h}%` }}
                        className={`flex-1 rounded-t-sm ${
                          i === 13 ? 'bg-[#3e31f3]' : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bento 2: KYC Move-in Checklist */}
            <div className="space-y-4">
              <div>
                <h3 className="font-display text-xl font-medium text-[#15171c]">
                  Collects KYC before move-in
                </h3>
                <p className="mt-1 text-sm text-[#63676f]">
                  Private document storage with consent tracking and digital agreement sign-off.
                </p>
              </div>
              <div className="stage-card rounded-2xl p-6">
                <div className="rounded-xl bg-white p-5 shadow-xs space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#15171c]">Move-in, Room 204 bed B</span>
                    <span className="font-mono-num text-[#63676f]">3 of 5</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full w-[60%] rounded-full bg-[#3e31f3]" />
                  </div>
                  <div className="space-y-2 text-xs">
                    {[
                      { label: 'ID document uploaded', done: true },
                      { label: 'Photo added', done: true },
                      { label: 'Agreement signed', done: true },
                      { label: 'Deposit received', done: false },
                      { label: 'Bed assigned', done: false },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center gap-2.5">
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-full ${
                            item.done
                              ? 'bg-[#15171c] text-white'
                              : 'border border-slate-300 bg-white'
                          }`}
                        >
                          {item.done && <Check className="h-2.5 w-2.5 stroke-[2.5]" />}
                        </span>
                        <span
                          className={
                            item.done ? 'text-[#63676f] line-through' : 'font-medium text-[#15171c]'
                          }
                        >
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bento 3: Complaints Tracking */}
            <div className="space-y-4">
              <div>
                <h3 className="font-display text-xl font-medium text-[#15171c]">
                  Tracks complaints until they are fixed
                </h3>
                <p className="mt-1 text-sm text-[#63676f]">
                  Assign maintenance staff, monitor SLA timers and keep residents updated.
                </p>
              </div>
              <div className="stage-card rounded-2xl p-6 space-y-3">
                <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-xs text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-mono-num rounded-md bg-rose-50 px-2 py-1 font-medium text-rose-700">
                      312
                    </span>
                    <span className="font-medium text-[#15171c]">New complaint, Room 312</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setComplaintAssigned(true)}
                    className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium ${
                      complaintAssigned
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-[#15171c] text-white'
                    }`}
                  >
                    {complaintAssigned ? 'Assigned ✓' : 'Assign'}
                  </button>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-xs text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-mono-num rounded-md bg-amber-50 px-2 py-1 font-medium text-amber-800">
                      108
                    </span>
                    <span className="font-medium text-[#15171c]">Plumber assigned, Room 108</span>
                  </div>
                  <span className="font-mono-num text-[11px] text-[#63676f]">6m</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-xs text-xs">
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span className="font-medium text-[#15171c]">Closed, Room 215</span>
                  </div>
                  <span className="font-mono-num text-[11px] text-[#63676f]">20m</span>
                </div>
              </div>
            </div>

            {/* Bento 4: SOS Workflow */}
            <div className="space-y-4">
              <div>
                <h3 className="font-display text-xl font-medium text-[#15171c]">
                  Sends an SOS to the front desk
                </h3>
                <p className="mt-1 text-sm text-[#63676f]">
                  Instant staff alert, emergency contact dialer and resolution audit trail.
                </p>
              </div>
              <div className="stage-card bg-dot-grid rounded-2xl p-6">
                <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                  <span className="rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold text-white shadow-xs">
                    SOS
                  </span>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#15171c] text-white shadow-[0_0_24px_rgba(62,49,243,0.45)]">
                    <Shield className="h-5 w-5 text-[#5a4ff5]" />
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[#63676f]">
                      Banner for staff
                    </div>
                    <div className="rounded-lg border border-[#3e31f3] bg-white px-3 py-1.5 font-medium text-[#3e31f3] shadow-xs">
                      Number to call ●
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[#63676f]">
                      Marked handled
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 9: FAQ & Guides Split (#faq) */}
      <section id="faq" className="bg-[#f8f7f4] py-20 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-5">
              <h2 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#15171c] sm:text-4xl">
                Questions
              </h2>
              <p className="text-sm text-[#63676f]">
                The written terms of each property always come first.
              </p>
              <a
                href="#stays"
                className="inline-block text-sm font-medium text-[#15171c] underline decoration-[#15171c]/30 underline-offset-4 hover:text-[#3e31f3]"
              >
                Read all questions →
              </a>

              <hr className="border-[#15171c]/12" />

              <div className="space-y-2.5 text-sm">
                {[
                  'Best areas for a PG in Hyderabad',
                  'PG near Hyderabad IT parks',
                  'PGs for students in Hyderabad',
                ].map((guide) => (
                  <a
                    key={guide}
                    href="#areas"
                    className="block font-medium text-[#15171c] underline decoration-[#15171c]/25 underline-offset-4 hover:text-[#3e31f3]"
                  >
                    {guide}
                  </a>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 lg:col-start-7 divide-y divide-[#15171c]/12 border-t border-[#15171c]/12">
              {FAQ_ITEMS.map((item) => (
                <div key={item.q} className="py-5 space-y-2">
                  <h3 className="font-display text-base font-medium text-[#15171c]">{item.q}</h3>
                  <p className="text-sm leading-relaxed text-[#63676f]">{item.a}</p>
                  {item.linkLabel && item.linkHref && (
                    <a
                      href={item.linkHref}
                      className="inline-block text-xs font-medium text-[#15171c] underline decoration-[#15171c]/30 underline-offset-4 hover:text-[#3e31f3]"
                    >
                      {item.linkLabel}
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 10: Footer */}
      <footer className="bg-[#f8f7f4] pt-4 pb-12">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 space-y-14">
          {/* Closing Photo CTA Card */}
          <div className="relative overflow-hidden rounded-2xl px-7 py-12 text-white sm:px-12">
            <img
              src="/images/hyd-hitec-skyline.png"
              alt="Hyderabad Durgam Cheruvu skyline"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-[#121521]/80" />
            <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-2xl font-medium tracking-[-0.03em] sm:text-3xl">
                  Find your PG in Hyderabad
                </h2>
                <p className="mt-1.5 text-sm text-white/75">
                  Search by area, rent and sharing type. Free for residents.
                </p>
              </div>
              <a
                href="#stays"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#3e31f3] px-5 py-2.5 text-sm font-medium text-[#f8f7f4] transition-colors hover:bg-[#3125d4]"
              >
                Search stays
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Oversized Wordmark */}
          <div className="overflow-hidden">
            <p className="font-display select-none text-[16vw] font-semibold leading-[0.88] tracking-[-0.05em] text-[#15171c] sm:text-[135px]">
              PGVERSE
            </p>
          </div>

          {/* Links Grid */}
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-12">
            <div className="col-span-2 lg:col-span-4 space-y-2.5">
              <span className="font-serif text-xl font-semibold italic text-[#3e31f3]">
                pgverse
              </span>
              <p className="max-w-xs text-xs leading-relaxed text-[#63676f]">
                Stays in Hyderabad, and the operating system their owners run them on.
              </p>
            </div>

            {[
              {
                heading: 'Residents',
                links: [
                  { label: 'Search stays', href: '#stays', isRoute: false },
                  { label: 'Resident Portal', href: '/resident', isRoute: true },
                  { label: 'How it works', href: '#how', isRoute: false },
                  { label: 'Questions', href: '#faq', isRoute: false },
                ],
              },
              {
                heading: 'Owners',
                links: [
                  { label: 'Operator Portal', href: '/app', isRoute: true },
                  { label: 'Bed Map', href: '/app/inventory', isRoute: true },
                  { label: 'Finance & Ledger', href: '/app/finance', isRoute: true },
                  { label: 'Leads CRM', href: '/app/leads', isRoute: true },
                ],
              },
              {
                heading: 'Platform',
                links: [
                  { label: 'Super Admin', href: '/admin', isRoute: true },
                  { label: 'Reports', href: '/app/reports', isRoute: true },
                  { label: 'Sign In', href: '/auth/sign-in', isRoute: true },
                  { label: 'Operations', href: '/app/operations', isRoute: true },
                ],
              },
              {
                heading: 'Policies',
                links: [
                  { label: 'Tenant Isolation', href: '#faq', isRoute: false },
                  { label: 'Privacy & Consent', href: '#faq', isRoute: false },
                  { label: 'Deposit Rules', href: '#faq', isRoute: false },
                  { label: 'Terms of Service', href: '#faq', isRoute: false },
                ],
              },
            ].map((col) => (
              <div key={col.heading} className="lg:col-span-2 space-y-2.5">
                <p className="text-xs font-semibold text-[#15171c]">{col.heading}</p>
                <ul className="space-y-2 text-xs text-[#63676f]">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      {l.isRoute ? (
                        <Link to={l.href} className="hover:text-[#15171c]">
                          {l.label}
                        </Link>
                      ) : (
                        <a href={l.href} className="hover:text-[#15171c]">
                          {l.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#15171c]/12 pt-6 text-xs text-[#63676f]">
            <p>© 2026 PGVERSE Technologies</p>
            <p>Hyderabad • INR • Asia/Kolkata</p>
          </div>
        </div>
      </footer>

      {/* Floating Bottom-Right Ask Pill */}
      <button
        type="button"
        onClick={onOpenAsk}
        className="fixed bottom-5 right-5 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#3e31f3] px-4 py-2.5 text-sm font-medium text-[#f8f7f4] shadow-[0_10px_28px_rgba(62,49,243,0.35)] transition-transform hover:scale-105 hover:bg-[#3125d4]"
      >
        <MessageCircle className="h-4 w-4" />
        Ask
      </button>
    </>
  );
}
