'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState, type MouseEvent } from 'react';
import type { Dictionary } from '../content/en';
import type { Locale } from '../lib/locale';
import { routeHref } from '../lib/routes';
import wordmark from '../assets/wordmark.webp';
import { LanguageSwitch } from './language-switch';
import { headerNavItems } from './nav-items';
import { BookLink } from './portal';
import { useIsCurrent } from './use-current-href';

type HeaderCopy = Pick<Dictionary, 'a11y' | 'nav' | 'languageSwitch'>;

// Movement on hover and press sits behind `motion-safe`, so reduced motion keeps the colour changes only.
const press = 'motion-safe:active:translate-y-px motion-safe:active:duration-(--motion-press)';
const pill = `inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full font-display tracking-[.03em] ar:font-extrabold ar:tracking-normal transition-[background-color,box-shadow,translate] duration-(--motion-hover) ease-(--ease-glide) ${press}`;
const bookPill = `${pill} border-2 border-deep bg-deep text-white motion-safe:hover:-translate-y-px hover:bg-[#0f4b46] hover:shadow-[0_0_0_3px_rgb(140_198_63/.45)]`;
const languagePill = `inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full border-[1.5px] border-navy/35 bg-[#f4faf9] px-3.5 text-sm font-bold text-navy transition-[background-color,border-color,translate] hover:border-teal hover:bg-[#e2f4f1] nav:min-h-9 [&_[lang=ar]]:font-arabic [&_[lang=en]]:font-latin ${press}`;

/**
 * The white top bar from the client's concept: the wordmark, the page links, the language switch and
 * Book a Session. Under the `nav` breakpoint the links move into a drawer and the bar keeps a short
 * Book button, so booking stays one tap away on every page. Enlarged text wraps the bar onto more
 * rows, so the bar grows taller and nothing passes the edge of the screen.
 */
