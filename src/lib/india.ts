/**
 * India-first date/time and phone validation utilities.
 * Timestamps are stored in UTC and displayed in Asia/Kolkata by default.
 */

export const DEFAULT_TIMEZONE = 'Asia/Kolkata';

/** Format an ISO UTC timestamp string in the property's timezone (default Asia/Kolkata). */
export function formatDateTimeIST(
  isoUtc: string | Date,
  timeZone: string = DEFAULT_TIMEZONE,
): string {
  const date = typeof isoUtc === 'string' ? new Date(isoUtc) : isoUtc;
  if (Number.isNaN(date.getTime())) {
    return 'Invalid date';
  }
  return new Intl.DateTimeFormat('en-IN', {
    timeZone,
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

/** Format a contractual calendar date (YYYY-MM-DD) in Indian DD MMM YYYY format. */
export function formatContractDate(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return dateStr;
  }
  const [year, month, day] = parts as [number, number, number];
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  }).format(date);
}

const INDIAN_MOBILE_REGEX = /^(\+91)?[6-9]\d{9}$/;
const PIN_CODE_REGEX = /^[1-9]\d{5}$/;

/** Normalize an Indian 10-digit or +91 mobile number to E.164 (+91XXXXXXXXXX). */
export function normalizeIndianPhone(input: string): string | null {
  const cleaned = input.replace(/[\s\-()]/g, '');
  if (!INDIAN_MOBILE_REGEX.test(cleaned)) {
    return null;
  }
  return cleaned.startsWith('+91') ? cleaned : `+91${cleaned}`;
}

/** Validate a 6-digit Indian PIN code. */
export function isValidIndianPinCode(pin: string): boolean {
  return PIN_CODE_REGEX.test(pin.trim());
}
