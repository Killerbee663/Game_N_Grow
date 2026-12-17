import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { getDictionary } from '../content';
import type { Locale } from '../lib/locale';
import { isPageKey, pageKeys, routeHref, type PageKey, type RouteKey } from '../lib/routes';
import { pageMetadata } from '../lib/seo';
import { staticControls } from '../lib/static-controls';
import { WhatsAppLinks } from './site-footer';
import { Services } from './services';
import { CrisisSupport } from './crisis-support';
import { BookingForm, RoomSide } from './booking-form';
import { BookingPageControls } from './booking-page';
import './arcade/inner.css';

export function pageStaticParams() {
  return pageKeys.map(page => ({ page }));
}

export function routeMetadata(locale: Locale, key: RouteKey) {
  const copy = getDictionary(locale);
  const { title, description } = key === 'home' ? copy.seo : { title: copy.routes[key].title, description: copy.routes[key].lead };
  return pageMetadata({ locale, pathname: routeHref(key, locale), title, description });
}

export function pageKeyOrNotFound(page: string) {
  if (!isPageKey(page)) notFound();
  return page;
}

export function InnerPage({ title, children }: { title: string; children: ReactNode }) {
  return <div className="room-page">
    <RoomSide />
    <article className="room-inner">
      <h1 tabIndex={-1}>{title}</h1>
      {children}
    </article>
  </div>;
}

type PageProps = { locale: Locale; routeKey: PageKey };

export function ContentPage({ locale, routeKey }: PageProps) {
  const { title } = getDictionary(locale).routes[routeKey];
  // In development React still sets up the menu and scroll reveals.
  const controls = process.env.NODE_ENV === 'production' && staticControls(routeHref(routeKey, locale));
  return <InnerPage title={title}>
    <Body locale={locale} routeKey={routeKey} />
    {controls && <script defer src={controls} />}
  </InnerPage>;
}

function Body({ locale, routeKey }: PageProps) {
  const { about, crisis, faq, contactHours, legal, routes, footer, services } = getDictionary(locale);
  const lead = routes[routeKey].lead;
  switch (routeKey) {
    case 'services': return <Services locale={locale} />;
    case 'about': return <>
      {about.paragraphs.map(text => <p key={text}>{text}</p>)}
      {about.testimonials.length > 0 && <section data-reveal="">
        <h2>{about.heading}</h2>
        {about.testimonials.map(({ quote, attribution }) => <figure key={quote}>
          <blockquote>{quote}</blockquote><figcaption>{attribution}</figcaption>
        </figure>)}
      </section>}
      <a href={routeHref('services', locale)} className="solid">{services.overview}</a>
    </>;
    case 'faq': return <>
      <div className="faq-list">{faq.map(({ question, answer }) => <details key={question}>
        <summary>{question}</summary><p>{answer}</p>
      </details>)}</div>
      <a className="text-btn" href={routeHref('crisis', locale)}>{routes.crisis.title}</a>
    </>;
    case 'contact': return <>
      <p>{lead}</p><p>{contactHours}</p><WhatsAppLinks footer={footer} />
    </>;
    case 'privacy':
    case 'terms': return legal[routeKey].length ? legal[routeKey].map((text, i) => <p key={i}>{text}</p>) : <p>{lead}</p>;
    case 'crisis': return <CrisisSupport locale={locale} copy={crisis} />;
    case 'book': return <><p>{lead}</p><BookingForm locale={locale} /><BookingPageControls locale={locale} /></>;
  }
}
