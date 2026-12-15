import {
  ContentPage,
  pageKeyOrNotFound,
  routeMetadata,
  pageStaticParams,
} from '../../../../components/pages';
import { PageTransition } from '../../../../components/page-transition';

export const dynamicParams = false;
export const generateStaticParams = pageStaticParams;

export async function generateMetadata({ params }: PageProps<'/ar/[page]'>) {
  return routeMetadata('ar', pageKeyOrNotFound((await params).page));
}

export default async function Page({ params }: PageProps<'/ar/[page]'>) {
  return (
    <PageTransition>
      <ContentPage locale="ar" routeKey={pageKeyOrNotFound((await params).page)} />
    </PageTransition>
  );
}
