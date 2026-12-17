'use client';

import Image from 'next/image';
import { useEffect } from 'react';
import { preload } from 'react-dom';
import type { Dictionary } from '../content/en';
import type { Locale } from '../lib/locale';
import { routeHref } from '../lib/routes';
import { LanguageSwitch } from './language-switch';
import { headerNavItems } from './nav-items';
import { useIsCurrent } from './use-current-href';
import { setupMenu } from './menu';

type HeaderCopy = Pick<Dictionary, 'a11y' | 'nav' | 'languageSwitch'>;

export function SiteHeader({ locale, copy }: { locale: Locale; copy: HeaderCopy }) {
  // Start the active language's fonts before the first layout of the doorway and guide.
  const fonts = locale === 'ar' ? ['cairo-ar-text', 'cairo-ar-bold', 'cairo-mixed'] : ['cairo-text', 'cairo-bold'];
  for (const font of fonts) preload(`/arcade/fonts/${font}.woff2`, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  const { a11y, nav, languageSwitch } = copy;
  const isCurrent = useIsCurrent();
  const home = routeHref('home', locale);
  const items = headerNavItems(locale, nav);
  const links = (className: string) => items.map(({ key, href, label }) => (
    <a key={key} className={className} href={href} aria-current={isCurrent(href) ? 'page' : undefined}>{label}</a>
  ));

  useEffect(setupMenu, []);

  return <>
    <header className="topbar">
      <a href={home} className="brand"><Image src="/arcade/wordmark.webp" width={370} height={84} alt={a11y.homeLink} preload /></a>
      <nav className="nav-desktop" aria-label={a11y.mainNav}>{links('nav-link')}</nav>
      <div className="utilities">
        <LanguageSwitch locale={locale} {...languageSwitch} className="lang-toggle" />
        <a className="solid book-pill" href={routeHref('book', locale)} data-book="">
          <svg className="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M6.5 5h11a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3ZM8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4"/></svg>
          <span>{nav.book}</span>
        </a>
        <button className="menu-toggle" aria-expanded="false" aria-controls="drawer" aria-label={a11y.openMenu}
          data-open={a11y.openMenu} data-close={a11y.closeMenu}><i/><i/><i/></button>
      </div>
    </header>
    <nav id="drawer" className="drawer" aria-label={a11y.mobileNav} hidden>{links('drawer-item')}</nav>
  </>;
}
