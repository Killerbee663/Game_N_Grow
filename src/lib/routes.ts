import { availability, isProgramFormat, programs, type Format, type Program } from './booking-rules';
import { localizePath, type Locale } from './locale';

/**
 * The route registry. Top-level pages use one route segment,
 * the same in both trees: `/about/` in English and `/ar/about/` in Arabic.
 * The dictionaries key their route copy by {@link RouteKey}, so adding a page
 * here fails the type check until both languages have its title and lead.
 */
export const pageKeys = [
  'services',
  'about',
  'faq',
  'contact',
  'book',
  'privacy',
  'terms',
  'crisis',
] as const;

export type PageKey = (typeof pageKeys)[number];
export type RouteKey = 'home' | PageKey;

export function isPageKey(value: string): value is PageKey {
  return pageKeys.some((key) => key === value);
}

/** The English path of a route, with the trailing slash the static export serves. */
export function englishPath(key: RouteKey): string {
  return key === 'home' ? '/' : `/${key}/`;
}

/** The path of a route in one language, for links. */
export function routeHref(key: RouteKey, locale: Locale): string {
  return localizePath(englishPath(key), locale);
}

/** The id of the "How it works" section on the Services overview. */
export const howItWorksId = 'how-it-works';

export interface BookingChoice {
  format?: Format;
  program?: Program;
}

/** These are the only public form choices carried across page or language changes. */
export function bookingChoice(params: URLSearchParams, calendar = availability): BookingChoice {
  const format = calendar.formatsFor().find(value => value === params.get('format'));
  if (!format || params.getAll('format').length !== 1) return {};
  if (isProgramFormat(format) && params.getAll('program').length === 1) {
    const program = programs.find(value => value === params.get('program'));
    if (program) return calendar.formatsFor(undefined, program).includes(format) ? { format, program } : {};
  }
  return { format };
}

/** The Booking page, with the picked Format when there is one: `/book/?format=social-club`. */
export function bookingHref(locale: Locale, format?: Format | null, program?: Program): string {
  const href = routeHref('book', locale);
  if (!format) return href;
  const includeProgram = program && isProgramFormat(format);
  return `${href}?format=${format}${includeProgram ? `&program=${program}` : ''}`;
}

/** Back can reload the document in the other locale. Keep only public choices in its URL. */
export function rememberBookingChoice(href: string) {
  const search = new URL(href, location.origin).search;
  if (search !== location.search) history.replaceState(history.state, '', location.pathname + search + location.hash);
}

export function programHref(program: Program, locale: Locale) {
  return `${routeHref('services', locale)}${program}/`;
}

/** Every English path, for the sitemap. */
export const englishPaths = ['/', ...pageKeys.map(englishPath), ...programs.map(program => programHref(program, 'en'))];
