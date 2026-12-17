import { bundleControls } from '../../lib/bundle-controls';

export const dynamic = 'force-static';

export function GET() {
  return bundleControls('src/components/arcade/home.ts');
}
