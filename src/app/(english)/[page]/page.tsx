import {
  PlaceholderPage,
  pageKeyOrNotFound,
  placeholderMetadata,
  placeholderStaticParams,
} from '../../../components/placeholder-page';

export const dynamicParams = false;
export const generateStaticParams = placeholderStaticParams;

export async function generateMetadata({ params }: PageProps<'/[page]'>) {
  return placeholderMetadata('en', pageKeyOrNotFound((await params).page));
}

export default async function Page({ params }: PageProps<'/[page]'>) {
  return <PlaceholderPage locale="en" routeKey={pageKeyOrNotFound((await params).page)} />;
}
