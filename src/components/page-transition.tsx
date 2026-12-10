import { ViewTransition, type ReactNode } from 'react';

/**
 * The transition type the doorway walk navigates with. Its light already covers the page change, so
 * page transitions skip it.
 */
export const portalTransition = 'portal';

const pageChange = { [portalTransition]: 'none', default: 'page' };

/**
 * Wraps one page's content so a navigation cross-fades it where the browser supports view transitions.
 * Use it in each `page.tsx`, not a layout: layouts persist, so their content never enters or exits.
 * The header and footer sit outside it and stay still.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={pageChange} exit={pageChange} default="none">
      {children}
    </ViewTransition>
  );
}
