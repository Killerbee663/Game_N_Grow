import { localizePath, type Locale } from './locale';

/**
 * The route registry. Every page below the home page is one route segment,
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

/** The id of the "How it works" section on the Services overview, where the first Home step lands. */
export const howItWorksId = 'how-it-works';

/** Every English path, for the sitemap. */
export const englishPaths: readonly string[] = ['/', ...pageKeys.map(englishPath)];
