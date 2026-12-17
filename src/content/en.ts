/**
 * The English dictionary. It is the source of truth for the shape of all
 * site copy: `Dictionary` keeps the keys exact and widens every literal
 * value to `string`, so the Arabic dictionary can translate freely while a
 * missing, extra or misspelled key fails the type check.
 *
 * All copy here is placeholder until the client supplies the final English
 * and Arabic text. WhatsApp numbers are supplied by the client and are never
 * invented here; legal texts (privacy and terms) are also the
 * client's to supply, so their placeholders only say where the text will go.
 */

import type { AgeBand, Format, Program } from '../lib/booking-rules';
import type { RouteKey } from '../lib/routes';

export const en = {
  brand: {
    name: 'GameNGrow',
    tagline: 'Guided growth, on and off the game',
  },
  notFound: {
    title: 'Lost your way?',
    message: 'We can’t find this page. Try starting again from Home.',
    home: 'Back to Home',
  },
  /** Accessible UI strings: landmarks, controls and state labels. */
  a11y: {
    skipToContent: 'Skip to main content',
    homeLink: 'GameNGrow home',
    mainNav: 'Main menu',
    mobileNav: 'Mobile menu',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    /** The button that skips the walk through the Home doorway into the booking room. */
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
    residenceNote: 'Your country of residence sets the booking price.',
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
  /** The arcade console and its guide. */
  home: {
    titleFirst: 'Gaming-based',
    titleSecond: 'coaching',
    lead: 'Online mental health coaching with Coach Ali G for gamers aged 7 to 25.',
    prices: 'See sessions & prices',
    day: 'Daylight',
    night: 'Moonlight',
    cycle: 'Press the selected light again to resume the day cycle.',
    pause: 'Pause motion',
    resume: 'Resume motion',
    portal: 'Doorway',
    start: 'START',
    playKeys: 'Use the arrow keys, A, B, X, Y, L or R to play. Press Enter or Space to activate Start.',
    signs: ['Hop in!', 'No rush', 'Your turn!', 'Step by step', 'Play on!'],
    visited: 'Already viewed',
    next: 'Next step',
    count: 'Step {n} of 3',
    policy: 'Parents or guardians book for under-18s.',
    /** The label under the controller mark inside the doorway. */
    press: 'Press Start',
    /** The accessible name of the controller link. It starts with the visible label. */
    pressLabel: 'Learn how coaching sessions work',
    stepsLabel: 'GameNGrow guide',
    steps: {
      how: { first: 'Learn how', second: 'it works' },
      formats: { first: 'Pick a', second: 'format' },
      book: { first: 'Booking', second: 'rules' },
    },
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
        ageBand: "Player's age band",
        anyAge: 'Select age',
        unavailable: 'Unavailable for this age band',
        young: 'A parent or guardian books Healthy Gaming for Life for ages 7 to 9. Social club starts at age 10.',
        clubs: 'Ages 18 to 25 can choose their own club or the Open 18+ club.',
        open: 'Choose the Open 18+ social club or an intro consultation. For other formats, players aged 18 to 25 can select their own age band.',
        legend: 'Formats',
        allShown: 'Choose an age band to see which formats fit.',
        cleared: 'That format is not offered for this age band. Choose another one.',
        next: 'Read the booking rules',
      },
      book: {
        title: 'Booking rules',
        intro: 'Choose the 25-minute intro',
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
            body: 'After you request a time, check your email for payment instructions. We send confirmation and the Google Meet link after we verify payment.',
          },
          {
            title: 'Cancel at least 48 hours ahead for a full refund.',
            body: 'Cancelling less than 48 hours before the session means no refund. If Coach Ali G cancels, you get a free new time, or a full refund if no new time works.',
          },
        ],
        cta: 'Go to booking',
      },
    },
  },
  booking: {
    close: 'Close', back: 'Back to the doorway', next: 'Continue', edit: 'Edit details',
    birth: "Player's date of birth", booker: 'Who is booking?',
    parent: 'Parent or guardian', adult: 'I’m booking for myself',
    sessionDay: 'Preferred session date',
    ageNote: 'Choose a date at least 7 days ahead. We use the player’s age on that date. You’ll check available times on Cal.com.',
    invalidDay: 'Choose a valid session date at least 7 days from today.',
    group: 'Session age group',
    chooseProgram: 'Choose a program',
    unavailableProgram: 'That program isn’t available for this age group. Choose another program or format.',
    invalid: 'Enter a valid date of birth.', tooYoung: 'Coaching starts at age 7.',
    needsAdult: 'Players aged 18 or over book for themselves. Choose "I’m booking for myself".',
    needsParent: 'A parent or guardian must book for anyone under 18.',
    program: 'Program', club: 'Club', language: 'Session language',
    consent: 'I am the player’s parent or guardian and give permission for coaching.',
    terms: 'I agree to the terms of service.', cancellation: 'I agree to the cancellation policy.',
    crisis: 'I understand that GameNGrow is not an emergency service.',
    review: 'Review your session', calendar: 'Choose a time on Cal.com',
    pending: 'The calendar is not open yet. No booking has been made.',
    fallback: 'To check availability, contact Coach Ali G.',
    confirm: 'No time is reserved yet. Choose a time on Cal.com for the date above and enter the player’s date of birth again. For a different date, come back and edit your details first.',
    required: 'Complete this field to continue.',
  },
  payment: {
    title: 'Payment summary', loading: 'Loading payment details…',
    verify: 'This summary doesn’t confirm your booking or payment. Check the reference against your booking email.',
    intro: "Use your banking app to pay our Wise account. This page won't charge you.",
    unavailable: 'Payment instructions are not available yet. Don’t send money.',
    contact: 'Contact Coach Ali G', sentLink: "Already paid? Don't send it again.",
    deadline: 'Payment deadline', due: 'For a requested session, payment is due within 72 hours of booking or 48 hours before the session, whichever comes first.',
    late: 'If the deadline has passed, check with Coach Ali before paying.',
    details: 'Payment details', recipient: 'Add the payee', enter: 'Enter the payment', summary: 'Session summary',
    fields: {
      payee: 'Account name', bsb: 'BSB', account: 'Account number', iban: 'IBAN', swift: 'SWIFT / BIC',
      sortCode: 'Sort code', routing: 'Routing number', amount: 'Amount', reference: 'Booking reference',
    },
    accountHint: 'Keep this number out of the reference field.', exact: 'Paste exactly',
    hint: 'Paste only this code in Reference or Description so we can match your payment.',
    copy: 'Copy', copyRef: 'Copy reference', copied: 'Copied',
    manual: 'Automatic copy failed. Copy this value manually or type it exactly as shown.',
    sent: 'Already sent it?', once: "Don't pay again.",
    confirmation: 'Once we verify your transfer, we email your confirmation and Google Meet link.',
    mistake: 'Missing or incorrect reference?', report: 'with the name on the transfer and your booking reference.',
    missing: 'Find your payment link', invalid: 'Open the link in your booking request email to see the amount and reference. If you didn’t finish choosing a time, return to booking.',
    recover: 'Use the link in your booking email',
    steps: ['Search your inbox for GameNGrow.', 'Open your booking request email.', 'Use the payment link to see your transfer details.'],
    avoidDuplicate: "Already booked? Don't book again. If you paid, wait for your confirmation email.",
    newBooking: "Haven't booked yet?", back: 'Back to Booking',
    noScript: 'Enable JavaScript to see your transfer details, or contact Coach Ali G for help.',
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
  programs: {
    'gaming-screen-time': {
      title: 'Gaming & Screen Time Addiction',
      lead: 'For players who find it hard to stop playing when it is time for sleep, school or other commitments.',
    },
    'emotional-regulation': {
      title: 'Emotional Regulation & Companionship',
      lead: 'For players who want to practise handling frustration and connecting with others while they play.',
    },
    'healthy-gaming': {
      title: 'Healthy Gaming for Life',
      lead: 'For players and families who want to make time for gaming alongside sleep, school and time together.',
    },
  },
  services: {
    programs: 'Programs', bands: 'Age bands', ages: 'Ages {from} to {to}',
    prices: 'Formats and prices', overview: 'Compare all programs',
    social: 'The Sunday social club starts at age 10. Adults and parents can join the Open 18+ club for virtual and tabletop games.',
  },
  about: {
    paragraphs: [
      'GameNGrow offers online, gaming-based mental health coaching for young gamers aged 7 to 25 and their families. The coaching is non-clinical and clinically informed.',
      'Ali G is the only coach. He runs every one-on-one session and moderates each group. Sessions take place on Google Meet in English or Arabic.',
    ],
    heading: 'What parents say',
    testimonials: [] as { quote: string; attribution: string }[],
  },
  faq: [
    { question: 'Is this clinical or emergency care?', answer: 'No. GameNGrow offers non-clinical coaching. If someone is in immediate danger, contact local emergency services.' },
    { question: 'Can a 16 or 17 year old book alone?', answer: 'No. A parent or guardian books and gives consent for anyone who will be under 18 on the session date.' },
    { question: 'How big are the groups?', answer: 'A group needs at least 3 players and holds up to 10. Ali G moderates every group.' },
    { question: 'What happens in a group session?', answer: 'A structured group starts with 20 to 30 minutes of learning and discussion. After a 20-minute break, the group plays together. The Sunday social club has 100 minutes of play and 20 minutes of breaks.' },
    { question: 'How far ahead should I book?', answer: 'Book at least 7 days before your session. The calendar shows times in your time zone.' },
    { question: 'How do I confirm a booking?', answer: 'Pay by bank transfer through Wise. Include your booking reference so we can match your payment. We email you the confirmation and Google Meet link when your payment arrives.' },
    { question: 'What if we need to cancel?', answer: 'Cancel at least 48 hours before the session for a full refund. Later cancellations get no refund. If Ali cancels, you can reschedule for free or get a full refund if no new time works.' },
  ],
  contactHours: 'Coach Ali G works from 6 AM to 6 PM Jordan time.',
  legal: { privacy: [] as string[], terms: [] as string[] },
  crisis: {
    notice: 'GameNGrow is a coaching service, not an emergency service. If someone is in immediate danger, contact local emergency services now.',
    country: 'Which country are you in now?',
    all: 'Show all countries',
    other: 'Another country',
    locate: 'Use my location',
    locating: 'Checking your location. You can still choose a country.',
    suggested: 'We used your time zone to suggest a country. Check it before calling.',
    located: 'We used your location on this device. Check the country before calling.',
    failed: 'We could not confirm your location. Choose your country above.',
    unlisted: 'For local support, choose your country on Find A Helpline.',
    directory: 'Find a helpline in another country',
    emergency: 'Emergency services',
    lines: {
      AU: 'Lifeline crisis support', GB: 'Samaritans', NZ: '1737 emotional support',
      US: '988 Suicide & Crisis Lifeline', NL: '113 Suicide Prevention', FI: 'MIELI crisis helpline in Finnish',
      JO: 'JCPA suicide prevention hotline', QA: 'National Mental Health Helpline',
      SA: 'Ministry of Health medical advice', BH: 'Child Helpline for children and young people',
      OM: 'Al Masarra Hospital psychiatric emergencies',
    },
  },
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
      title: 'About Coach Ali G',
      lead: 'Meet Ali, the coach behind GameNGrow, and how the sessions work.',
    },
    faq: {
      title: 'Questions parents ask',
      lead: 'Answers about session formats, ages, prices and booking.',
    },
    contact: {
      title: 'Contact GameNGrow',
      lead: 'Message Coach Ali G on WhatsApp using either number.',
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
      lead: 'Find emergency numbers and support lines for the country you are in.',
    },
  },
  /** Localized default SEO metadata, per page when the content spec lands. */
  seo: {
    imageAlt: 'GameNGrow. Gaming-based coaching online with Coach Ali G.',
    title: 'GameNGrow | Guided growth, on and off the game',
    description:
      'Online gaming-based coaching for young gamers aged 7 to 25 and their families. One-on-one and group sessions in English and Arabic, booked in your time zone.',
  },
} satisfies {
  [section: string]: unknown;
  routes: Record<RouteKey, { title: string; lead: string }>;
  programs: Record<Program, { title: string; lead: string }>;
  formats: Record<Format, { name: string; summary: string }>;
  ageBands: Record<AgeBand, string>;
};

export type Dictionary = typeof en;
