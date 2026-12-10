import type { MouseEvent } from 'react';

/** Reads a motion token, such as an easing curve, for the Web Animations API. */
export function cssVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** True when the visitor's device asks for reduced motion. Script animations check it before they start. */
export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** A plain left click. Modified and middle clicks follow the link, so a new tab still works. */
export function isPlainClick(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}
