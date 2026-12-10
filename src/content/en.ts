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

import type { AgeBand, Format } from '../lib/booking-rules';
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
    /** The button that skips the walk through the Home doorway into the Booking page. */
    skipWalk: 'Skip animation',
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
    /**
     * Each stone: a short cue engraved beside the glyph, then the label. Under 1200px an open panel
     * turns the stones into a row of tabs that show the short label.
     */
    steps: {
      how: { cue: 'Start', label: 'Learn how it works', short: 'How it works' },
      formats: { cue: 'Next', label: 'Pick a format', short: 'Formats' },
      book: { cue: 'Go', label: 'Book a Session', short: 'Booking' },
    },
    /** The panels the stones open inside the doorway. */
    panels: {
      back: 'Back to Start',
      how: {
        title: 'How it works',
        points: [
          {
            title: 'Pick a format, or start with a 25-minute intro',
            body: 'Choose one-on-one coaching, a structured group, the Sunday social club or a paid intro consultation.',
          },
          {
            title: 'Book 7 or more days ahead',
            body: 'Times show in your time zone. A parent or guardian books for anyone under 18.',
          },
          {
            title: 'Pay by bank transfer, meet on Google Meet',
            body: 'Your booking is confirmed when your Wise transfer arrives. Coach Ali G runs each session live on Google Meet.',
          },
        ],
        next: 'Pick a format',
      },
      formats: {
        title: 'Pick a format',
        country: 'Country of residence',
        /** The last country option, for every country without its own prices. */
        otherCountry: 'Another country',
        ageBand: "Player's age band",
        anyAge: 'Any age band',
        legend: 'Formats',
        allShown: 'Choose an age band to see only the formats it can book.',
        cleared: 'That format is not offered for this age band. Choose another one.',
        next: 'Read the booking rules',
      },
      book: {
        title: 'Before you book',
        picked: 'Your format',
        none: 'No format chosen yet.',
        change: 'Change',
        choose: 'Pick a format',
        rules: [
          {
            title: 'Parents book for under-18s',
            body: 'A parent or guardian books and gives consent for anyone under 18. Adults book for themselves.',
          },
          {
            title: 'Book at least 7 days ahead',
            body: 'Coach Ali G works 6 AM to 6 PM Jordan time. The calendar shows those hours in your time zone.',
          },
          {
            title: 'Pay by Wise to confirm',
            body: 'Your place is held as pending until your bank transfer arrives. The confirmation and the Google Meet link come by email.',
          },
          {
            title: 'Cancel 48 hours ahead for a full refund',
            body: 'Cancelling less than 48 hours before the session means no refund. If Coach Ali G cancels, you get a free new time, or a full refund if no new time works.',
          },
        ],
        cta: 'Go to booking',
      },
    },
  },
  /** Format names and one-line summaries, used wherever a Format is offered. */
  formats: {
    'one-on-one': { name: 'One-on-one coaching', summary: 'Just the player and Coach Ali G.' },
    'structured-group': {
      name: 'Structured group',
      summary: 'Learning and discussion, a break, then gaming. 3 to 10 players.',
    },
    'social-club': { name: 'Social club', summary: 'Playing games together on Sundays, with breaks. 3 to 10 players.' },
    consultation: { name: 'Intro consultation', summary: 'A paid talk with Coach Ali G to find the right fit.' },
  },
  /** Age band names for menus. */
  ageBands: {
    '7-9': 'Ages 7 to 9',
    '10-11': 'Ages 10 to 11',
    '12-14': 'Ages 12 to 14',
    '15-17': 'Ages 15 to 17',
    '18-25': 'Ages 18 to 25',
    'open-18+': 'Open 18+ club',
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
      lead: 'Pick a format and a time in your own time zone. Parents and guardians book for under-18s.',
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
  formats: Record<Format, { name: string; summary: string }>;
  ageBands: Record<AgeBand, string>;
};

export type Dictionary = typeof en;
