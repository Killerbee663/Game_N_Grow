import Link from 'next/link';
import type { Dictionary } from '../content/en';
import { whatsappHref, whatsappNumbers } from '../lib/contact';
import type { Locale } from '../lib/locale';
import { routeHref, type RouteKey } from '../lib/routes';
import { BookLink } from './portal';

type FooterCopy = Pick<Dictionary, 'nav' | 'footer' | 'routes'>;

const exploreId = 'footer-explore';
const legalId = 'footer-legal';

const heading = 'mb-2.5 text-xs font-bold tracking-[.14em] text-leaf-hi uppercase ar:text-[13px] ar:tracking-normal';
const link =
  'inline-flex min-h-11 items-center text-foam underline decoration-foam/45 underline-offset-[.22em] transition-colors hover:text-white hover:decoration-white nav:min-h-9';

/**
 * The dark footer on every page: the page links, the legal pages and crisis information, and the two
 * WhatsApp buttons. A WhatsApp button stays a disabled label until the client's number is set in
 * `lib/contact`.
 */
export function SiteFooter({ locale, copy }: { locale: Locale; copy: FooterCopy }) {
  const { nav, footer, routes } = copy;
  const explore = (['services', 'about', 'faq', 'contact', 'book'] as const satisfies readonly RouteKey[]).map(
    (key) => ({ key, href: routeHref(key, locale), label: nav[key] }),
  );
  const legal = (['privacy', 'terms', 'crisis'] as const satisfies readonly RouteKey[]).map((key) => ({
    key,
    href: routeHref(key, locale),
    label: routes[key].title,
  }));
  const whatsapp = [
    { key: 'australia', label: footer.whatsappAustralia, href: whatsappHref(whatsappNumbers.australia) },
    { key: 'jordan', label: footer.whatsappJordan, href: whatsappHref(whatsappNumbers.jordan) },
  ];

  return (
    <footer className="@container border-t border-teal/30 bg-abyss px-[clamp(16px,5vw,64px)] pt-10 pb-8 text-sm text-[#b4d4cf]">
      {/* The four columns depend on the footer's width in rem, so enlarged text keeps one column until the
          WhatsApp labels fit. At the default size they appear at about the header's 900px breakpoint. */}
      <div
        data-reveal
        className="mx-auto grid max-w-6xl gap-8 @min-[50rem]:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]"
      >
        <div className="max-w-[46ch]">
          <p className="font-semibold text-[#e2f4f0]">{footer.lead}</p>
          <p className="mt-2">{footer.notice}</p>
        </div>

        <nav aria-labelledby={exploreId}>
          <h2 id={exploreId} className={heading}>
            {footer.explore}
          </h2>
          <ul>
            {explore.map(({ key, href, label }) => {
              const PageLink = key === 'book' ? BookLink : Link;
              return (
                <li key={key}>
                  <PageLink href={href} className={link}>
                    {label}
                  </PageLink>
                </li>
              );
            })}
          </ul>
        </nav>
        <nav aria-labelledby={legalId}>
          <h2 id={legalId} className={heading}>
            {footer.legal}
          </h2>
          <ul>
            {legal.map(({ key, href, label }) => (
              <li key={key}>
                <Link href={href} className={link}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section>
          <h2 className={heading}>{footer.contact}</h2>
          <ul className="flex flex-col gap-2">
            {whatsapp.map(({ key, label, href }) => (
              <li key={key}>
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-leaf/60 px-4 font-bold text-mist transition-[background-color,border-color,scale] hover:border-leaf hover:bg-leaf/10 motion-safe:active:scale-[.97]"
                  >
                    {label}
                  </a>
                ) : (
                  <span className="inline-flex min-h-11 flex-col justify-center rounded-full border border-dashed border-teal/40 px-4 leading-tight">
                    <span className="font-bold text-mist-2">{label}</span>
                    <span className="text-xs text-[#93b8b1]">{footer.whatsappPending}</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </footer>
  );
}
