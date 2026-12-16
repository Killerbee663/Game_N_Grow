import { PaymentPage, paymentMetadata } from '../../../../components/payment-page';

export const metadata = paymentMetadata('en');

export default function Page() {
  return <PaymentPage locale="en" />;
}
