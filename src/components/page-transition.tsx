import { ViewTransition, type ReactNode } from 'react';

/**
 * Wraps one page's content so a navigation cross-fades it where the browser supports view transitions.
 * Use it in each `page.tsx`, not a layout: layouts persist, so their content never enters or exits.
 * The header and footer sit outside it and stay still.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      {children}
    </ViewTransition>
  );
}
