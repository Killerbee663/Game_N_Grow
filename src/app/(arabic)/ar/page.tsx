import { HomeDoorway } from '../../../components/home-doorway';
import { placeholderMetadata } from '../../../components/placeholder-page';
import { getDictionary } from '../../../content';

export const metadata = placeholderMetadata('ar', 'home');

export default function ArabicHomePage() {
  const { home, brand, formats, ageBands, price } = getDictionary('ar');
  return <HomeDoorway locale="ar" copy={{ home, brand, formats, ageBands, price }} />;
}
