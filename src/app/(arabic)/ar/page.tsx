import { HomeDoorway } from '../../../components/home-doorway';
import { placeholderMetadata } from '../../../components/placeholder-page';
import { getDictionary } from '../../../content';

export const metadata = placeholderMetadata('ar', 'home');

export default function ArabicHomePage() {
  return <HomeDoorway locale="ar" copy={getDictionary('ar')} />;
}
