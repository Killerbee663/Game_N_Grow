import { prefersReducedMotion } from './motion';

/** Reveal each section once. Only sections below the fold wait for a scroll. */
export function setupScrollReveal() {
  const pending = document.querySelectorAll('[data-reveal]:not([data-reveal="shown"])');
  // Keep sections visible if the visitor later turns motion back on.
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
}
