import { expect, it } from 'vitest';
import { bookingLink, bookingReference } from './booking-link';
import { ageBands, bookingAvailability, bookingBand, calendarDay, eventSlug, offersFor } from './booking-rules';
import { bookingChoice, bookingHref } from './routes';

const catalog = bookingAvailability(undefined);

it('changes eligibility on the selected date, even when the birthday is after the first available day', () => {
  const today = new Date(2025, 11, 27);
  const boundaries = [
    [7, 'tooYoung', '7-9'], [10, '7-9', '10-11'], [12, '10-11', '12-14'],
    [15, '12-14', '15-17'], [18, '15-17', '18-25'], [26, '18-25', 'open-18+'],
  ] as const;
  for (const [age, before, on] of boundaries) {
    const birth = `${2026 - age}-01-04`;
    expect(bookingBand(birth, today, age <= 18 ? 'parent' : 'adult', '2026-01-03')).toBe(before);
    expect(bookingBand(birth, today, age < 18 ? 'parent' : 'adult', '2026-01-04')).toBe(on);
  }
  expect(bookingBand('2008-02-29', today, 'parent', '2026-02-28')).toBe('15-17');
  expect(bookingBand('2008-02-29', today, 'adult', '2026-03-01')).toBe('18-25');
  expect(bookingBand('2010-02-29', today, 'parent', '2026-01-04')).toBe('invalid');
  expect(calendarDay(today, 7)).toBe('2026-01-03');
  for (const day of ['2026-01-02', '2026-02-29', '', '2026-04-31']) {
    expect(bookingBand('2013-01-02', today, 'parent', day)).toBe('invalidDay');
  }
});

it('requires a parent for minors and directs parents of adults to self booking', () => {
  const today = new Date(2026, 5, 1);
  expect(bookingBand('2010-06-01', today, 'adult', '2026-06-08')).toBe('needsParent');
  expect(bookingBand('2009-06-01', today, 'adult', '2026-06-08')).toBe('needsParent');
  expect(bookingBand('2007-06-01', today, 'parent', '2026-06-08')).toBe('needsAdult');
});

it('keeps the chosen program but ignores private, duplicated and unrelated query fields', () => {
  const href = bookingHref('ar', 'structured-group', 'healthy-gaming');
  expect(href).toBe('/ar/book/?format=structured-group&program=healthy-gaming');
  const params = new URL(href, 'https://example.org').searchParams;
  params.set('birth', '2014-01-01');
  expect(bookingChoice(params, catalog)).toEqual({ format: 'structured-group', program: 'healthy-gaming' });
  params.set('format', 'consultation');
  expect(bookingChoice(params, catalog)).toEqual({ format: 'consultation' });
  params.append('format', 'social-club');
  expect(bookingChoice(params, catalog)).toEqual({});
});

it('does not preselect a closed format or silently switch to a different group', () => {
  const calendar = bookingAvailability('screen-12-14');
  const choice = (query: string) => bookingChoice(new URLSearchParams(query), calendar);
  expect(choice('format=consultation')).toEqual({});
  expect(choice('format=structured-group&program=healthy-gaming')).toEqual({});
  expect(choice('format=structured-group&program=gaming-screen-time')).toEqual({
    format: 'structured-group', program: 'gaming-screen-time',
  });
});

it('separates each eligible group and club calendar but shares individual calendars', () => {
  const slugs = new Set<string>();
  for (const band of ageBands) {
    const offer = offersFor(band);
    expect(eventSlug(band, { format: 'consultation' })).toBe('consultation');
    for (const program of offer.programs) {
      expect(eventSlug(band, { format: 'one-on-one', program })).toBe('one-on-one');
      const slug = eventSlug(band, { format: 'structured-group', program });
      expect(slug).toBeTruthy();
      slugs.add(slug!);
    }
    for (const club of offer.socialClubs) {
      const slug = eventSlug(band, { format: 'social-club', club });
      expect(slug).toBeTruthy();
      slugs.add(slug!);
    }
  }
  expect(slugs.size).toBe(17);
  expect(eventSlug('7-9', { format: 'social-club', club: '10-11' })).toBeUndefined();
});

it('allows the open club for either adult band but refuses a closed or ineligible handoff', () => {
  const launch = bookingAvailability('club-open,club-12-14');
  const answers = {
    session: { format: 'social-club', club: 'open-18+' }, booker: 'adult',
    band: '18-25', country: 'US', language: 'en', sessionDay: '2027-01-17',
  } as const;
  expect(launch.clubsFor('18-25')).toEqual(['open-18+']);
  expect(launch.clubsFor('open-18+')).toEqual(['open-18+']);
  expect(launch.formatsFor('15-17')).toEqual([]);
  expect(bookingLink('coach', answers, 'GNG-7K3QXM', launch)).toContain('/coach/club-open?');
  for (const club of ['18-25', '12-14'] as const) {
    expect(() => bookingLink('coach', { ...answers, session: { format: 'social-club', club } }, 'GNG-7K3QXM', launch)).toThrow();
  }
});

it('rejects biased bytes and uses six unambiguous reference characters', () => {
  const draws = [[248, 255, 0, 30, 31, 247], [8, 9, 10, 11, 12, 13]];
  expect(bookingReference(bytes => { bytes.set(draws.shift()!); return bytes; })).toBe('GNG-2Z2ZAB');
});

it('sends only the allowed booking answers, never a date of birth or unrelated data', () => {
  const answers = {
    session: { format: 'structured-group', program: 'healthy-gaming' }, booker: 'parent',
    band: '7-9', country: 'JO', language: 'ar', sessionDay: '2026-12-27', birth: '2018-01-01', name: 'Example',
  } as const;
  const url = new URL(bookingLink('coach', answers, 'GNG-7K3QXM', catalog));
  expect(url.origin + url.pathname).toBe('https://cal.com/coach/healthy-7-9');
  expect(Object.fromEntries(url.searchParams)).toEqual({
    from: '2026-12-27', to: '2026-12-27',
    ageBand: '7-9', country: 'JO', language: 'ar', booker: 'parent', format: 'structured-group',
    program: 'healthy-gaming', reference: 'GNG-7K3QXM', terms: 'true', cancellation: 'true', crisis: 'true', consent: 'true',
  });
});
