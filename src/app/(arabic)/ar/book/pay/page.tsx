import { PaymentPage, paymentMetadata } from '../../../../../components/payment-page';

export const metadata = paymentMetadata('ar');

export default function Page() {
  return <PaymentPage locale="ar" />;
}
