'use client';

import { usePathname } from 'next/navigation';

/** Returns a test for whether an href is the current page, ignoring a missing trailing slash. */
export function useIsCurrent(): (href: string) => boolean {
  const pathname = usePathname();
  const current = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return (href) => href === current;
}
