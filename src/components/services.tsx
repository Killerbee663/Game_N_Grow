import { notFound } from 'next/navigation';
import { getDictionary } from '../content';
import { ageBands, ageRangeFor, availability, formats, offersFor, programs, type Program } from '../lib/booking-rules';
import type { Locale } from '../lib/locale';
import { bookingHref, howItWorksId, programHref, routeHref } from '../lib/routes';
import { pageMetadata } from '../lib/seo';
import { CurrencyMenu, Price } from './price';

export function programStaticParams() {
  return programs.map(program => ({ program }));
}

export function programOrNotFound(slug: string) {
  const program = programs.find(value => value === slug);
  if (!program) notFound();
  return program;
}

export function programMetadata(locale: Locale, program: Program) {
  const { title, lead } = getDictionary(locale).programs[program];
  return pageMetadata({ locale, pathname: programHref(program, locale), title, description: lead });
}

function range(program: Program, locale: Locale) {
  const { from, to } = ageRangeFor(program);
  return getDictionary(locale).services.ages.replace('{from}', String(from)).replace('{to}', String(to));
}

export function Services({ locale, program }: { locale: Locale; program?: Program }) {
  const copy = getDictionary(locale);
  const { how } = copy.home.panels;
  const { services } = copy;
  const bands = ageBands.filter(band => program && offersFor(band).programs.includes(program));
  const rates = program ? formats.filter(format => format === 'one-on-one' || format === 'structured-group') : formats;
  const bookable = availability.formatsFor(undefined, program);

  return <>
    {program ? <>
      <strong className="ages">{range(program, locale)}</strong>
      <p>{copy.programs[program].lead}</p>
      <h2>{services.bands}</h2>
      <ul className="bands">{bands.map(band => <li key={band}>{copy.ageBands[band]}</li>)}</ul>
    </> : <>
      <p>{copy.routes.services.lead}</p>
      <h2>{services.programs}</h2>
      <ul className="programs">{programs.map(slug => <li key={slug}>
        <a href={programHref(slug, locale)}><span>{copy.programs[slug].title}</span>
          <span className="ages">{range(slug, locale)}</span>
          <svg className="icon forward" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>
        </a>
      </li>)}</ul>
    </>}
    <section data-reveal="" className="rates">
      <h2>{services.prices}</h2>
      <CurrencyMenu locale={locale} copy={copy.price} />
      <ul>{rates.map(format => <li key={format}>
        <h3>{copy.formats[format].name}</h3>
        <Price locale={locale} format={format} copy={copy.price} className="amount" />
        <p>{copy.formats[format].summary}</p>
        {bookable.includes(format) && <a className="text-btn" href={bookingHref(locale, format, program)}>{copy.nav.book}<span className="sr-only"> {copy.formats[format].name}</span></a>}
      </li>)}</ul>
    </section>
    {program ? <a className="solid" href={routeHref('services', locale)}>{services.overview}</a> : <>
      <p>{services.social}</p>
      <section id={howItWorksId} data-reveal="">
        <h2>{how.title}</h2>
        <ol className="thread how-list">{how.points.map(({ title, body }) => <li key={title}>
          <strong>{title}</strong><span>{body}</span>
        </li>)}</ol>
      </section>
    </>}
  </>;
}
