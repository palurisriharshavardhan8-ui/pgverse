export type BedStatus = 'vacant' | 'reserved' | 'occupied' | 'maintenance' | 'blocked';

const ALLOWED_BED_TRANSITIONS: Record<BedStatus, readonly BedStatus[]> = {
  vacant: ['reserved', 'occupied', 'maintenance', 'blocked'],
  reserved: ['occupied', 'vacant', 'maintenance', 'blocked'],
  occupied: ['vacant', 'maintenance'],
  maintenance: ['vacant', 'blocked'],
  blocked: ['vacant', 'maintenance'],
};

const MANUAL_OPERATIONAL_TRANSITIONS: Record<BedStatus, readonly BedStatus[]> = {
  vacant: ['maintenance', 'blocked'],
  reserved: [],
  occupied: [],
  maintenance: ['vacant', 'blocked'],
  blocked: ['vacant', 'maintenance'],
};

/** Returns true if a bed status transition is valid across the system. */
export function canTransitionBedStatus(from: BedStatus, to: BedStatus): boolean {
  if (from === to) return false;
  return ALLOWED_BED_TRANSITIONS[from].includes(to);
}

/** Returns true if staff can manually transition a bed without an admission/reservation/checkout RPC. */
export function canManuallyTransitionBedStatus(from: BedStatus, to: BedStatus): boolean {
  if (from === to) return false;
  return MANUAL_OPERATIONAL_TRANSITIONS[from].includes(to);
}

/** Calculate occupancy rate excluding blocked beds from the sellable denominator. */
export function calculateOccupancyStats(beds: ReadonlyArray<{ status: BedStatus }>) {
  let total = 0;
  let occupied = 0;
  let vacant = 0;
  let reserved = 0;
  let maintenance = 0;
  let blocked = 0;

  for (const bed of beds) {
    total += 1;
    if (bed.status === 'occupied') occupied += 1;
    else if (bed.status === 'vacant') vacant += 1;
    else if (bed.status === 'reserved') reserved += 1;
    else if (bed.status === 'maintenance') maintenance += 1;
    else if (bed.status === 'blocked') blocked += 1;
  }

  const sellableBeds = total - blocked;
  const occupancyRatePercent =
    sellableBeds > 0 ? Math.round((occupied / sellableBeds) * 1000) / 10 : 0;

  return {
    total,
    sellableBeds,
    occupied,
    vacant,
    reserved,
    maintenance,
    blocked,
    occupancyRatePercent,
  };
}
