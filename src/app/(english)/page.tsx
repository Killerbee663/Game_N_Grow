import { HomeDoorway } from '../../components/home-doorway';
import { placeholderMetadata } from '../../components/placeholder-page';
import { getDictionary } from '../../content';
import { PageTransition } from '../../components/page-transition';

export const metadata = placeholderMetadata('en', 'home');

export default function HomePage() {
  const { home, brand, formats, ageBands, price } = getDictionary('en');
  return (
    <PageTransition>
      <HomeDoorway locale="en" copy={{ home, brand, formats, ageBands, price }} />
    </PageTransition>
  );
}
