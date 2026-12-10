import {
  PlaceholderPage,
  pageKeyOrNotFound,
  placeholderMetadata,
  placeholderStaticParams,
} from '../../../../components/placeholder-page';
import { PageTransition } from '../../../../components/page-transition';

export const dynamicParams = false;
export const generateStaticParams = placeholderStaticParams;

export async function generateMetadata({ params }: PageProps<'/ar/[page]'>) {
  return placeholderMetadata('ar', pageKeyOrNotFound((await params).page));
}

export default async function Page({ params }: PageProps<'/ar/[page]'>) {
  return (
    <PageTransition>
      <PlaceholderPage locale="ar" routeKey={pageKeyOrNotFound((await params).page)} />
    </PageTransition>
  );
}
