import { describe, expect, it } from 'vitest';
import {
  calculateOccupancyStats,
  canManuallyTransitionBedStatus,
  canTransitionBedStatus,
} from '@/features/inventory/bedStateMachine';
import { propertySchema, roomSchema } from '@/features/inventory/schemas';

describe('Bed state machine & occupancy math', () => {
  it('enforces valid and invalid system bed transitions', () => {
    expect(canTransitionBedStatus('vacant', 'reserved')).toBe(true);
    expect(canTransitionBedStatus('reserved', 'occupied')).toBe(true);
    expect(canTransitionBedStatus('occupied', 'reserved')).toBe(false);
    expect(canTransitionBedStatus('vacant', 'vacant')).toBe(false);
  });

  it('prevents manual transitions out of occupied or reserved beds', () => {
    expect(canManuallyTransitionBedStatus('vacant', 'maintenance')).toBe(true);
    expect(canManuallyTransitionBedStatus('maintenance', 'vacant')).toBe(true);
    expect(canManuallyTransitionBedStatus('occupied', 'vacant')).toBe(false);
    expect(canManuallyTransitionBedStatus('reserved', 'vacant')).toBe(false);
  });

  it('calculates occupancy excluding blocked beds from sellable denominator', () => {
    const stats = calculateOccupancyStats([
      { status: 'occupied' },
      { status: 'occupied' },
      { status: 'vacant' },
      { status: 'maintenance' },
      { status: 'blocked' },
    ]);
    expect(stats.total).toBe(5);
    expect(stats.sellableBeds).toBe(4);
    expect(stats.occupancyRatePercent).toBe(50);
  });
});

describe('Inventory Zod schemas', () => {
  it('validates property PIN code and room capacity', () => {
    expect(
      propertySchema.safeParse({
        name: 'Madhapur Co-Living',
        slug: 'madhapur-coliving',
        category: 'co_living',
        genderPolicy: 'co_ed',
        city: 'Hyderabad',
        locality: 'Madhapur',
        state: 'Telangana',
        pinCode: '500081',
      }).success,
    ).toBe(true);

    expect(
      roomSchema.safeParse({
        roomNumber: '101',
        sharingType: 'double',
        capacity: 2,
        defaultRentRupees: 9500,
        defaultDepositRupees: 15000,
      }).success,
    ).toBe(true);
  });
});
