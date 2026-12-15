import { InnerPage } from '../../../../../components/pages';
import { PageTransition } from '../../../../../components/page-transition';
import { programMetadata, programOrNotFound, programStaticParams, Services } from '../../../../../components/services';
import { getDictionary } from '../../../../../content';

export const dynamicParams = false;
export const generateStaticParams = programStaticParams;

export async function generateMetadata({ params }: PageProps<'/ar/services/[program]'>) {
  return programMetadata('ar', programOrNotFound((await params).program));
}

export default async function Page({ params }: PageProps<'/ar/services/[program]'>) {
  const program = programOrNotFound((await params).program);
  return <PageTransition><InnerPage title={getDictionary('ar').programs[program].title}>
    <Services locale="ar" program={program} />
  </InnerPage></PageTransition>;
}
