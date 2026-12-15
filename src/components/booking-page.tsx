'use client';

import { useEffect } from 'react';
import { formats, guessCountry } from '../lib/booking-rules';
import type { Locale } from '../lib/locale';
import { formatParam } from '../lib/routes';
import { setupBooking } from './booking';

/** Home runs the same controls directly, without the client router. */
export function BookingPageControls({ locale }: { locale: Locale }) {
  useEffect(() => {
    const booking = setupBooking(locale);
    const format = new URLSearchParams(location.search).get(formatParam);
    booking.start(formats.find(value => value === format), guessCountry(Intl.DateTimeFormat().resolvedOptions().timeZone));
    return booking.dispose;
  }, [locale]);
  return null;
}
