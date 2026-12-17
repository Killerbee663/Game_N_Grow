import { currencies, currencyFor, guessCountry, type Currency } from '../lib/booking-rules';

/**
 * The currency the site shows prices in. A choice from the currency menu wins; otherwise the site
 * guesses from the browser time zone. Only an explicit choice is stored. Blocked storage (private
 * browsing, blocked site data) keeps the choice for the current page only.
 */

const storageKey = 'gamengrow.currency';

function isCurrency(value: unknown): value is Currency {
  return currencies.some((currency) => currency === value);
}

/** The currency to start from: a valid stored choice, or the time zone guess, or US dollars. */
export function startingCurrency(stored: string | null, timeZone: string | undefined): Currency {
  if (isCurrency(stored)) return stored;
  const country = guessCountry(timeZone);
  return country ? currencyFor(country) : 'USD';
}

function readStored(): string | null {
  try {
    return localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

let current: Currency | undefined;
const listeners = new Set<() => void>();

function refreshCurrency() {
  const stored = readStored();
  if (isCurrency(stored) && stored !== current) {
    current = stored;
    for (const listener of listeners) listener();
  }
}

/** Shared by the static Home controller and the hydrated Services pages. */
export function subscribeCurrency(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('pageshow', refreshCurrency);
  window.addEventListener('storage', refreshCurrency);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      window.removeEventListener('pageshow', refreshCurrency);
      window.removeEventListener('storage', refreshCurrency);
    }
  };
}

export function displayCurrency(): Currency {
  return (current ??= startingCurrency(readStored(), Intl.DateTimeFormat().resolvedOptions().timeZone));
}

/** Shows prices in a currency and remembers it when storage allows. */
export function chooseCurrency(currency: Currency): void {
  current = currency;
  try {
    localStorage.setItem(storageKey, currency);
  } catch {
    // Blocked storage: the choice lasts until the page unloads.
  }
  for (const listener of listeners) listener();
}
