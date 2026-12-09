import { PlaceholderPage, placeholderMetadata } from '../../components/placeholder-page';

export const metadata = placeholderMetadata('en', 'home');

export default function HomePage() {
  return <PlaceholderPage locale="en" routeKey="home" />;
}
