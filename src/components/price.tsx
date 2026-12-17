'use client';

import { useId, useSyncExternalStore } from 'react';
import type { Dictionary } from '../content/en';
import { currencies, formatDetails, formatPrice, priceIn, type Currency, type Format } from '../lib/booking-rules';
import type { Locale } from '../lib/locale';
import { chooseCurrency, displayCurrency, subscribeCurrency } from './currency-choice';

type PriceCopy = Dictionary['price'];

function useCurrency(): Currency | undefined {
  return useSyncExternalStore(subscribeCurrency, displayCurrency, () => undefined);
}

/**
 * The price of one Format in the visitor's currency, with the Session length and, for group
 * Formats, "per person": `JOD 40 per person · 100 minutes`. It renders inline, so it can sit
 * inside a label. The static HTML has no currency
 * yet, so the price stays hidden until hydration instead of flashing US dollars.
 *
 * `currency` overrides the visitor's currency, for prices set by a chosen Country of residence.
 */
export function Price({
  format,
  locale,
  copy,
  currency: chosen,
  className,
}: {
  format: Format;
  locale: Locale;
  copy: PriceCopy;
  currency?: Currency;
  className?: string;
}) {
  const visitorCurrency = useCurrency();
  const currency = chosen ?? visitorCurrency;
  const { minutes, perPerson } = formatDetails[format];
  const length = new Intl.NumberFormat(locale, { style: 'unit', unit: 'minute', unitDisplay: 'long' }).format(minutes);

  return (
    <span className={className}>
      <span className={currency ? undefined : 'invisible'}>
        {/* Isolated, so in Arabic a Latin symbol such as US$ never joins the length that follows. */}
        <bdi className="font-bold">{formatPrice(priceIn(currency ?? 'USD', format), locale)}</bdi>
        {perPerson && ` ${copy.perPerson}`}
      </span>
      {` · ${length}`}
    </span>
  );
}

/**
 * The currency menu and the tax line under it. A choice applies to every price on the page at once
 * and is remembered on the next visit when storage allows.
 */
export function CurrencyMenu({ locale, copy, className }: { locale: Locale; copy: PriceCopy; className?: string }) {
  const currency = useCurrency();
  const id = useId();
  const names = new Intl.DisplayNames(locale, { type: 'currency' });

  return (
    <div className={className}>
      <label htmlFor={id} className="me-2 font-bold">
        {copy.currencyMenu}
      </label>
      <select
        id={id}
        aria-describedby={`${id}-tax`}
        value={currency ?? ''}
        disabled={!currency}
        onChange={(event) => {
          const chosen = currencies.find((code) => code === event.target.value);
          if (chosen) chooseCurrency(chosen);
        }}
        className="min-h-11 cursor-pointer rounded-lg border-[1.5px] border-teal/60 bg-deep px-3 text-mist disabled:invisible"
      >
        {currencies.map((code) => (
          <option key={code} value={code}>
            {`${names.of(code)} (${code})`}
          </option>
        ))}
      </select>
      <p id={`${id}-tax`} className="mt-2 text-sm text-mist-2">
        {copy.residenceNote} {copy.taxNote}
      </p>
    </div>
  );
}