export function SiteHeader({ locale, copy }: { locale: Locale; copy: HeaderCopy }) {
  const { a11y, nav, languageSwitch } = copy;
  const items = headerNavItems(locale, nav);
  const bookHref = routeHref('book', locale);
  const isCurrent = useIsCurrent();
  const pathname = usePathname();
  const drawerId = useId();
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  // The drawer, the scroll padding and the Home first screen read the header's height from `--bar-h`.
  // At the default text size the stylesheet's value is already right, so the page is left untouched.
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() => {
      const height = `${header.getBoundingClientRect().height}px`;
      if (getComputedStyle(root).getPropertyValue('--bar-h').trim() !== height) root.style.setProperty('--bar-h', height);
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  // Navigation that starts outside the drawer, such as the back button, also closes it.
  if (open && openedAt !== pathname) setOpen(false);

  const openDrawer = () => {
    setOpenedAt(pathname);
    setOpen(true);
  };

  // A drawer link closes the drawer even when it points at the current page. Closing hides the
  // focused link, so focus returns to the menu button.
  const closeOnLink = (event: MouseEvent<HTMLElement>) => {
    if (!(event.target instanceof Element) || !event.target.closest('a')) return;
    setOpen(false);
    toggleRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    drawerRef.current?.querySelector<HTMLElement>('a, button')?.focus();

    const close = (restoreFocus: boolean) => {
      setOpen(false);
      if (restoreFocus) toggleRef.current?.focus();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close(true);
    };
    const onPointerDown = (event: PointerEvent) => {
      const { target } = event;
      if (!(target instanceof Node)) return;
      if (!drawerRef.current?.contains(target) && !toggleRef.current?.contains(target)) close(false);
    };
    // The drawer only exists below the nav breakpoint.
    const desktop = window.matchMedia('(width >= 56.25rem)');
    const onResize = () => desktop.matches && close(false);

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    desktop.addEventListener('change', onResize);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
      desktop.removeEventListener('change', onResize);
    };
  }, [open]);

  return (
    // The light green focus ring disappears on white, so the bar uses dark teal. The drawer keeps the light ring.
    <header
      ref={headerRef}
      className="sticky top-0 z-50 border-b-2 [&>div_:focus-visible]:outline-[#0b7a72] [&>div_:focus-visible]:outline-offset-2 border-teal/40 bg-white text-ink shadow-[0_2px_16px_rgb(2_17_15/.24)]"
    >
      {/* The bottom border is part of `--bar-h`, so pages can size a full first screen from it.
          Spacing here is in px, so padding, gaps and tap targets keep their size when the reader
          enlarges the text, and only the text grows. */}
      <div className="flex min-h-[calc(var(--bar-min-h)-2px)] flex-wrap items-center gap-x-2 gap-y-1 px-2.5 py-1 [--spacing:4px] min-[380px]:gap-x-3.5 min-[380px]:px-[clamp(14px,3vw,40px)]">
        <Link href={routeHref('home', locale)} className="inline-flex min-h-11 shrink-0 items-center px-0.5 py-1">
          <Image
            src={wordmark}
            alt={a11y.homeLink}
            preload
            className="h-[21px] w-auto min-[380px]:h-[25px] nav:h-[31px]"
          />
        </Link>

        <nav
          aria-label={a11y.mainNav}
          className="ms-auto hidden flex-wrap items-center justify-end gap-x-[clamp(12px,1.9vw,30px)] nav:flex"
        >
          <ul className="flex flex-wrap items-center justify-end gap-x-[clamp(12px,1.9vw,30px)]">
            {items.map(({ key, href, label }) => (
              <li key={key}>
                <Link
                  href={href}
                  aria-current={isCurrent(href) ? 'page' : undefined}
                  className="relative inline-flex min-h-11 items-center px-0.5 font-sans text-[.97rem] font-bold whitespace-nowrap text-navy transition-colors after:absolute after:inset-x-0 after:bottom-1.5 after:h-[3px] after:scale-x-0 after:rounded-sm after:bg-leaf after:transition-transform after:duration-300 hover:text-[#167972] aria-[current=page]:after:scale-x-100"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <LanguageSwitch locale={locale} {...languageSwitch} className={languagePill} />
          <BookLink
            href={bookHref}
            aria-current={isCurrent(bookHref) ? 'page' : undefined}
            className={`${bookPill} px-5 text-[1.06rem] ar:text-[.95rem]`}
          >
            {nav.book}
          </BookLink>
        </nav>

        <div className="ms-auto flex flex-wrap items-center justify-end gap-1.5 min-[380px]:gap-2 nav:hidden">
          <LanguageSwitch locale={locale} {...languageSwitch} className={`${languagePill} px-2.5 min-[380px]:px-3.5`} />
          <BookLink href={bookHref} className={`${bookPill} px-3 text-[.98rem] min-[380px]:px-3.5 ar:text-[.95rem]`}>
            {nav.bookShort}
          </BookLink>
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls={drawerId}
            aria-label={open ? a11y.closeMenu : a11y.openMenu}
            onClick={() => (open ? setOpen(false) : openDrawer())}
            className={`group flex size-11 cursor-pointer flex-col justify-between rounded-lg border-[1.5px] border-deep/25 bg-white px-2.5 py-[11px] text-deep transition-[translate] ${press}`}
          >
            <span className="h-[2.5px] w-full rounded-sm bg-current transition-transform group-aria-expanded:translate-y-[7.5px] group-aria-expanded:rotate-45" />
            <span className="h-[2.5px] w-full rounded-sm bg-current transition-opacity group-aria-expanded:opacity-0" />
            <span className="h-[2.5px] w-full rounded-sm bg-current transition-transform group-aria-expanded:-translate-y-[7.5px] group-aria-expanded:-rotate-45" />
          </button>
        </div>
      </div>

      <nav
        ref={drawerRef}
        id={drawerId}
        aria-label={a11y.mobileNav}
        hidden={!open}
        onClick={closeOnLink}
        className="fixed inset-x-0 top-(--bar-h) z-40 max-h-[calc(100dvh-var(--bar-h))] overflow-auto overscroll-contain border-b-2 border-teal bg-drawer px-5 pt-3 pb-[22px] text-mist shadow-[0_22px_48px_rgb(2_12_11/.65)] nav:hidden"
      >
        <ul className="flex flex-col gap-0.5">
          {items.map(({ key, href, label }) => (
            <li key={key}>
              <Link
                href={href}
                aria-current={isCurrent(href) ? 'page' : undefined}
                className="flex min-h-[50px] w-full items-center border-b border-teal/20 px-1 py-2.5 font-display text-[1.3rem] tracking-[.02em] text-mist aria-[current=page]:text-leaf ar:text-[1.08rem] ar:font-extrabold ar:tracking-normal"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <BookLink
          href={bookHref}
          className={`${pill} mt-3.5 min-h-[50px] w-full border-2 border-leaf bg-leaf text-[1.2rem] text-[#02110f] ar:text-[1.02rem]`}
        >
          {nav.book}
        </BookLink>
      </nav>
    </header>
  );
}
