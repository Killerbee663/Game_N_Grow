import { getDictionary } from '../content';
import { availability } from '../lib/booking-rules';
import type { Locale } from '../lib/locale';

/** The standard first step names every format, including the intro. */
export function BookingSteps({ locale }: { locale: Locale }) {
  const copy = getDictionary(locale);
  const { how, formats } = copy.home.panels;
  const available = availability.formatsFor();
  const points = availability.fullCatalog ? how.points : [
    available.length ? { title: formats.title, body: available.map(format => copy.formats[format].name).join(' · ') }
      : { title: copy.nav.book, body: copy.booking.pending },
    ...how.points.slice(1),
  ];
  return <ol className="thread how-list">{points.map(({ title, body }) => <li key={title}>
    <strong>{title}</strong><span>{body}</span>
  </li>)}</ol>;
}
