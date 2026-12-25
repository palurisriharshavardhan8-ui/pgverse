/**
 * India-first currency utilities.
 * All monetary amounts are stored as integer paise (1 INR = 100 paise).
 */

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** Format integer paise into Indian Rupee display string (e.g., 1250000 -> "₹12,500.00"). */
export function formatINRFromPaise(paise: number, options?: { showDecimals?: boolean }): string {
  if (!Number.isFinite(paise)) {
    throw new RangeError('Monetary amount in paise must be a finite number');
  }
  const rupees = paise / 100;
  const showDecimals = options?.showDecimals ?? paise % 100 !== 0;
  return showDecimals ? inrFormatter.format(rupees) : inrWholeFormatter.format(rupees);
}

/** Convert a rupee input (number or numeric string) into integer paise safely. */
export function rupeesToPaise(rupees: number | string): number {
  const parsed = typeof rupees === 'string' ? Number(rupees.trim()) : rupees;
  if (!Number.isFinite(parsed)) {
    throw new RangeError('Rupee amount must be a finite number');
  }
  return Math.round(parsed * 100);
}
