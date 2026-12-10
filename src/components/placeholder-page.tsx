import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDictionary } from '../content';
import type { Locale } from '../lib/locale';
import { isPageKey, pageKeys, routeHref, type RouteKey } from '../lib/routes';
import { pageMetadata } from '../lib/seo';

/**
 * Title-and-lead placeholder pages for every route until the page content spec lands. The route
 * files in each tree re-export these helpers with their locale.
 */
export function placeholderStaticParams(): { page: string }[] {
  return pageKeys.map((page) => ({ page }));
}

export function placeholderMetadata(locale: Locale, key: RouteKey): Metadata {
  const copy = getDictionary(locale);
  const title = key === 'home' ? copy.seo.title : copy.routes[key].title;
  const description = key === 'home' ? copy.seo.description : copy.routes[key].lead;
  return pageMetadata({ locale, pathname: routeHref(key, locale), title, description });
}

/** Narrows a `[page]` segment to a registry key, or renders the 404 page. */
export function pageKeyOrNotFound(page: string): RouteKey {
  if (!isPageKey(page)) notFound();
  return page;
}

export function PlaceholderPage({ locale, routeKey }: { locale: Locale; routeKey: RouteKey }) {
  const { title, lead } = getDictionary(locale).routes[routeKey];
  return (
    <div className="mx-auto max-w-3xl px-[clamp(16px,5vw,64px)] py-16">
      {/* Focusable so the doorway walk can land focus here on the Booking page. */}
      <h1 tabIndex={-1} className="font-display text-5xl tracking-[.01em] text-white ar:font-extrabold ar:tracking-normal">
        {title}
      </h1>
      <p className="mt-4 text-lg text-mist-2">{lead}</p>
    </div>
  );
}
