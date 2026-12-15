import { InnerPage } from '../../../../components/pages';
import { PageTransition } from '../../../../components/page-transition';
import { programMetadata, programOrNotFound, programStaticParams, Services } from '../../../../components/services';
import { getDictionary } from '../../../../content';

export const dynamicParams = false;
export const generateStaticParams = programStaticParams;

export async function generateMetadata({ params }: PageProps<'/services/[program]'>) {
  return programMetadata('en', programOrNotFound((await params).program));
}

export default async function Page({ params }: PageProps<'/services/[program]'>) {
  const program = programOrNotFound((await params).program);
  return <PageTransition><InnerPage title={getDictionary('en').programs[program].title}>
    <Services locale="en" program={program} />
  </InnerPage></PageTransition>;
}
