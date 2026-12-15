import type { ListedCountry } from './booking-rules';

// Emergency numbers checked against the NHS, Lifeline, 1737 and the country
// pages at gov.uk/foreign-travel-advice under Getting help, December 2026.
// Keep local short codes and leading zeros intact. Each source identifies the service.
export const crisisLines = {
  AU: { emergency: '000', phone: '13 11 14', source: 'https://www.lifeline.org.au/get-help/services/131114' },
  GB: { emergency: '999', phone: '116 123', source: 'https://www.samaritans.org/how-we-can-help/contact-samaritan/talk-us-phone/' },
  NZ: { emergency: '111', phone: '1737', source: 'https://www.1737.org.nz/how-1737-works' },
  US: { emergency: '911', phone: '988', source: 'https://988lifeline.org/' },
  NL: { emergency: '112', phone: '113', source: 'https://www.113.nl/english' },
  FI: { emergency: '112', phone: '09 2525 0111', source: 'https://mieli.fi/tukea-ja-apua/kriisipuhelin/' },
  JO: { emergency: '911', phone: '+962 79 544 0416', source: 'https://findahelpline.com/countries/jo' },
  QA: { emergency: '999', phone: '16000', source: 'https://hamad.qa/AR/Hospitals-and-services/HMC-Mental-Health-Service/Pages/Home1.aspx' },
  SA: { emergency: '911', phone: '937', source: 'https://www.moh.gov.sa/en/937/Pages/default.aspx' },
  BH: { emergency: '999', phone: '998', source: 'https://findahelpline.com/countries/bh' },
  OM: { emergency: '9999', phone: '2487 3268', source: 'https://www.moh.gov.om/en/hospitals-directorates/hospitals/al-masarra-hospital/' },
} satisfies Record<ListedCountry, { emergency: string; phone: string; source: string }>;
