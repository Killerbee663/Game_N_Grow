/**
 * The English dictionary. It is the source of truth for the shape of all
 * site copy: `Dictionary` keeps the keys exact and widens every literal
 * value to `string`, so the Arabic dictionary can translate freely while a
 * missing, extra or misspelled key fails the type check.
 *
 * All copy here is placeholder until the client supplies the final English
 * and Arabic text. WhatsApp numbers are supplied by the client and are never
 * invented here; legal texts (privacy, terms, crisis lines) are also the
 * client's to supply, so their placeholders only say where the text will go.
 */

import type { RouteKey } from '../lib/routes';

export const en = {
  brand: {
    name: 'GameNGrow',
    tagline: 'Guided growth, on and off the game',
  },
  /** Accessible UI strings: landmarks, controls and state labels. */
  a11y: {
    skipToContent: 'Skip to main content',
    homeLink: 'GameNGrow home',
    mainNav: 'Main menu',
    mobileNav: 'Mobile menu',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
  },
  /** Shell navigation: the six fixed items, with Book a Session last. */
  nav: {
    home: 'Home',
    services: 'Services',
    about: 'About',
    faq: 'FAQ',
    contact: 'Contact',
    book: 'Book a Session',
    /** The phone header's shorter Book a Session label. */
    bookShort: 'Book',
  },
  /** The link to the same page in the other language. */
  languageSwitch: {
    /** Names the other language in that language. */
    label: 'العربية',
    /** Read by screen readers, in this page's language. */
    description: 'View this page in Arabic',
  },
  /** The price display and the currency menu. */
  price: {
    /** After a group price: the price is for one Participant. */
    perPerson: 'per person',
    currencyMenu: 'Show prices in',
    /** Placeholder until the client's accountant confirms the wording. */
    taxNote: 'Prices are flat, with no tax added.',
  },
  /** Footer section titles and contact labels. */
  footer: {
    lead: 'GameNGrow. Gaming-based coaching with Coach Ali G for ages 7 to 25 and their families.',
    notice: 'Non-clinical, clinically informed coaching. Not an emergency service.',
    explore: 'Explore',
    legal: 'Legal',
    contact: 'Contact',
    whatsappAustralia: 'WhatsApp (Australia)',
    whatsappJordan: 'WhatsApp (Jordan)',
    whatsappPending: 'Number coming soon',
    crisis: 'Crisis support',
  },
  /** The Home page: the title split across the arch and the three stone steps. */
  home: {
    titleFirst: 'Gaming-based',
    titleSecond: 'coaching',
    lead: 'Online with Coach Ali G for ages 7 to 25.',
    policy: 'Parents or guardians book for under-18s.',
    /** The label under the controller mark inside the doorway. */
    press: 'Press Start',
    /** The accessible name of the controller link. It starts with the visible label. */
    pressLabel: 'Press Start to learn how coaching sessions work',
    stepsLabel: 'Three steps into GameNGrow',
    /** Each stone: a short cue engraved beside the glyph, then the label. */
    steps: {
      how: { cue: 'Start', label: 'Learn how it works' },
      formats: { cue: 'Next', label: 'Pick a session type' },
      book: { cue: 'Go', label: 'Book a Session' },
    },
  },
  /** Placeholder title and lead line for each route in the route registry. */
  routes: {
    home: {
      title: 'Home',
      lead: 'Online coaching that uses gaming to help young people grow, on and off the game.',
    },
    services: {
      title: 'Services',
      lead: 'One-on-one sessions, structured groups, a social club and a paid intro consultation, for ages 7 to 25.',
    },
    about: {
      title: 'About',
      lead: 'Meet Ali, the coach behind GameNGrow, and how the sessions work.',
    },
    faq: {
      title: 'FAQ',
      lead: 'Answers about session formats, ages, prices and booking.',
    },
    contact: {
      title: 'Contact',
      lead: 'Message the coach on WhatsApp from Australia or Jordan.',
    },
    book: {
      title: 'Book a Session',
      lead: 'Pick a session type and a time in your own time zone. Parents and guardians book for under-18s.',
    },
    privacy: {
      title: 'Privacy Policy',
      lead: 'The full privacy policy text will be published here before launch.',
    },
    terms: {
      title: 'Terms of Service',
      lead: 'The full terms of service text will be published here before launch.',
    },
    crisis: {
      title: 'Crisis support',
      lead: 'Crisis support resources for each country will be published here before launch.',
    },
  },
  /** Localized default SEO metadata, per page when the content spec lands. */
  seo: {
    title: 'GameNGrow | Guided growth, on and off the game',
    description:
      'Online gaming-based coaching for young gamers aged 7 to 25 and their families. One-on-one and group sessions in English and Arabic, booked in your time zone.',
  },
} satisfies {
  [section: string]: unknown;
  routes: Record<RouteKey, { title: string; lead: string }>;
};

export type Dictionary = typeof en;
