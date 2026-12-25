import { describe, expect, it } from 'vitest';
import {
  calculateDepositSettlement,
  calculateGstPaise,
  calculateLateFeePaise,
  calculateProratedRentPaise,
} from '@/features/billing/billingMath';

describe('PGVERSE financial calculation engine (integer paise)', () => {
  it('calculates prorated rent accurately', () => {
    expect(
      calculateProratedRentPaise({
        monthlyRentPaise: 900000,
        daysInBillingPeriod: 30,
        occupiedDays: 10,
      }),
    ).toBe(300000);

    expect(
      calculateProratedRentPaise({
        monthlyRentPaise: 900000,
        daysInBillingPeriod: 30,
        occupiedDays: 30,
      }),
    ).toBe(900000);
  });

  it('respects grace period, percentage, and max cap for late fees', () => {
    expect(
      calculateLateFeePaise({
        outstandingPaise: 1000000,
        daysOverdue: 3,
        graceDays: 3,
        feeType: 'fixed',
        feeValue: 50000,
      }),
    ).toBe(0);

    expect(
      calculateLateFeePaise({
        outstandingPaise: 1000000,
        daysOverdue: 10,
        graceDays: 3,
        feeType: 'percent',
        feeValue: 500, // 5%
        maxCapPaise: 30000,
      }),
    ).toBe(30000);
  });

  it('calculates GST in basis points', () => {
    expect(calculateGstPaise(1000000, 1200)).toBe(120000);
    expect(calculateGstPaise(1000000, 0)).toBe(0);
  });

  it('computes deposit settlement refund vs. resident balance due', () => {
    const refundCase = calculateDepositSettlement({
      depositHeldPaise: 1500000,
      outstandingInvoicesPaise: 200000,
      damageDeductionsPaise: 100000,
    });
    expect(refundCase.netRefundToResidentPaise).toBe(1200000);
    expect(refundCase.balanceDueFromResidentPaise).toBe(0);

    const owedCase = calculateDepositSettlement({
      depositHeldPaise: 500000,
      outstandingInvoicesPaise: 600000,
      damageDeductionsPaise: 100000,
    });
    expect(owedCase.netRefundToResidentPaise).toBe(0);
    expect(owedCase.balanceDueFromResidentPaise).toBe(200000);
  });
});
