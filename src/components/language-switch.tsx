'use client';

import { usePathname } from 'next/navigation';
import { localizePath, storeLocale, type Locale } from '../lib/locale';

const otherLocale = { en: 'ar', ar: 'en' } as const satisfies Record<Locale, Locale>;

/**
 * Links to the current page in the other language and remembers the choice,
 * so the prepaint script sends a returning Arabic reader straight to `/ar/`.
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
  const href = path.endsWith('/') ? path : `${path}/`;

  return (
    // A plain link: the two trees have separate root layouts, so switching is a full page load anyway.
    // The accessible name keeps the visible label, so voice control users can say what they see.
    <a href={href} hrefLang={target} onClick={() => storeLocale(target)} className={className}>
      <span lang={target}>{label}</span>
      <span className="sr-only"> {description}</span>
    </a>
  );
}
