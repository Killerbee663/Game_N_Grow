import { describe, expect, it } from 'vitest';
import { startingCurrency } from './currency-choice';

describe('startingCurrency', () => {
  it('guesses from the time zone on a first visit', () => {
    expect(startingCurrency(null, 'Asia/Amman')).toBe('JOD');
    expect(startingCurrency(null, 'Asia/Tokyo')).toBe('USD');
    expect(startingCurrency(null, undefined)).toBe('USD');
  });

  it('prefers a stored choice and ignores a stored value that is not a menu currency', () => {
    expect(startingCurrency('GBP', 'Asia/Amman')).toBe('GBP');
    expect(startingCurrency('XYZ', 'Asia/Amman')).toBe('JOD');
  });
});
