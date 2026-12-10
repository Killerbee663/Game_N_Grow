'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, type ComponentProps } from 'react';
import { cssVar, isPlainClick, prefersReducedMotion } from './motion';

/**
 * Starts the doorway walk toward `href`, or returns false when it can't run, so the link navigates as
 * usual. Only the Home doorway registers one.
 */
type WalkStarter = (trigger: HTMLAnchorElement, href: string) => boolean;

interface PortalLayers {
  light: HTMLDivElement;
  dim: HTMLDivElement;
  skip: HTMLButtonElement;
}

// One document per route tree, so the walk's registry is module state. Only effects and event handlers
// touch it.
const portal: {
  start: WalkStarter | null;
  skip: (() => void) | null;
  layers: PortalLayers | null;
  /** Set as the walk navigates: the page it expects, and whether a full walk ends in a light fade. */
  arrival: { pathname: string; flash: boolean } | null;
} = { start: null, skip: null, layers: null, arrival: null };

/** Called by the walk as it navigates to the Booking page. */
export function expectArrival(pathname: string, flash: boolean) {
  portal.arrival = { pathname, flash };
}

/** The walk's layers, once the root layout has mounted them. */
export function portalLayers() {
  return portal.layers;
}

/**
 * The doorway walk's light, dim and Skip layers, and the Booking page's arrival. It sits in the root
 * layout after the footer, outside the content the walk makes inert, and outlasts the Home page the walk
 * starts on.
 */
export function PortalLayer({ skipLabel }: { skipLabel: string }) {
  const light = useRef<HTMLDivElement>(null);
  const dim = useRef<HTMLDivElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!light.current || !dim.current || !skip.current) return;
    portal.layers = { light: light.current, dim: dim.current, skip: skip.current };
    // A page left mid-navigation and restored by Back must not carry an arrival into a later visit.
    const forgetArrival = () => (portal.arrival = null);
    window.addEventListener('pagehide', forgetArrival);
    return () => {
      portal.layers = null;
      window.removeEventListener('pagehide', forgetArrival);
    };
  }, []);

  // Runs before paint in the commit that shows the Booking page, the same commit that hides the walk's
  // light, so the light never blinks off between the two pages. When the page's content arrives after its
  // address, the heading is awaited. Any other page clears the arrival.
  useLayoutEffect(() => {
    const arrival = portal.arrival;
    portal.arrival = null;
    const main = document.getElementById('main');
    if (arrival?.pathname !== pathname || !main) return;
    const land = () => {
      const heading = main.querySelector('h1');
      if (!heading) return false;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      const layer = flash.current;
      if (!arrival.flash || !layer || prefersReducedMotion()) return true;
      layer.hidden = false;
      const fade = layer.animate([{ opacity: 0.52 }, { opacity: 0 }], { duration: 240, easing: cssVar('--ease-glide') });
      fade.finished.finally(() => (layer.hidden = true)).catch(() => {});
      return true;
    };
    if (land()) return;
    const observer = new MutationObserver(() => land() && observer.disconnect());
    observer.observe(main, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <>
      <div
        ref={dim}
        hidden
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[95] bg-[radial-gradient(ellipse_70%_70%_at_50%_50%,rgb(2_13_12/.3),rgb(2_13_12/.78))] opacity-0 will-change-[opacity]"
      />
      <div
        ref={light}
        hidden
        aria-hidden="true"
        className="pointer-events-none fixed z-[96] bg-(image:--door-light) will-change-[transform,opacity]"
      />
      <div
        ref={flash}
        hidden
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[97] bg-(image:--door-light) opacity-0"
      />
      <button
        ref={skip}
        type="button"
        hidden
        onClick={() => portal.skip?.()}
        // Everything behind the light is inert, so Tab would leave the page. It stays on Skip instead.
        onKeyDown={(event) => event.key === 'Tab' && event.preventDefault()}
        className="fixed end-4 bottom-[max(16px,env(safe-area-inset-bottom))] z-[98] min-h-11 cursor-pointer rounded-full border border-[#87cbc0] bg-[rgb(4_26_24/.92)] px-[18px] py-2 font-bold text-white shadow-[0_10px_30px_rgb(1_8_7/.6)] transition-[background-color,translate] duration-(--motion-press) hover:bg-[#0d4742] motion-safe:active:translate-y-px"
      >
        {skipLabel}
      </button>
    </>
  );
}

/** Registers the page's walk while it is mounted. The latest `start` and `skip` always run. */
export function useWalk(start: WalkStarter, skip: () => void) {
  // A ref, not an effect event: `BookLink` calls `start` from a click handler.
  const latest = useRef({ start, skip });
  useEffect(() => {
    latest.current = { start, skip };
  });
  useEffect(() => {
    const run: WalkStarter = (trigger, href) => latest.current.start(trigger, href);
    const skipNow = () => latest.current.skip();
    portal.start = run;
    portal.skip = skipNow;
    return () => {
      if (portal.start === run) portal.start = null;
      if (portal.skip === skipNow) portal.skip = null;
    };
  }, []);
}

/**
 * A link to the Booking page. A plain pointer click walks through the doorway when the Home page has
 * one on screen. Keyboard activation (`detail` is 0) and every other case navigate straight away.
 */
export function BookLink({ onClick, ...props }: ComponentProps<typeof Link> & { href: string }) {
  return (
    <Link
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || !isPlainClick(event) || event.detail === 0) return;
        if (portal.start?.(event.currentTarget, props.href)) event.preventDefault();
      }}
    />
  );
}
