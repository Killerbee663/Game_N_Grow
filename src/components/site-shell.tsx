import type { ReactNode } from 'react';
import { getDictionary, localeMeta } from '../content';
import { prepaintLocaleScript, type Locale } from '../lib/locale';
import { fontVariables } from './fonts';
import { PortalLayer } from './portal';
import { ScrollReveal } from './scroll-reveal';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';
import '../app/globals.css';

/**
 * The document for one route tree: `lang` and `dir`, the fonts, the skip link, the header and the
 * footer, the doorway walk's layers and the scroll reveals. Every page runs the prepaint script: it
 * records a language chosen through the switch and sends a returning Arabic reader from an English
 * page to `/ar/`.
 */
export function SiteShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const { htmlLang, dir } = localeMeta[locale];
  const copy = getDictionary(locale);

  return (
    <html lang={htmlLang} dir={dir} className={fontVariables}>
      {/* The App Router's documented way to run a script before paint. The rule targets the Pages Router. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: prepaintLocaleScript }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-deep-2 font-sans text-mist antialiased">
        <a
          href="#main"
          className="fixed start-3 -top-20 z-[60] rounded-md bg-white px-4 py-2.5 font-bold text-ink focus:top-2.5"
        >
          {copy.a11y.skipToContent}
        </a>
        <SiteHeader locale={locale} copy={copy} />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <SiteFooter locale={locale} copy={copy} />
        <PortalLayer skipLabel={copy.a11y.skipWalk} />
        <ScrollReveal />
      </body>
    </html>
  );
}
