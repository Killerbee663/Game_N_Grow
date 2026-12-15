import {
  ContentPage,
  pageKeyOrNotFound,
  routeMetadata,
  pageStaticParams,
} from '../../../components/pages';
import { PageTransition } from '../../../components/page-transition';

export const dynamicParams = false;
export const generateStaticParams = pageStaticParams;

export async function generateMetadata({ params }: PageProps<'/[page]'>) {
  return routeMetadata('en', pageKeyOrNotFound((await params).page));
}

export default async function Page({ params }: PageProps<'/[page]'>) {
  return (
    <PageTransition>
      <ContentPage locale="en" routeKey={pageKeyOrNotFound((await params).page)} />
    </PageTransition>
  );
}
