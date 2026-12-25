import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Pause, Play, Search } from 'lucide-react';
import { formatINRFromPaise } from '@/lib/currency';
import {
  filterHyderabadStays,
  loadHyderabadStays,
  type HyderabadStay,
} from '@/features/properties/home/hyderabadStays';

interface HeroSectionProps {
  searchQuery: string;
  onSearchQueryChange: (val: string) => void;
  onSearchSubmit: () => void;
  onSelectStay: (stay: HyderabadStay) => void;
}

export function HeroSection({
  searchQuery,
  onSearchQueryChange,
  onSearchSubmit,
  onSelectStay,
}: HeroSectionProps) {
  const [activeFilter, setActiveFilter] = useState<'All' | 'Beds free' | 'Single' | 'Women'>('All');
  const [activeAreaTag, setActiveAreaTag] = useState<string>('');
  const [paused, setPaused] = useState(false);

  const allStays = useMemo(() => loadHyderabadStays(), []);

  const heroMatches = useMemo(
    () => filterHyderabadStays(allStays, activeAreaTag || searchQuery, activeFilter),
    [allStays, activeAreaTag, searchQuery, activeFilter],
  );

  const totalFreeBeds = useMemo(
    () => allStays.reduce((sum, s) => sum + s.freeBeds, 0),
    [allStays],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveAreaTag('');
    onSearchSubmit();
  };

  return (
    <section className="bg-liquid relative overflow-hidden pt-10 pb-20 sm:pt-14 sm:pb-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: span-5 */}
          <div className="lg:col-span-5 space-y-6">
            <h1 className="font-display text-4xl font-medium tracking-[-0.035em] text-[#15171c] sm:text-[44px] sm:leading-[1.08]">
              PG, hostel and co-living stays in Hyderabad
            </h1>
            <p className="text-[16px] leading-[1.55] text-[#63676f]">
              Search by area, rent and sharing type, see which beds are free today, and ask the
              owner your questions before you pay a deposit.
            </p>

            {/* Search Form */}
            <form role="search" onSubmit={handleSubmit} className="space-y-3 pt-1">
              <label htmlFor="hero-area" className="block text-xs font-medium text-[#63676f]">
                Area or landmark in Hyderabad
              </label>
              <div className="relative">
                <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-[#63676f]" />
                <input
                  id="hero-area"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setActiveAreaTag('');
                    onSearchQueryChange(e.target.value);
                  }}
                  placeholder="Madhapur, Hitec City, Gachibowli, Kondapur, Kukatpally"
                  className="h-11 w-full rounded-xl border border-[#15171c]/12 bg-white pl-10 pr-4 text-sm text-[#15171c] shadow-xs placeholder:text-[#63676f]/70 focus:border-[#3e31f3] focus:outline-none focus:ring-2 focus:ring-[#3e31f3]/20"
                />
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#3e31f3] px-5 py-2.5 text-sm font-medium text-[#f8f7f4] transition-colors hover:bg-[#3125d4]"
                >
                  Search stays
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <Link
                  to="/app"
                  className="inline-flex items-center gap-1 text-sm font-medium text-[#15171c] underline decoration-[#15171c]/30 underline-offset-4 hover:decoration-[#3e31f3] hover:text-[#3e31f3]"
                >
                  List your property →
                </Link>
              </div>
            </form>

            <p className="text-xs font-medium text-[#63676f]">
              {allStays.length} stays open now across Hyderabad • {totalFreeBeds} beds free
              today.
            </p>

            <hr className="border-[#15171c]/10" />

            <ul className="space-y-3">
              {[
                'Free for residents to search and enquire',
                'Free beds and the lowest rent on every stay',
                'Ask the owner before you pay a deposit',
              ].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-[#15171c]">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3e31f3]/12 text-[#3e31f3]">
                    <Check className="h-3 w-3 stroke-[2.5]" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Right Column: span-6 start-7 */}
          <div className="relative lg:col-span-6 lg:col-start-7">
            <div className="relative rounded-2xl border border-white/70 bg-white/45 p-3 shadow-[0_24px_60px_rgba(21,23,28,0.08)] backdrop-blur-md sm:p-4">
              <button
                type="button"
                aria-label={paused ? 'Resume animation' : 'Pause animation'}
                onClick={() => setPaused((p) => !p)}
                className="absolute right-5 top-5 z-10 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#15171c]/10 bg-white/90 text-[#63676f] hover:text-[#15171c]"
              >
                {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
              </button>

              {/* macOS-style Window */}
              <div className="overflow-hidden rounded-xl border border-[#15171c]/10 bg-white shadow-sm">
                <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/80 px-3.5 py-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="ml-2 text-[11px] font-medium text-[#63676f]">
                    PGVERSE · Stays in Hyderabad
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12">
                  {/* Inner Sidebar */}
                  <div className="hidden sm:block sm:col-span-4 border-r border-slate-100 bg-[#f8f7f4]/60 p-3 text-xs">
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => setActiveAreaTag('')}
                        className="w-full cursor-pointer rounded-md bg-[#3e31f3]/10 px-2.5 py-1.5 text-left font-medium text-[#3e31f3]"
                      >
                        Search
                      </button>
                      <Link to="/resident" className="block px-2.5 py-1.5 text-[#63676f] hover:text-[#15171c]">
                        My PG
                      </Link>
                      <Link to="/app/leads" className="block px-2.5 py-1.5 text-[#63676f] hover:text-[#15171c]">
                        Enquiries
                      </Link>
                    </div>
                    <p className="mt-4 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#63676f]/70">
                      Hyderabad Areas
                    </p>
                    <div className="mt-1 space-y-1">
                      {['Madhapur', 'Hitec City', 'Gachibowli', 'Kondapur'].map((area) => (
                        <button
                          key={area}
                          type="button"
                          onClick={() => setActiveAreaTag((prev) => (prev === area ? '' : area))}
                          className={`block w-full cursor-pointer rounded px-2.5 py-1 text-left transition-colors ${
                            activeAreaTag === area
                              ? 'bg-[#15171c] font-medium text-white'
                              : 'text-[#63676f] hover:bg-slate-200/60'
                          }`}
                        >
                          {area}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Inner Main Panel */}
                  <div className="sm:col-span-8 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#15171c]">
                        Stays in Hyderabad ({heroMatches.length})
                      </span>
                      <span className="rounded-full bg-[#15171c] px-2.5 py-0.5 text-[10px] font-medium text-white">
                        Filters
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {(['All', 'Beds free', 'Single', 'Women'] as const).map((pill) => (
                        <button
                          key={pill}
                          type="button"
                          onClick={() => setActiveFilter(pill)}
                          className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-medium transition-colors ${
                            activeFilter === pill
                              ? 'bg-[#15171c] text-white'
                              : 'bg-slate-100 text-[#63676f] hover:bg-slate-200'
                          }`}
                        >
                          {pill}
                        </button>
                      ))}
                    </div>

                    <div className="mt-3 divide-y divide-slate-100">
                      {heroMatches.slice(0, 5).map((stay) => (
                        <button
                          key={stay.id}
                          type="button"
                          onClick={() => onSelectStay(stay)}
                          className="flex w-full cursor-pointer items-center justify-between gap-2 py-2 text-left hover:bg-slate-50"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={stay.image}
                              alt={stay.name}
                              className="h-8 w-8 shrink-0 rounded-md object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-[11px] font-medium text-[#15171c]">
                                {stay.name}
                              </p>
                              <p className="font-mono-num truncate text-[10px] text-[#63676f]">
                                {stay.area} • from{' '}
                                {formatINRFromPaise(stay.sharingBaseRentPaise['4-Sharing'])}/mo
                              </p>
                            </div>
                          </div>
                          <span
                            className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                              stay.tone === 'green'
                                ? 'bg-emerald-50 text-emerald-700'
                                : stay.tone === 'amber'
                                  ? 'bg-amber-50 text-amber-800'
                                  : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                stay.tone === 'green'
                                  ? 'bg-emerald-500'
                                  : stay.tone === 'amber'
                                    ? 'bg-amber-500'
                                    : 'bg-rose-500'
                              }`}
                            />
                            {stay.badge}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Enquiry Card */}
              <div className="mt-3 sm:mt-0 sm:absolute sm:-bottom-6 sm:-right-4 sm:w-64 rounded-xl border border-[#15171c]/10 bg-white p-3.5 shadow-[0_16px_36px_rgba(21,23,28,0.12)]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#15171c]">
                    Enquiry to the owner
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Sent
                  </span>
                </div>
                <div className="mt-2.5 space-y-1.5 text-[11px] text-[#63676f]">
                  {[
                    'Room: double sharing',
                    'Asked about deposit and notice',
                    'Viewing on Saturday morning',
                  ].map((line) => (
                    <div key={line} className="flex items-center gap-2">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#3e31f3]/12 text-[#3e31f3]">
                        <Check className="h-2.5 w-2.5 stroke-[2.5]" />
                      </span>
                      <span>{line}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
