export type SharingType = '1-Sharing' | '2-Sharing' | '3-Sharing' | '4-Sharing';

export const SHARING_TYPES: readonly SharingType[] = [
  '1-Sharing',
  '2-Sharing',
  '3-Sharing',
  '4-Sharing',
];

export interface HyderabadStay {
  id: string;
  name: string;
  area: 'Madhapur' | 'Gachibowli' | 'Kondapur' | 'Hitec City' | 'Kukatpally' | 'Banjara Hills';
  landmark: string;
  city: 'Hyderabad';
  genderPolicy: 'co_ed' | 'female' | 'male';
  sharingOptions: SharingType[];
  /** Base monthly rent in paise per sharing tier (Without Food, Non-AC). */
  sharingBaseRentPaise: Record<SharingType, number>;
  /** Monthly add-on for 3-time meals in paise. */
  foodAddonPaise: number;
  /** Monthly add-on for AC room in paise. */
  acAddonPaise: number;
  depositPaise: number;
  freeBeds: number;
  badge: string;
  tone: 'green' | 'amber' | 'red';
  image: string;
  amenities: {
    food: boolean;
    ac: boolean;
    wifi: boolean;
    double: boolean;
  };
  houseRules: string[];
}

export interface StayPlanOptions {
  sharing: SharingType;
  withFood: boolean;
  withAc: boolean;
}

/** Calculate exact monthly rent in integer paise for 1/2/3/4-sharing + Food + AC. */
export function calculateStayMonthlyRentPaise(
  stay: Pick<HyderabadStay, 'sharingBaseRentPaise' | 'foodAddonPaise' | 'acAddonPaise'>,
  options: StayPlanOptions,
): number {
  const basePaise = stay.sharingBaseRentPaise[options.sharing];
  return (
    basePaise +
    (options.withFood ? stay.foodAddonPaise : 0) +
    (options.withAc ? stay.acAddonPaise : 0)
  );
}

export const HYDERABAD_STAYS: HyderabadStay[] = [
  {
    id: 'hyd-1',
    name: 'Sri Sai Executive Co-Living',
    area: 'Madhapur',
    landmark: '600m from Durgam Cheruvu Metro',
    city: 'Hyderabad',
    genderPolicy: 'co_ed',
    sharingOptions: ['1-Sharing', '2-Sharing', '3-Sharing', '4-Sharing'],
    sharingBaseRentPaise: {
      '1-Sharing': 1250000,
      '2-Sharing': 850000,
      '3-Sharing': 700000,
      '4-Sharing': 600000,
    },
    foodAddonPaise: 200000,
    acAddonPaise: 150000,
    depositPaise: 1500000,
    freeBeds: 25,
    badge: '25 beds free',
    tone: 'green',
    image: '/images/pg-room-executive.png',
    amenities: { food: true, ac: true, wifi: true, double: true },
    houseRules: ['No curfew with biometric gate', 'Optional 3-time South & North meals', '30-day notice period'],
  },
  {
    id: 'hyd-2',
    name: 'Sri Kamakshi Women’s Luxury PG',
    area: 'Gachibowli',
    landmark: '450m from DLF Cyber City',
    city: 'Hyderabad',
    genderPolicy: 'female',
    sharingOptions: ['1-Sharing', '2-Sharing', '3-Sharing', '4-Sharing'],
    sharingBaseRentPaise: {
      '1-Sharing': 1350000,
      '2-Sharing': 950000,
      '3-Sharing': 780000,
      '4-Sharing': 650000,
    },
    foodAddonPaise: 250000,
    acAddonPaise: 200000,
    depositPaise: 1500000,
    freeBeds: 0,
    badge: 'Full',
    tone: 'red',
    image: '/images/pg-room-womens.png',
    amenities: { food: true, ac: true, wifi: true, double: true },
    houseRules: ['24x7 resident warden', 'Visitors allowed in lobby till 8 PM', 'Homely mess optional'],
  },
  {
    id: 'hyd-3',
    name: 'Kondapur Tech Residency',
    area: 'Kondapur',
    landmark: '500m from Botanical Garden Road',
    city: 'Hyderabad',
    genderPolicy: 'co_ed',
    sharingOptions: ['1-Sharing', '2-Sharing', '3-Sharing', '4-Sharing'],
    sharingBaseRentPaise: {
      '1-Sharing': 1300000,
      '2-Sharing': 900000,
      '3-Sharing': 750000,
      '4-Sharing': 620000,
    },
    foodAddonPaise: 200000,
    acAddonPaise: 150000,
    depositPaise: 1200000,
    freeBeds: 1,
    badge: '1 bed left',
    tone: 'amber',
    image: '/images/pg-lounge-common.png',
    amenities: { food: true, ac: true, wifi: true, double: true },
    houseRules: ['High-speed 300 Mbps fiber', 'Two-wheeler basement parking', 'Quiet hours after 11 PM'],
  },
  {
    id: 'hyd-4',
    name: 'Hitec Executive Hostel',
    area: 'Hitec City',
    landmark: '350m from Cyber Towers',
    city: 'Hyderabad',
    genderPolicy: 'male',
    sharingOptions: ['1-Sharing', '2-Sharing', '3-Sharing', '4-Sharing'],
    sharingBaseRentPaise: {
      '1-Sharing': 1150000,
      '2-Sharing': 750000,
      '3-Sharing': 620000,
      '4-Sharing': 520000,
    },
    foodAddonPaise: 200000,
    acAddonPaise: 150000,
    depositPaise: 1000000,
    freeBeds: 31,
    badge: '31 beds free',
    tone: 'green',
    image: '/images/pg-room-executive.png',
    amenities: { food: true, ac: true, wifi: true, double: true },
    houseRules: ['Daily housekeeping', 'Laundry washing machines', '15-day notice period'],
  },
  {
    id: 'hyd-5',
    name: 'Durgam Lake View PG',
    area: 'Madhapur',
    landmark: '700m from Mindspace IT Park',
    city: 'Hyderabad',
    genderPolicy: 'female',
    sharingOptions: ['1-Sharing', '2-Sharing', '3-Sharing', '4-Sharing'],
    sharingBaseRentPaise: {
      '1-Sharing': 1200000,
      '2-Sharing': 800000,
      '3-Sharing': 680000,
      '4-Sharing': 580000,
    },
    foodAddonPaise: 200000,
    acAddonPaise: 150000,
    depositPaise: 1000000,
    freeBeds: 7,
    badge: '7 beds free',
    tone: 'green',
    image: '/images/pg-room-womens.png',
    amenities: { food: true, ac: true, wifi: true, double: true },
    houseRules: ['CCTV & female security', 'Power backup', '30-day notice period'],
  },
  {
    id: 'hyd-6',
    name: 'Narmada Scholar’s Stay',
    area: 'Kukatpally',
    landmark: '300m from JNTU Metro Station',
    city: 'Hyderabad',
    genderPolicy: 'male',
    sharingOptions: ['1-Sharing', '2-Sharing', '3-Sharing', '4-Sharing'],
    sharingBaseRentPaise: {
      '1-Sharing': 1050000,
      '2-Sharing': 700000,
      '3-Sharing': 580000,
      '4-Sharing': 480000,
    },
    foodAddonPaise: 180000,
    acAddonPaise: 120000,
    depositPaise: 800000,
    freeBeds: 4,
    badge: '4 beds free',
    tone: 'green',
    image: '/images/pg-lounge-common.png',
    amenities: { food: true, ac: false, wifi: true, double: true },
    houseRules: ['Dedicated study lounge', 'Tiffin box facility for college', '30-day notice period'],
  },
];

