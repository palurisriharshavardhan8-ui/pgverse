import { describe, expect, it } from 'vitest';
import { formatINRFromPaise, rupeesToPaise } from '@/lib/currency';
import { formatContractDate, formatDateTimeIST, isValidIndianPinCode, normalizeIndianPhone } from '@/lib/india';

describe('India-first currency utilities', () => {
  it('formats integer paise into Indian Rupee notation', () => {
    expect(formatINRFromPaise(1250000)).toBe('₹12,500');
    expect(formatINRFromPaise(1250050)).toBe('₹12,500.50');
    expect(formatINRFromPaise(10000000, { showDecimals: false })).toBe('₹1,00,000');
  });

  it('converts rupee values to integer paise safely', () => {
    expect(rupeesToPaise(8500)).toBe(850000);
    expect(rupeesToPaise('19.99')).toBe(1999);
    expect(() => rupeesToPaise(Number.NaN)).toThrow(RangeError);
  });
});

describe('India-first phone, PIN, and date utilities', () => {
  it('normalizes valid Indian mobile numbers to E.164', () => {
    expect(normalizeIndianPhone('9876543210')).toBe('+919876543210');
    expect(normalizeIndianPhone('+91 98765-43210')).toBe('+919876543210');
    expect(normalizeIndianPhone('5123456789')).toBeNull();
    expect(normalizeIndianPhone('12345')).toBeNull();
  });

  it('validates 6-digit Indian PIN codes', () => {
    expect(isValidIndianPinCode('500081')).toBe(true);
    expect(isValidIndianPinCode('012345')).toBe(false);
    expect(isValidIndianPinCode('50008')).toBe(false);
  });

  it('formats contractual dates and UTC timestamps in Asia/Kolkata', () => {
    expect(formatContractDate('2026-12-25')).toBe('25 Dec 2026');
    const ist = formatDateTimeIST('2026-12-25T05:30:00.000Z');
    expect(ist).toContain('25 Dec 2026');
    expect(ist.toLowerCase()).toContain('11:00 am');
  });
});
