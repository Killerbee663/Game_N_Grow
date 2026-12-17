'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { setupScrollReveal } from './reveal';

/** Refresh the observed sections when a hydrated page changes under the shared layout. */
export function ScrollReveal() {
  const pathname = usePathname();
  useEffect(setupScrollReveal, [pathname]);
  return null;
}
