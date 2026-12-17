import { expect, it } from 'vitest';
import { paymentFor } from './payment';

const booking = { reference: 'GNG-7K3QXM', country: 'AU', format: 'one-on-one' };
const saved = JSON.stringify(booking);

it('uses the saved booking only for a compatible calendar return', () => {
  const redirect = new URLSearchParams('format=one-on-one');
  expect(paymentFor(redirect, saved)).toEqual(booking);
  expect(paymentFor(new URLSearchParams(), saved)).toBeNull();
  expect(paymentFor(new URLSearchParams('format=one-on-one&extra=1'), saved)).toBeNull();
  expect(paymentFor(new URLSearchParams('format=one-on-one&format=one-on-one'), saved)).toBeNull();
  expect(paymentFor(new URLSearchParams('format=consultation'), saved)).toBeNull();
  expect(paymentFor(redirect, null)).toBeNull();
  expect(paymentFor(redirect, '{')).toBeNull();
  expect(paymentFor(redirect, JSON.stringify({ ...booking, country: 'ZZ' }))).toBeNull();
});

it('takes a complete email link over tab data without mixing bookings or accepting ambiguous values', () => {
  const link = 'ref=GNG-2Z2ZAB&country=CA&format=social-club';
  expect(paymentFor(new URLSearchParams(link), saved)).toEqual({
    reference: 'GNG-2Z2ZAB', country: 'CA', format: 'social-club',
  });
  for (const invalid of [link.replace('CA', 'ZZ'), link.replace('2Z2ZAB', '012OIL'), link.replace('social-club', 'group'),
    'country=AU&format=one-on-one', 'ref=GNG-7K3QXM&format=one-on-one', `${link}&ref=GNG-7K3QXM`, `${link}&format=consultation`]) {
    expect(paymentFor(new URLSearchParams(invalid), saved)).toBeNull();
  }
});
