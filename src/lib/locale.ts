/**
 * Locale routing for the two route trees: English at `/` (the default
 * everywhere) and Arabic at `/ar/`. This module has no dependencies and
 * touches no components or routes; callers wire these helpers into the
 * layout and the language switcher.
 */

export type Locale = 'en' | 'ar';

export const defaultLocale: Locale = 'en';

/** The single route segment that marks the Arabic tree. */
const arabicSegment = 'ar';

function hasArabicRoot(core: string): boolean {
  return core === `/${arabicSegment}` || core.startsWith(`/${arabicSegment}/`);
}

/**
 * Rewrites a root-relative pathname between the English and Arabic route
 * trees: `localizePath('/services', 'ar')` is `/ar/services`, and
 * `localizePath('/ar/services', 'en')` is `/services`.
 *
 * - English is the default tree, so an English path never gains a segment.
 * - Only the exact `ar` segment counts: `/archive` stays an English route.
 * - A trailing slash is meaningful on real pages and survives the switch:
 *   `/services/` becomes `/ar/services/` and back.
 * - The root forms are canonical: `/`, `/ar` and `/ar/` all map to `/`
 *   (English) or `/ar/` (Arabic), so repeated calls are stable.
 * - Separator runs are collapsed and backslashes become slashes, so a
 *   malformed pathname such as `/ar//services` is treated as
 *   `/ar/services` and every output starts with exactly one `/`: callers
 *   can pass an observed `location.pathname` without the result ever
 *   turning protocol-relative.
 * - Search strings and hashes are the caller's job; the prepaint script
 *   below shows how to reattach them.
 */
export function localizePath(pathname: string, locale: Locale): string {
  const raw = pathname === '' ? '/' : pathname;
  if (!raw.startsWith('/')) {
    return raw; // only root-relative paths are localized
  }
  const trailingSlash = raw.length > 1 && /[\\/]$/.test(raw);
  const core = raw.replace(/[\\/]+/g, '/').replace(/\/$/, ''); // '' for the root
  const alreadyArabic = hasArabicRoot(core);

  if (locale === 'ar') {
    if (core === '') {
      return `/${arabicSegment}/`;
    }
    if (alreadyArabic) {
      // `/ar` normalizes to the canonical home `/ar/`; longer paths keep
      // their shape.
      return core === `/${arabicSegment}`
        ? `/${arabicSegment}/`
        : `${core}${trailingSlash ? '/' : ''}`;
    }
    return `/${arabicSegment}${core}${trailingSlash ? '/' : ''}`;
  }

  if (!alreadyArabic) {
    return core === '' ? '/' : `${core}${trailingSlash ? '/' : ''}`;
  }
  const bare = core.slice(arabicSegment.length + 1); // '' or '/services'
  return bare === '' ? '/' : `${bare}${trailingSlash ? '/' : ''}`;
}

/**
 * Storage key for the remembered language choice. Only the prepaint script
 * reads and writes it. Blocked storage (private browsing, blocked site data)
 * means the choice applies to the current page only.
 */
export const localeStorageKey = 'gamengrow.locale';

/**
 * Query parameter that carries an explicit language choice, such as
 * `/about/?lang=en`. The switcher adds it so a link opened in a new tab, by
 * middle-click or the context menu where no click handler runs, still
 * records the choice: the prepaint script stores it and drops the parameter.
 */
export const localeParam = 'lang';

/**
 * Inline prepaint script for every page. The root layouts inject it in the
 * head so a returning Arabic reader is redirected before first paint, with no
 * flash of English.
 *
 * The script:
 * - first honors an explicit choice in the {@link localeParam} query
 *   parameter: it stores the choice, removes the parameter with
 *   `history.replaceState`, and stops, so a switch opened in a new tab is
 *   never overridden by the remembered choice;
 * - leaves Arabic routes (`/ar`, `/ar/...`) alone, so it never bounces a
 *   visitor away from the page they chose;
 * - reads the remembered choice behind try/catch and redirects only when it
 *   is `ar`; blocked or empty storage means no redirect;
 * - collapses separator runs the same way {@link localizePath} does, keeps
 *   the current path (with its trailing slash), search and hash, and uses
 *   `location.replace` so the English page never enters history.
 */
export const prepaintLocaleScript = `
(function () {
  var params = new URLSearchParams(location.search);
  var chosen = params.get(${JSON.stringify(localeParam)});
  if (chosen === 'en' || chosen === 'ar') {
    try {
      localStorage.setItem(${JSON.stringify(localeStorageKey)}, chosen);
    } catch (e) {}
    params.delete(${JSON.stringify(localeParam)});
    var query = params.toString();
    history.replaceState(history.state, '', location.pathname + (query ? '?' + query : '') + location.hash);
    return;
  }
  var path = location.pathname;
  if (path === '/ar' || path.indexOf('/ar/') === 0) return;
  var remembered;
  try {
    remembered = localStorage.getItem(${JSON.stringify(localeStorageKey)});
  } catch (e) {
    return;
  }
  if (remembered !== 'ar') return;
  var collapsed = path.replace(/[\\\\/]+/g, '/');
  var core = collapsed.replace(/\\/+$/, '');
  var target = '/ar' + core;
  if (core === '' || collapsed !== core) target += '/';
  location.replace(target + location.search + location.hash);
})();
`;
