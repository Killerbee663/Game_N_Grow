'use client';

import { useEffect } from 'react';
import type { Locale } from '../lib/locale';
import { bookingChoice } from '../lib/routes';
import { setupBooking } from './booking';

/** Home runs the same controls directly, without the client router. */
export function BookingPageControls({ locale }: { locale: Locale }) {
  useEffect(() => {
    const booking = setupBooking(locale);
    booking?.start(bookingChoice(new URLSearchParams(location.search)));
    return booking?.dispose;
  }, [locale]);
  return null;
}
