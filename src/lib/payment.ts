import { paymentStorageKey, referencePattern } from './booking-link';
import { formats, type Currency, type Format } from './booking-rules';
import { countries } from './countries';

export interface Payment {
  reference: string;
  country: string;
  format: Format;
}

function validate(reference: unknown, country: unknown, requested: unknown): Payment | null {
  const format = formats.find(value => value === requested);
  if (!format || typeof reference !== 'string' || !referencePattern.test(reference) ||
      typeof country !== 'string' || !countries.includes(country)) return null;
  return { reference, country, format };
}

/** An email link is self-contained. Never fill gaps in it with a different booking from this tab. */
export function paymentFor(params: URLSearchParams, stored: string | null): Payment | null {
  const format = params.get('format');
  if (params.getAll('format').length > 1) return null;
  if (params.has('ref') || params.has('country')) {
    if (params.getAll('ref').length !== 1 || params.getAll('country').length !== 1) return null;
    return validate(params.get('ref'), params.get('country'), format);
  }
  // The calendar redirects to a fixed URL per format. A bare return can use the full saved tuple.
  if (!stored || [...params.keys()].some(key => key !== 'format')) return null;
  try {
    const data: unknown = JSON.parse(stored);
    if (!data || typeof data !== 'object' || !('reference' in data) || !('country' in data) || !('format' in data)) return null;
    if (format !== null && format !== data.format) return null;
    return validate(data.reference, data.country, data.format);
  } catch {
    return null;
  }
}

export function takePayment(): Payment | null {
  let stored = null;
  try {
    stored = sessionStorage.getItem(paymentStorageKey);
    sessionStorage.removeItem(paymentStorageKey);
  } catch { /* The email link works even when storage is blocked. */ }
  return paymentFor(new URLSearchParams(location.search), stored);
}

type BankField = 'payee' | 'bsb' | 'account' | 'iban' | 'swift' | 'sortCode' | 'routing';
export type BankRow = readonly [BankField, string];

// Replace null with the verified Wise receiving details for that currency only.
export const wiseAccounts: Record<Currency, readonly [BankRow, ...BankRow[]] | null> = {
  GBP: null, AUD: null, NZD: null, USD: null, EUR: null,
  JOD: null, SAR: null, QAR: null, BHD: null, OMR: null,
};
