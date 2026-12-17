/**
 * The booking rules: what each Session costs and who can book what. Pure
 * TypeScript with no React, browser or network dependencies, so the pages,
 * the booking forms and the Wise poller all read the same tables.
 *
 * Prices come from Schedule A of the contract. Country codes are ISO 3166
 * alpha-2 and currency codes are ISO 4217.
 */

import type { Locale } from './locale';

// Formats

export const formats = ['one-on-one', 'structured-group', 'social-club', 'consultation'] as const;

export type Format = (typeof formats)[number];

export function isProgramFormat(format: Format | undefined) {
  return format === 'one-on-one' || format === 'structured-group';
}

/** The Session length shown next to every price, and whether the price is per person. */
export const formatDetails = {
  'one-on-one': { minutes: 50, perPerson: false },
  'structured-group': { minutes: 100, perPerson: true },
  'social-club': { minutes: 100, perPerson: true },
  consultation: { minutes: 25, perPerson: false },
} as const satisfies Record<Format, { minutes: number; perPerson: boolean }>;

// Prices

/** The currency menu, in display order. */
export const currencies = ['GBP', 'AUD', 'NZD', 'USD', 'EUR', 'JOD', 'SAR', 'QAR', 'BHD', 'OMR'] as const;

export type Currency = (typeof currencies)[number];

/** Schedule A, one row per currency. The type requires every Format in every row. */
const priceTable = {
  GBP: { 'one-on-one': 59, 'structured-group': 49, 'social-club': 40, consultation: 25 },
  AUD: { 'one-on-one': 119, 'structured-group': 99, 'social-club': 79, consultation: 49 },
  NZD: { 'one-on-one': 135, 'structured-group': 115, 'social-club': 89, consultation: 59 },
  USD: { 'one-on-one': 99, 'structured-group': 79, 'social-club': 69, consultation: 39 },
  EUR: { 'one-on-one': 85, 'structured-group': 69, 'social-club': 59, consultation: 35 },
  JOD: { 'one-on-one': 50, 'structured-group': 40, 'social-club': 35, consultation: 20 },
  SAR: { 'one-on-one': 375, 'structured-group': 310, 'social-club': 255, consultation: 160 },
  QAR: { 'one-on-one': 450, 'structured-group': 375, 'social-club': 300, consultation: 175 },
  BHD: { 'one-on-one': 39, 'structured-group': 32.5, 'social-club': 27.5, consultation: 17.5 },
  OMR: { 'one-on-one': 40, 'structured-group': 32.5, 'social-club': 27.5, consultation: 17.5 },
} as const satisfies Record<Currency, Record<Format, number>>;

/** The countries with their own prices. Every other country pays in US dollars. */
export const listedCountries = ['GB', 'AU', 'NZ', 'US', 'NL', 'FI', 'JO', 'SA', 'QA', 'BH', 'OM'] as const;

export type ListedCountry = (typeof listedCountries)[number];

const countryCurrency = {
  GB: 'GBP',
  AU: 'AUD',
  NZ: 'NZD',
  US: 'USD',
  NL: 'EUR',
  FI: 'EUR',
  JO: 'JOD',
  SA: 'SAR',
  QA: 'QAR',
  BH: 'BHD',
  OM: 'OMR',
} as const satisfies Record<ListedCountry, Currency>;

/** Any ISO 3166 alpha-2 code. The listed ones autocomplete. */
export type Country = ListedCountry | (string & {});

export interface Price {
  currency: Currency;
  amount: number;
}

function isListedCountry(country: string): country is ListedCountry {
  return Object.hasOwn(countryCurrency, country);
}

/** The currency a Country of residence pays in: its own, or US dollars when it is not listed. */
export function currencyFor(country: Country): Currency {
  return isListedCountry(country) ? countryCurrency[country] : 'USD';
}

/** The price of a Format in a currency, for prices shown after a currency menu choice. */
export function priceIn(currency: Currency, format: Format): Price {
  return { currency, amount: priceTable[currency][format] };
}

/** The price a Booker pays for a Format, set by their Country of residence alone. */
export function priceFor(country: Country, format: Format): Price {
  return priceIn(currencyFor(country), format);
}

/**
 * Formats a price for a page, without decimals when there are none:
 * `JOD 50` and `BHD 32.5`, not `JOD 50.000`.
 */
export function formatPrice({ currency, amount }: Price, locale: Locale): string {
  return priceFormatter(currency, locale).format(amount);
}

export function priceFormatter(currency: Currency, locale: Locale) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

// Country guess