const STAYS_STORAGE_KEY = 'pgverse_hyderabad_stays_v3';
let memoryStays: HyderabadStay[] = [...HYDERABAD_STAYS];

export function loadHyderabadStays(): HyderabadStay[] {
  try {
    const raw =
      typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function'
        ? localStorage.getItem(STAYS_STORAGE_KEY)
        : null;
    if (!raw) return memoryStays;
    const parsed = JSON.parse(raw) as HyderabadStay[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      memoryStays = parsed;
      return parsed;
    }
    return memoryStays;
  } catch {
    return memoryStays;
  }
}

export function addHyderabadStay(
  input: Omit<HyderabadStay, 'id' | 'city' | 'badge' | 'tone'>,
): HyderabadStay {
  const existing = loadHyderabadStays();
  const created: HyderabadStay = {
    ...input,
    id: `hyd_${Date.now()}`,
    city: 'Hyderabad',
    badge: input.freeBeds === 0 ? 'Full' : input.freeBeds === 1 ? '1 bed left' : `${input.freeBeds} beds free`,
    tone: input.freeBeds === 0 ? 'red' : input.freeBeds === 1 ? 'amber' : 'green',
  };
  memoryStays = [created, ...existing];
  try {
    if (typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function') {
      localStorage.setItem(STAYS_STORAGE_KEY, JSON.stringify(memoryStays));
    }
  } catch {
    // ignore
  }
  return created;
}

export function filterHyderabadStays(
  stays: readonly HyderabadStay[],
  query: string,
  pill: 'All' | 'Beds free' | 'Single' | 'Women' = 'All',
): HyderabadStay[] {
  const q = query.trim().toLowerCase();
  return stays.filter((s) => {
    if (pill === 'Beds free' && s.freeBeds === 0) return false;
    if (pill === 'Single' && !s.sharingOptions.includes('1-Sharing')) return false;
    if (pill === 'Women' && s.genderPolicy !== 'female') return false;
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.area.toLowerCase().includes(q) ||
      s.landmark.toLowerCase().includes(q)
    );
  });
}
