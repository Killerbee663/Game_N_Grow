import {
  PlaceholderPage,
  pageKeyOrNotFound,
  placeholderMetadata,
  placeholderStaticParams,
} from '../../../components/placeholder-page';
import { PageTransition } from '../../../components/page-transition';

export const dynamicParams = false;
export const generateStaticParams = placeholderStaticParams;

export async function generateMetadata({ params }: PageProps<'/[page]'>) {
  return placeholderMetadata('en', pageKeyOrNotFound((await params).page));
}

export default async function Page({ params }: PageProps<'/[page]'>) {
  return (
    <PageTransition>
      <PlaceholderPage locale="en" routeKey={pageKeyOrNotFound((await params).page)} />
    </PageTransition>
  );
}
