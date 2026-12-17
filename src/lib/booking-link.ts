import { availability, type AgeBand, type Booker, type Session } from './booking-rules';
import type { Locale } from './locale';

const alphabet = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const paymentStorageKey = 'gamengrow.payment';
export const referencePattern = new RegExp(`^GNG-[${alphabet}]{6}$`);

export function bookingReference(random = (bytes: Uint8Array) => crypto.getRandomValues(bytes)) {
  let code = '';
  const bytes = new Uint8Array(6);
  while (code.length < 6) {
    random(bytes);
    for (const byte of bytes) {
      // Discard the partial last set to give every character the same chance.
      if (byte < 248) code += alphabet[byte % alphabet.length];
      if (code.length === 6) break;
    }
  }
  return `GNG-${code}`;
}

export interface Booking {
  sessionDay: string;
  band: AgeBand;
  booker: Booker;
  session: Session;
  country: string;
  language: Locale;
}

/** Called only after required agreements pass validation. Never serialize the form. */
export function bookingLink(account: string, booking: Booking, reference: string, calendar = availability) {
  const { band, booker, country, language, session, sessionDay } = booking;
  const slug = calendar.destination(band, session);
  if (!account || !slug) throw Error('Missing calendar event');
  const url = new URL(`https://cal.com/${account}/${slug}`);
  url.search = new URLSearchParams({
    // Cal.com month view accepts inclusive limits in the visitor's time zone.
    from: sessionDay, to: sessionDay,
    ageBand: band, format: session.format, country, language, reference, booker,
    ...('program' in session ? { program: session.program } : {}),
    ...(booker === 'parent' ? { consent: 'true' } : {}),
    terms: 'true', cancellation: 'true', crisis: 'true',
  }).toString();
  return url.href;
}
