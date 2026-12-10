'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { prefersReducedMotion } from './motion';

/**
 * Fades sections marked `data-reveal` in once as they scroll into view. Only sections that start below
 * the fold wait for it, and the CSS hides them only when motion is allowed, so nothing waits on script
 * and reduced motion shows everything at once. It runs again after each navigation, because the footer
 * outlives the page above it.
 */
export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const pending = document.querySelectorAll('[data-reveal]:not([data-reveal="shown"])');
    // Under reduced motion, sections left waiting by an earlier page show at once, so they stay
    // visible if motion is turned back on.
    if (prefersReducedMotion()) {
      for (const section of pending) section.setAttribute('data-reveal', 'shown');
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute('data-reveal', 'shown');
        observer.unobserve(entry.target);
      }
    });
    for (const section of pending) {
      const below = section.getBoundingClientRect().top > window.innerHeight;
      section.setAttribute('data-reveal', below ? 'waiting' : 'shown');
      if (below) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