/** Browser time zones of the listed countries. The first match wins. */
const timeZoneCountries: readonly (readonly [RegExp, ListedCountry])[] = [
  [/^Europe\/London$/, 'GB'],
  [/^Australia\//, 'AU'],
  [/^Pacific\/(Auckland|Chatham)$/, 'NZ'],
  [
    /^(America\/(New_York|Detroit|Chicago|Menominee|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak|Indianapolis|Indiana\/\w+|Kentucky\/\w+|North_Dakota\/\w+)|Pacific\/Honolulu)$/,
    'US',
  ],
  [/^Europe\/Amsterdam$/, 'NL'],
  [/^Europe\/(Helsinki|Mariehamn)$/, 'FI'],
  [/^Asia\/Amman$/, 'JO'],
  [/^Asia\/Riyadh$/, 'SA'],
  [/^Asia\/Qatar$/, 'QA'],
  [/^Asia\/Bahrain$/, 'BH'],
  [/^Asia\/Muscat$/, 'OM'],
];

/**
 * Guesses a listed country from a browser time zone, such as the result of
 * `Intl.DateTimeFormat().resolvedOptions().timeZone`. Returns undefined for
 * any other zone, which means US dollar prices.
 */
export function guessCountry(timeZone: string | undefined): ListedCountry | undefined {
  if (!timeZone) {
    return undefined;
  }
  return timeZoneCountries.find(([pattern]) => pattern.test(timeZone))?.[1];
}

// Offers

export const ageBands = ['7-9', '10-11', '12-14', '15-17', '18-25', 'open-18+'] as const;

export type AgeBand = (typeof ageBands)[number];

/** The ages each band covers. The open 18+ band has no upper age. */
const ageBandRanges = {
  '7-9': { from: 7, to: 9 },
  '10-11': { from: 10, to: 11 },
  '12-14': { from: 12, to: 14 },
  '15-17': { from: 15, to: 17 },
  '18-25': { from: 18, to: 25 },
  'open-18+': { from: 18, to: null },
} as const satisfies Record<AgeBand, AgeRange>;

export interface AgeRange {
  from: number;
  /** Null when the range has no upper age. */
  to: number | null;
}

export type Booker = 'adult' | 'parent';

/** Use local calendar days, not elapsed hours or the UTC date of the visitor. */
export function calendarDay(today: Date, offset = 0) {
  return new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() + offset)).toISOString().slice(0, 10);
}

export const minimumNoticeDays = 7;

