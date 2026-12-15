import { HomeDoorway } from '../../components/home-doorway';
import { routeMetadata } from '../../components/pages';

export const metadata = routeMetadata('en', 'home');

export default function HomePage() {
  return <HomeDoorway locale="en" />;
}
