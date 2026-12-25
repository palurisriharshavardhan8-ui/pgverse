import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { formatINRFromPaise } from '@/lib/currency';
import {
  calculateStayMonthlyRentPaise,
  filterHyderabadStays,
  loadHyderabadStays,
  SHARING_TYPES,
  type HyderabadStay,
  type StayPlanOptions,
} from '@/features/properties/home/hyderabadStays';

export function DiscoverySections({
  searchQuery,
  planOptions,
  onPlanOptionsChange,
  onClearSearch,
  onSelectStay,
  onFilterArea,
}: {
  searchQuery: string;
  planOptions: StayPlanOptions;
  onPlanOptionsChange: (next: StayPlanOptions) => void;
  onClearSearch: () => void;
  onSelectStay: (stay: HyderabadStay) => void;
  onFilterArea: (area: string) => void;
}) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [filters, setFilters] = useState({
    food: true,
    ac: false,
    wifi: true,
    double: true,
  });

  const allStays = useMemo(() => loadHyderabadStays(), []);

  const matchingStays = useMemo(
    () => filterHyderabadStays(allStays, searchQuery, 'All'),
    [allStays, searchQuery],
  );

  const step2MatchesCount = useMemo(() => {
    return allStays.filter((s) => {
      if (filters.food && !s.amenities.food) return false;
      if (filters.ac && !s.amenities.ac) return false;
      if (filters.wifi && !s.amenities.wifi) return false;
      if (filters.double && !s.amenities.double) return false;
      return true;
    }).length;
  }, [allStays, filters]);

  const scrollCarousel = (dir: -1 | 1) => {
    carouselRef.current?.scrollBy({ left: dir * 420, behavior: 'smooth' });
  };

  return (
    <>
      {/* Section 2: Live Availability Carousel (#stays) */}
      <section id="stays" className="bg-[#f8f7f4] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-num text-[11px] font-medium uppercase tracking-[0.14em] text-[#63676f]">
                LIVE AVAILABILITY • HYDERABAD
              </p>
              <h2 className="font-display mt-2 text-3xl font-medium tracking-[-0.03em] text-[#15171c] sm:text-4xl">
                Find your next stay in Hyderabad.
              </h2>
              <p className="mt-2 text-sm text-[#63676f]">
                Current rent and free-bed details from active PGVERSE properties across Hyderabad.
                {searchQuery.trim() && (
                  <>
                    {' '}
                    Showing matches for <strong>“{searchQuery.trim()}”</strong>.{' '}
                    <button
                      type="button"
                      onClick={onClearSearch}
                      className="cursor-pointer text-[#3e31f3] underline"
                    >
                      Clear filter
                    </button>
                  </>
                )}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Previous stays"
                onClick={() => scrollCarousel(-1)}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#15171c]/15 bg-white text-[#15171c] transition-colors hover:border-[#15171c]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next stays"
                onClick={() => scrollCarousel(1)}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#15171c]/15 bg-white text-[#15171c] transition-colors hover:border-[#15171c]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onClearSearch}
                className="ml-2 cursor-pointer text-sm font-medium text-[#15171c] underline decoration-[#15171c]/30 underline-offset-4 hover:text-[#3e31f3]"
              >
                See all stays ({allStays.length}) →
              </button>
            </div>
          </div>

          {/* Sharing (1/2/3/4), Food & AC Pricing Selector Bar */}
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-[#15171c]/10 bg-white px-4 py-3 text-xs">
            <span className="font-semibold text-[#15171c]">Pricing Plan:</span>
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
              {SHARING_TYPES.map((sh) => (
                <button
                  key={sh}
                  type="button"
                  onClick={() => onPlanOptionsChange({ ...planOptions, sharing: sh })}
                  className={`cursor-pointer rounded-md px-2.5 py-1 font-medium transition-all ${
                    planOptions.sharing === sh
                      ? 'bg-[#15171c] text-white shadow-2xs'
                      : 'text-[#63676f] hover:text-[#15171c]'
                  }`}
                >
                  {sh.replace('-Sharing', '-Share')}
                </button>
              ))}
            </div>
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => onPlanOptionsChange({ ...planOptions, withFood: false })}
                className={`cursor-pointer rounded-md px-3 py-1 font-medium transition-all ${
                  !planOptions.withFood ? 'bg-white text-[#15171c] shadow-2xs' : 'text-[#63676f]'
                }`}
              >
                Without Food
              </button>
              <button
                type="button"
                onClick={() => onPlanOptionsChange({ ...planOptions, withFood: true })}
                className={`cursor-pointer rounded-md px-3 py-1 font-medium transition-all ${
                  planOptions.withFood ? 'bg-[#3e31f3] text-white shadow-2xs' : 'text-[#63676f]'
                }`}
              >
                With Food
              </button>
            </div>
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => onPlanOptionsChange({ ...planOptions, withAc: false })}
                className={`cursor-pointer rounded-md px-3 py-1 font-medium transition-all ${
                  !planOptions.withAc ? 'bg-white text-[#15171c] shadow-2xs' : 'text-[#63676f]'
                }`}
              >
                Non-AC
              </button>
              <button
                type="button"
                onClick={() => onPlanOptionsChange({ ...planOptions, withAc: true })}
                className={`cursor-pointer rounded-md px-3 py-1 font-medium transition-all ${
                  planOptions.withAc ? 'bg-[#3e31f3] text-white shadow-2xs' : 'text-[#63676f]'
                }`}
              >
                AC Room
              </button>
            </div>
            <span className="text-[#63676f]">
              Showing{' '}
              <strong className="text-[#15171c]">
                {planOptions.sharing} • {planOptions.withFood ? 'With Food' : 'No Food'} •{' '}
                {planOptions.withAc ? 'AC' : 'Non-AC'}
              </strong>
            </span>
          </div>

          {matchingStays.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-[#15171c]/10 bg-white p-8 text-center">
              <p className="text-sm font-medium text-[#15171c]">
                No Hyderabad stays matched “{searchQuery}”.
              </p>
              <button
                type="button"
                onClick={onClearSearch}
                className="mt-3 cursor-pointer text-xs font-medium text-[#3e31f3] underline"
              >
                Show all Hyderabad stays
              </button>
            </div>
          ) : (
            <div
              ref={carouselRef}
              className="mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [scrollbar-width:none]"
            >
              {matchingStays.map((stay) => (
                <button
                  key={stay.id}
                  type="button"
                  onClick={() => onSelectStay(stay)}
                  className="group w-[85%] shrink-0 snap-start text-left sm:w-[46%] lg:w-[31.5%] cursor-pointer"
                >
                  <div className="relative aspect-[3/2] w-full overflow-hidden rounded-2xl bg-slate-200">
                    <img
                      src={stay.image}
                      alt={`${stay.name} in ${stay.area}, Hyderabad`}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                    <span
                      className={`absolute bottom-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium shadow-xs ${
                        stay.tone === 'green'
                          ? 'bg-emerald-50 text-emerald-800'
                          : stay.tone === 'amber'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-rose-50 text-rose-800'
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
                  </div>
                  <h3 className="font-display mt-3.5 text-lg font-medium text-[#15171c] group-hover:text-[#3e31f3]">
                    {stay.name}
                  </h3>
                  <p className="font-mono-num mt-0.5 text-xs text-[#63676f]">
                    {stay.area} ·{' '}
                    <strong className="text-[#15171c]">
                      {formatINRFromPaise(calculateStayMonthlyRentPaise(stay, planOptions))}/mo
                    </strong>{' '}
                    ({planOptions.sharing}, {planOptions.withFood ? 'With Food' : 'No Food'},{' '}
                    {planOptions.withAc ? 'AC' : 'Non-AC'})
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Full-Bleed Hyderabad City Stats Banner (#city) */}
      <section id="city" className="relative overflow-hidden py-20 text-white sm:py-28">
        <img
          src="/images/hyd-hitec-skyline.png"
          alt="Hitec City and Durgam Cheruvu skyline in Hyderabad"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#15171c]/90 via-[#15171c]/75 to-[#15171c]/65" />

        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6">
          <h2 className="font-display max-w-2xl text-3xl font-medium tracking-[-0.03em] sm:text-5xl sm:leading-[1.1]">
            Live close to work in Hyderabad.{' '}
            <span className="text-white/75">
              Hitec City, Gachibowli and Kondapur are minutes apart.
            </span>
          </h2>

          <hr className="my-10 border-white/20" />

          <dl className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {[
              { label: 'Stays open now', value: String(allStays.length) },
              {
                label: 'Beds free today',
                value: String(allStays.reduce((acc, s) => acc + s.freeBeds, 0)),
              },
              { label: 'Hyderabad corridors', value: '5' },
            ].map((stat) => (
              <div key={stat.label}>
                <dt className="text-xs font-medium uppercase tracking-wider text-white/70">
                  {stat.label}
                </dt>
                <dd className="font-mono-num mt-2 text-4xl font-medium tracking-tight text-white sm:text-5xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Section 4: Commute / Neighbourhoods Split (#areas) */}
      <section id="areas" className="bg-[#f8f7f4] py-20 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6">
              <div>
                <h2 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#15171c] sm:text-4xl">
                  Stays near Hitec City, Gachibowli and Kondapur
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#63676f] sm:text-base">
                  Start with your Hyderabad commute. A short trip to Mindspace, Financial District
                  or JNTU is usually worth more than a slightly lower rent.
                </p>
              </div>

              <div className="divide-y divide-[#15171c]/12 border-y border-[#15171c]/12">
                {[
                  {
                    name: 'Hitec City',
                    desc: 'Walkable to Mindspace, Cyber Towers and Durgam Cheruvu Metro.',
                    img: '/images/pg-room-executive.png',
                  },
                  {
                    name: 'Gachibowli',
                    desc: 'Close to Financial District campuses, IIIT Hyderabad and ORR access.',
                    img: '/images/pg-room-womens.png',
                  },
                  {
                    name: 'Kondapur',
                    desc: 'Quiet residential lanes with quick access to Botanical Garden Road.',
                    img: '/images/pg-lounge-common.png',
                  },
                ].map((area) => (
                  <div key={area.name} className="flex items-center justify-between gap-4 py-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={area.img}
                        alt={area.name}
                        className="h-14 w-20 shrink-0 rounded-xl object-cover"
                      />
                      <div>
                        <h3 className="font-display text-base font-medium text-[#15171c]">
                          {area.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#63676f] line-clamp-2">{area.desc}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onFilterArea(area.name)}
                      className="shrink-0 cursor-pointer text-xs font-medium text-[#3e31f3] hover:underline"
                    >
                      Search →
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-2xl shadow-sm">
                <img
                  src="/images/hyd-hitec-skyline.png"
                  alt="Hyderabad HITEC City skyline"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#15171c]/80 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 rounded-xl bg-[#15171c]/70 p-5 text-white backdrop-blur-md">
                  <p className="font-mono-num text-[11px] uppercase tracking-wider text-white/75">
                    Hyderabad Tech Corridor
                  </p>
                  <p className="mt-1 text-sm font-medium text-white">
                    Verified PGs and co-living residences within 15 minutes of Cyber Towers,
                    Madhapur & Financial District.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Resident Workflow — 3 Steps (#how) */}
      <section id="how" className="bg-[#f8f7f4] pb-20 pt-4 sm:pb-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <h2 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#15171c] sm:text-4xl">
            Find a room in 3 steps
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Step 1 */}
            <div className="flex flex-col justify-between space-y-5">
              <div className="space-y-2.5">
                <span className="font-mono-num inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#15171c]/20 text-xs font-medium text-[#15171c]">
                  1
                </span>
                <h3 className="font-display text-xl font-medium text-[#15171c]">
                  Search by area and rent
                </h3>
                <p className="text-sm text-[#63676f]">
                  Pick your Hyderabad neighbourhood, monthly budget and sharing preference in seconds.
                </p>
              </div>
              <div className="stage-fade-b rounded-2xl border border-[#15171c]/8 p-5">
                <div className="rounded-xl border border-[#15171c]/8 bg-white p-4 shadow-xs">
                  <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#15171c]">
                    <Search className="h-3.5 w-3.5 text-[#3e31f3]" />
                    <span>pg kondapur</span>
                  </div>
                  <p className="mt-3 text-[10px] font-semibold uppercase tracking-wider text-[#63676f]">
                    Stays
                  </p>
                  <div className="mt-1.5 divide-y divide-slate-100 text-xs">
                    {[
                      ['PGs in Kondapur', 'Area'],
                      ['Durgam Lake View PG', 'Madhapur'],
                      ['Near Cyber Towers Metro', '350 m'],
                    ].map(([title, tag]) => (
                      <div key={title} className="flex items-center justify-between py-2">
                        <span className="font-medium text-[#15171c]">{title}</span>
                        <span className="text-[11px] text-[#63676f]">{tag}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col justify-between space-y-5">
              <div className="space-y-2.5">
                <span className="font-mono-num inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#15171c]/20 text-xs font-medium text-[#15171c]">
                  2
                </span>
                <h3 className="font-display text-xl font-medium text-[#15171c]">
                  Compare the free beds
                </h3>
                <p className="text-sm text-[#63676f]">
                  Toggle included food, AC, Wi-Fi and sharing types to see live matches in Hyderabad.
                </p>
              </div>
              <div className="stage-fade-b rounded-2xl border border-[#15171c]/8 p-5">
                <div className="rounded-xl border border-[#15171c]/8 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#15171c]">
                      Filters • {step2MatchesCount} stays match
                    </span>
                    <span className="font-mono-num text-[11px] text-[#63676f]">
                      {Object.values(filters).filter(Boolean).length} of 4 on
                    </span>
                  </div>
                  <div className="mt-3 space-y-2.5 text-xs">
                    {(
                      [
                        ['food', 'Food included'],
                        ['ac', 'Air conditioning'],
                        ['wifi', 'Wi-Fi'],
                        ['double', 'Double sharing'],
                      ] as const
                    ).map(([key, label]) => {
                      const on = filters[key];
                      return (
                        <div key={key} className="flex items-center justify-between">
                          <span className="text-[#15171c]">{label}</span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={on}
                            onClick={() =>
                              setFilters((prev) => ({ ...prev, [key]: !prev[key] }))
                            }
                            className={`relative inline-flex h-5 w-9 cursor-pointer items-center rounded-full transition-colors ${
                              on ? 'bg-[#3e31f3]' : 'bg-slate-200'
                            }`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                                on ? 'translate-x-4.5' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col justify-between space-y-5">
              <div className="space-y-2.5">
                <span className="font-mono-num inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#15171c]/20 text-xs font-medium text-[#15171c]">
                  3
                </span>
                <h3 className="font-display text-xl font-medium text-[#15171c]">
                  Ask before you pay
                </h3>
                <p className="text-sm text-[#63676f]">
                  Confirm house rules, deposit terms and viewing slots directly with the owner.
                </p>
              </div>
              <div className="stage-fade-b rounded-2xl border border-[#15171c]/8 p-5">
                <div className="rounded-xl border border-[#15171c]/8 bg-white p-4 shadow-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs">
                    <span className="font-semibold text-[#15171c]">Owner</span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Online
                    </span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="ml-auto max-w-[85%] rounded-xl bg-[#3e31f3] px-3 py-2 text-white">
                      Can I see the double room in Madhapur on Saturday?
                    </div>
                    <div className="max-w-[90%] rounded-xl bg-slate-100 px-3 py-2 text-[#15171c]">
                      Yes, come at 11 in the morning. Both free beds are on the first floor.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