function validDay(day: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day.startsWith('0000')) return false;
  const date = new Date(`${day}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day;
}

/** A 29 February birthday advances on 1 March in non-leap years. */
export function bookingBand(birth: string, today: Date, booker: Booker, sessionDay: string) {
  if (!validDay(birth) || birth > calendarDay(today)) return 'invalid';
  if (!validDay(sessionDay) || sessionDay < calendarDay(today, minimumNoticeDays)) return 'invalidDay';
  const beforeBirthday = sessionDay.slice(5) < birth.slice(5);
  const age = Number(sessionDay.slice(0, 4)) - Number(birth.slice(0, 4)) - Number(beforeBirthday);
  if (age < 7) return 'tooYoung';
  if (age < 18 && booker === 'adult') return 'needsParent';
  if (age >= 18 && booker === 'parent') return 'needsAdult';
  return ageBands.find(band => age <= (ageBandRanges[band].to ?? Infinity))!;
}

/** Program slugs, the same in both route trees. */
export const programs = ['gaming-screen-time', 'emotional-regulation', 'healthy-gaming'] as const;

export type Program = (typeof programs)[number];

/** Each social club is named after the Age band it serves. */
export type SocialClub = Exclude<AgeBand, '7-9'>;

/**
 * Which Programs (one-on-one and structured group) and social clubs each
 * Age band can book. A Consultation is open to every band.
 */
const offerTable = {
  '7-9': { programs: ['healthy-gaming'], socialClubs: [] },
  '10-11': { programs, socialClubs: ['10-11'] },
  '12-14': { programs, socialClubs: ['12-14'] },
  '15-17': { programs, socialClubs: ['15-17'] },
  '18-25': { programs: ['gaming-screen-time', 'healthy-gaming'], socialClubs: ['18-25', 'open-18+'] },
  'open-18+': { programs: [], socialClubs: ['open-18+'] },
} as const satisfies Record<AgeBand, { programs: readonly Program[]; socialClubs: readonly SocialClub[] }>;

export interface Offer {
  formats: readonly Format[];
  programs: readonly Program[];
  socialClubs: readonly SocialClub[];
}

/** What one Age band can book. Its Formats follow from its Programs and social clubs. */
export function offersFor(band: AgeBand): Offer {
  const { programs: bandPrograms, socialClubs } = offerTable[band];
  return {
    formats: formats.filter((format) => {
      switch (format) {
        case 'one-on-one':
        case 'structured-group':
          return bandPrograms.length > 0;
        case 'social-club':
          return socialClubs.length > 0;
        case 'consultation':
          return true;
      }
    }),
    programs: bandPrograms,
    socialClubs,
  };
}

export type Session =
  | { format: 'one-on-one' | 'structured-group'; program: Program }
  | { format: 'social-club'; club: SocialClub }
  | { format: 'consultation' };

// Replace these provisional slugs when the coach connects the calendar.
const events = {
  'one-on-one': 'one-on-one',
  consultation: 'consultation',
  'social-club': {
    '10-11': 'club-10-11', '12-14': 'club-12-14', '15-17': 'club-15-17',
    '18-25': 'club-18-25', 'open-18+': 'club-open',
  } as const satisfies Record<SocialClub, string>,
  'structured-group': {
    '7-9': { 'healthy-gaming': 'healthy-7-9' },
    '10-11': { 'healthy-gaming': 'healthy-10-11', 'gaming-screen-time': 'screen-10-11', 'emotional-regulation': 'emotions-10-11' },
    '12-14': { 'healthy-gaming': 'healthy-12-14', 'gaming-screen-time': 'screen-12-14', 'emotional-regulation': 'emotions-12-14' },
    '15-17': { 'healthy-gaming': 'healthy-15-17', 'gaming-screen-time': 'screen-15-17', 'emotional-regulation': 'emotions-15-17' },
    '18-25': { 'healthy-gaming': 'healthy-18-25', 'gaming-screen-time': 'screen-18-25' },
    'open-18+': {},
  } as const satisfies { [B in AgeBand]: Record<typeof offerTable[B]['programs'][number], string> },
} as const;

const slugs = [events.consultation, events['one-on-one'], ...Object.values(events['social-club']),
  ...Object.values(events['structured-group']).flatMap(group => Object.values(group))];

/** An omitted list keeps the full catalog. Only an explicit `none` closes it. */
export function bookingAvailability(raw: string | undefined) {
  const requested = raw === undefined ? slugs : raw.trim() === 'none' ? [] : raw.split(',').map(value => value.trim());
  const enabled = new Set<string>(requested);
  if (enabled.size !== requested.length || requested.some(value => !slugs.some(slug => slug === value))) {
    throw Error('NEXT_PUBLIC_CAL_EVENTS must be none or a comma-separated list of unique calendar event slugs.');
  }
  function destination(band: AgeBand, session: Session) {
    const slug = eventSlug(band, session);
    return slug && enabled.has(slug) ? slug : undefined;
  }
  function programsFor(band: AgeBand, format: 'one-on-one' | 'structured-group') {
    return programs.filter(program => destination(band, { format, program }));
  }
  function clubsFor(band: AgeBand) {
    return offersFor(band).socialClubs.filter(club => destination(band, { format: 'social-club', club }));
  }
  function formatsFor(band?: AgeBand, program?: Program) {
    const bands = band ? [band] : ageBands;
    return formats.filter(format => bands.some(age => {
      if (format === 'consultation') return !program && enabled.has(events.consultation);
      if (format === 'social-club') return !program && clubsFor(age).length > 0;
      const available = programsFor(age, format);
      return program ? available.includes(program) : available.length > 0;
    }));
  }
  return { formatsFor, programsFor, clubsFor, destination, fullCatalog: enabled.size === slugs.length };
}

export const availability = bookingAvailability(process.env.NEXT_PUBLIC_CAL_EVENTS);

export function eventSlug(band: AgeBand, session: Session): string | undefined {
  const offer = offersFor(band);
  if (session.format === 'social-club') {
    return offer.socialClubs.includes(session.club) ? events['social-club'][session.club] : undefined;
  }
  if (session.format === 'consultation') return events.consultation;
  if (!offer.programs.includes(session.program)) return undefined;
  if (session.format === 'one-on-one') return events['one-on-one'];
  const groups: Partial<Record<Program, string>> = events['structured-group'][band];
  return groups[session.program];
}

/** The ages a Program covers, derived from the bands that offer it, such as 10 to 17. */
export function ageRangeFor(program: Program): AgeRange {
  const ranges = ageBands
    .filter((band) => offersFor(band).programs.includes(program))
    .map((band) => ageBandRanges[band]);
  return {
    from: Math.min(...ranges.map((range) => range.from)),
    to: ranges.some((range) => range.to === null)
      ? null
      : Math.max(...ranges.map((range) => range.to ?? 0)),
  };
}
