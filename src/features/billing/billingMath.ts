/**
 * Pure financial calculation engine for PGVERSE.
 * All monetary inputs and outputs are integer paise (1 INR = 100 paise).
 */

export interface ProrationInput {
  monthlyRentPaise: number;
  daysInBillingPeriod: number;
  occupiedDays: number;
}

/** Calculate prorated rent in integer paise using half-up rounding. */
export function calculateProratedRentPaise({
  monthlyRentPaise,
  daysInBillingPeriod,
  occupiedDays,
}: ProrationInput): number {
  if (monthlyRentPaise < 0 || daysInBillingPeriod <= 0 || occupiedDays < 0) {
    throw new RangeError('Invalid proration inputs');
  }
  if (occupiedDays >= daysInBillingPeriod) {
    return monthlyRentPaise;
  }
  return Math.round((monthlyRentPaise * occupiedDays) / daysInBillingPeriod);
}

export interface LateFeeInput {
  outstandingPaise: number;
  daysOverdue: number;
  graceDays: number;
  feeType: 'none' | 'fixed' | 'percent';
  feeValue: number; // paise if fixed, basis points (bps) if percent (100 bps = 1%)
  maxCapPaise?: number | null;
}

/** Calculate late fee in paise respecting grace period and optional cap. */
export function calculateLateFeePaise({
  outstandingPaise,
  daysOverdue,
  graceDays,
  feeType,
  feeValue,
  maxCapPaise,
}: LateFeeInput): number {
  if (outstandingPaise <= 0 || daysOverdue <= graceDays || feeType === 'none' || feeValue <= 0) {
    return 0;
  }
  const rawFee =
    feeType === 'fixed' ? feeValue : Math.round((outstandingPaise * feeValue) / 10_000);

  if (maxCapPaise != null && maxCapPaise >= 0) {
    return Math.min(rawFee, maxCapPaise);
  }
  return rawFee;
}

/** Calculate GST in paise from a taxable subtotal and rate in basis points (e.g., 1200 = 12%). */
export function calculateGstPaise(subtotalPaise: number, gstRateBps: number): number {
  if (subtotalPaise < 0 || gstRateBps < 0) {
    throw new RangeError('Invalid GST inputs');
  }
  return Math.round((subtotalPaise * gstRateBps) / 10_000);
}

export interface DepositSettlementInput {
  depositHeldPaise: number;
  outstandingInvoicesPaise: number;
  damageDeductionsPaise: number;
}

/** Calculate net refundable deposit (positive = refund to resident, negative = balance owed by resident). */
export function calculateDepositSettlement({
  depositHeldPaise,
  outstandingInvoicesPaise,
  damageDeductionsPaise,
}: DepositSettlementInput): {
  totalDeductionsPaise: number;
  netRefundToResidentPaise: number;
  balanceDueFromResidentPaise: number;
} {
  const totalDeductionsPaise = outstandingInvoicesPaise + damageDeductionsPaise;
  const diff = depositHeldPaise - totalDeductionsPaise;
  return {
    totalDeductionsPaise,
    netRefundToResidentPaise: diff > 0 ? diff : 0,
    balanceDueFromResidentPaise: diff < 0 ? Math.abs(diff) : 0,
  };
}
