import { describe, expect, it } from 'vitest';
import {
  ageBands,
  ageRangeFor,
  formatPrice,
  guessCountry,
  offersFor,
  priceFor,
  priceIn,
  type Country,
  type Format,
  type Price,
} from './booking-rules';

describe('priceFor', () => {
  it.each<[Country, Format, Price]>([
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
  ])('charges %s the Schedule A price for %s', (country, format, price) => {
    expect(priceFor(country, format)).toEqual(price);
  });

  it('charges an unlisted country the US dollar price', () => {
    expect(priceFor('DE', 'one-on-one')).toEqual(priceFor('US', 'one-on-one'));
  });

  it('charges the Netherlands and Finland the same euro prices', () => {
    const formats: Format[] = ['one-on-one', 'structured-group', 'social-club', 'consultation'];
    for (const format of formats) {
      expect(priceFor('NL', format)).toEqual(priceFor('FI', format));
    }
  });
});

describe('guessCountry', () => {
  it.each([
    ['Asia/Amman', 'JO'],
    ['Australia/Perth', 'AU'],
    ['Europe/Helsinki', 'FI'],
    ['Europe/London', 'GB'],
    ['America/Indiana/Indianapolis', 'US'],
  ])('maps %s to %s', (timeZone, country) => {
    expect(guessCountry(timeZone)).toBe(country);
  });

  it.each([['Europe/Berlin'], [''], [undefined]])('returns no country for %j', (timeZone) => {
    expect(guessCountry(timeZone)).toBeUndefined();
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

  it('gives 18 to 25 two Programs and both clubs', () => {
    const offer = offersFor('18-25');
    expect(offer.programs).toEqual(['gaming-screen-time', 'healthy-gaming']);
    expect(offer.socialClubs).toEqual(['18-25', 'open-18+']);
  });

  it('gives open 18+ only its club', () => {
    expect(offersFor('open-18+')).toEqual({
      formats: ['social-club', 'consultation'],
      programs: [],
      socialClubs: ['open-18+'],
    });
  });

  it('gives every Age band a Consultation', () => {
    for (const band of ageBands) {
      expect(offersFor(band).formats).toContain('consultation');
    }
  });
});

describe('ageRangeFor', () => {
  it('derives each Program age range from the bands that list it', () => {
    expect(ageRangeFor('emotional-regulation')).toEqual({ from: 10, to: 17 });
    expect(ageRangeFor('gaming-screen-time')).toEqual({ from: 10, to: 25 });
    expect(ageRangeFor('healthy-gaming')).toEqual({ from: 7, to: 25 });
  });
});

describe('formatPrice', () => {
  it.each(['en', 'ar'] as const)('drops zero decimals and keeps half units in %s', (locale) => {
    const jod = formatPrice(priceIn('JOD', 'one-on-one'), locale);
    const bhd = formatPrice(priceIn('BHD', 'structured-group'), locale);
    expect(jod).toMatch(/(^|[^\d.٫])50([^\d.٫]|$)/);
    expect(bhd).toMatch(/32[.٫]5/);
  });
});
