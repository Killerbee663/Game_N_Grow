import type { Dictionary } from '../content/en';
import type { Locale } from '../lib/locale';
import { routeHref, type RouteKey } from '../lib/routes';

/** The header's page links in order. Book a Session is separate because it is styled as a button. */
const headerKeys = ['home', 'services', 'about', 'faq', 'contact'] as const satisfies readonly (RouteKey &
  keyof Dictionary['nav'])[];

export interface NavItem {
  key: RouteKey;
  href: string;
  label: string;
}

/** The header links for one language, with resolved hrefs and labels. */
export function headerNavItems(locale: Locale, nav: Dictionary['nav']): NavItem[] {
  return headerKeys.map((key) => ({ key, href: routeHref(key, locale), label: nav[key] }));
}
