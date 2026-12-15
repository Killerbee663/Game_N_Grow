import type { ReactNode } from 'react';
import { getDictionary, localeMeta } from '../content';
import { prepaintLocaleScript, type Locale } from '../lib/locale';
import { ScrollReveal } from './scroll-reveal';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';
import '../app/globals.css';

/**
 * The document for one route tree: `lang` and `dir`, the fonts, the skip link, the header and the
 * footer and the scroll reveals. Every page runs the prepaint script: it
 * records a language chosen through the switch and sends a returning Arabic reader from an English
 * page to `/ar/`.
 */
export function SiteShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const { htmlLang, dir } = localeMeta[locale];
  const copy = getDictionary(locale);

  return (
    <html lang={htmlLang} dir={dir} data-motion="on">
      {/* The App Router's documented way to run a script before paint. The rule targets the Pages Router. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script id="locale" dangerouslySetInnerHTML={{ __html: prepaintLocaleScript }} />
      </head>
      <body>
        <a href="#main" className="skip">
          {copy.a11y.skipToContent}
        </a>
        <SiteHeader locale={locale} copy={{ nav: copy.nav, a11y: copy.a11y, languageSwitch: copy.languageSwitch }} />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <SiteFooter locale={locale} copy={copy} />
        <ScrollReveal />
      </body>
    </html>
  );
}
