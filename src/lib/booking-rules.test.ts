import { describe, expect, it } from 'vitest';
import { ageRangeFor, bookingAvailability, formatPrice, guessCountry, offersFor, priceFor, priceIn, type Country, type Format, type Price } from './booking-rules';

describe('priceFor', () => {
  it('charges each country its Schedule A price and an unlisted country the US dollar price', () => {
    const schedule: [Country, Format, Price][] = [
      ['GB', 'one-on-one', { currency: 'GBP', amount: 59 }],
      ['AU', 'structured-group', { currency: 'AUD', amount: 99 }],
      ['NZ', 'social-club', { currency: 'NZD', amount: 89 }],
      ['US', 'consultation', { currency: 'USD', amount: 39 }],
      ['NL', 'one-on-one', { currency: 'EUR', amount: 85 }],
      ['FI', 'one-on-one', { currency: 'EUR', amount: 85 }],
      ['JO', 'structured-group', { currency: 'JOD', amount: 40 }],
      ['SA', 'social-club', { currency: 'SAR', amount: 255 }],
      ['QA', 'consultation', { currency: 'QAR', amount: 175 }],
      ['BH', 'structured-group', { currency: 'BHD', amount: 32.5 }],
      ['OM', 'one-on-one', { currency: 'OMR', amount: 40 }],
    ];
    for (const [country, format, price] of schedule) expect(priceFor(country, format)).toEqual(price);
    expect(priceFor('DE', 'one-on-one')).toEqual(priceFor('US', 'one-on-one'));
  });
});

describe('guessCountry', () => {
  it('maps a listed time zone and returns no country for an unlisted one', () => {
    expect(guessCountry('America/Indiana/Indianapolis')).toBe('US');
    expect(guessCountry('Europe/Berlin')).toBeUndefined();
  });
});

describe('bookingAvailability', () => {
  it('limits groups by program and age independently of the shared individual calendar', () => {
    const launch = bookingAvailability('consultation, one-on-one, screen-12-14');
    expect(launch.formatsFor('7-9')).toEqual(['one-on-one', 'consultation']);
    expect(launch.formatsFor('open-18+')).toEqual(['consultation']);
    expect(launch.formatsFor(undefined, 'healthy-gaming')).toEqual(['one-on-one']);
    expect(launch.formatsFor(undefined, 'gaming-screen-time')).toEqual(['one-on-one', 'structured-group']);
    expect(launch.programsFor('12-14', 'structured-group')).toEqual(['gaming-screen-time']);
    expect(launch.programsFor('12-14', 'one-on-one')).toEqual(['gaming-screen-time', 'emotional-regulation', 'healthy-gaming']);
    expect(launch.programsFor('15-17', 'structured-group')).toEqual([]);
  });

  it('distinguishes the full catalog from a closed calendar and rejects ambiguous lists', () => {
    expect(bookingAvailability(undefined).formatsFor()).toEqual(['one-on-one', 'structured-group', 'social-club', 'consultation']);
    expect(bookingAvailability('none').formatsFor()).toEqual([]);
    for (const value of ['', ' ', 'club-open,', 'none,consultation', 'club-open, club-open', 'healthy-7-9,unknown']) {
      expect(() => bookingAvailability(value)).toThrow('NEXT_PUBLIC_CAL_EVENTS');
    }
  });
});

describe('offersFor', () => {
  it('gives 7 to 9 only Healthy Gaming for Life and no social club', () => {
    expect(offersFor('7-9')).toEqual({
      formats: ['one-on-one', 'structured-group', 'consultation'],
      programs: ['healthy-gaming'],
      socialClubs: [],
    });
  });

  it('gives 18 to 25 two Programs and both clubs, and open 18+ only its club', () => {
    expect(offersFor('18-25').programs).toEqual(['gaming-screen-time', 'healthy-gaming']);
    expect(offersFor('18-25').socialClubs).toEqual(['18-25', 'open-18+']);
    expect(offersFor('open-18+')).toEqual({
      formats: ['social-club', 'consultation'],
      programs: [],
      socialClubs: ['open-18+'],
    });
  });
});

describe('ageRangeFor', () => {
  it('derives each Program age range from the bands that list it', () => {
    expect(ageRangeFor('emotional-regulation')).toEqual({ from: 10, to: 17 });
    expect(ageRangeFor('healthy-gaming')).toEqual({ from: 7, to: 25 });
  });
});

describe('formatPrice', () => {
  it('drops zero decimals and keeps half units in English and Arabic', () => {
    for (const locale of ['en', 'ar'] as const) {
      expect(formatPrice(priceIn('JOD', 'one-on-one'), locale)).toMatch(/(^|[^\d.٫])50([^\d.٫]|$)/);
      expect(formatPrice(priceIn('BHD', 'structured-group'), locale)).toMatch(/32[.٫]5/);
    }
  });
});
