import { getDictionary } from '../content';
import type { Locale } from '../lib/locale';
import { bookingHref } from '../lib/routes';
import { pageMetadata } from '../lib/seo';
import { PageTransition } from './page-transition';
import { PaymentDetails } from './payment-details';

export function paymentMetadata(locale: Locale) {
  const { title, verify } = getDictionary(locale).payment;
  return {
    ...pageMetadata({ locale, title, description: verify, pathname: `${bookingHref(locale)}pay/` }),
    robots: { index: false, follow: false },
  };
}

export function PaymentPage({ locale }: { locale: Locale }) {
  const { payment, formats, price } = getDictionary(locale);
  return <PageTransition>
    <PaymentDetails locale={locale} copy={payment} formats={formats} perPerson={price.perPerson} />
  </PageTransition>;
}
