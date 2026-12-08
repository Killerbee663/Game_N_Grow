import type { ReactNode } from 'react';
import { SiteShell } from '../../../components/site-shell';

export default function ArabicLayout({ children }: { children: ReactNode }) {
  return <SiteShell locale="ar">{children}</SiteShell>;
}
