'use client';

import { usePathname } from 'next/navigation';
import { localeParam, localizePath, type Locale } from '../lib/locale';

const otherLocale = { en: 'ar', ar: 'en' } as const satisfies Record<Locale, Locale>;

/**
 * Links to the current page in the other language. The link carries the choice
 * in its query, and the prepaint script on the destination stores it, so the
 * choice is remembered however the link is opened, including in a new tab.
 * `label` names the other language in that language.
 */
export function LanguageSwitch({
  locale,
  label,
  description,
  className,
}: {
  locale: Locale;
  label: string;
  description: string;
  className?: string;
}) {
  const target = otherLocale[locale];
  const path = localizePath(usePathname(), target);
  // The static export serves every page at a trailing-slash path.
  const href = `${path.endsWith('/') ? path : `${path}/`}?${localeParam}=${target}`;

  return (
    // A plain link: the two trees have separate root layouts, so switching is a full page load anyway.
    // The accessible name keeps the visible label, so voice control users can say what they see.
    <a href={href} hrefLang={target} className={className} data-lang-link="">
      <svg className="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h18M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 12a4 9 0 1 0 8 0 4 9 0 1 0-8 0"/></svg>
      <span lang={target}>{label}</span>
      <span className="sr-only"> {description}</span>
    </a>
  );
}
