import { HomeDoorway } from '../../components/home-doorway';
import { placeholderMetadata } from '../../components/placeholder-page';
import { getDictionary } from '../../content';

export const metadata = placeholderMetadata('en', 'home');

export default function HomePage() {
  return <HomeDoorway locale="en" copy={getDictionary('en')} />;
}
