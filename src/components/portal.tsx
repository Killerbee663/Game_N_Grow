'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, type ComponentProps, type MouseEvent } from 'react';

/**
 * Starts the doorway walk toward `href`, or returns false when it can't run, so the link navigates as
 * usual. Only the Home doorway registers one.
 */
type WalkStarter = (trigger: HTMLAnchorElement, href: string) => boolean;

/** The walk's layers, which sit outside the header, main and footer so the walk can make those inert. */
export interface PortalLayers {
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
  /** Set as the walk navigates. The next page lands with focus on its heading, and a light fade after a full walk. */
  arrival: { flash: boolean } | null;
} = { start: null, skip: null, layers: null, arrival: null };

/** Called by the walk as it navigates to the Booking page. */
export function expectArrival(flash: boolean) {
  portal.arrival = { flash };
}

/**
 * The doorway walk's layers and the Booking page's arrival. It sits in the root layout after the
 * footer, so it outlasts the Home page the walk starts on.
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
    return () => {
      portal.layers = null;
    };
  }, []);

  // Runs before paint in the commit that shows the Booking page, the same commit that hides the walk's
  // light, so the light never blinks off between the two pages.
  useLayoutEffect(() => {
    const arrival = portal.arrival;
    if (!arrival) return;
    portal.arrival = null;
    (document.querySelector<HTMLElement>('main h1[tabindex]') ?? document.getElementById('main'))?.focus({
      preventScroll: true,
    });
    if (arrival.flash) {
      flash.current?.animate([{ opacity: 0.52 }, { opacity: 0 }], { duration: 240, easing: cssVar('--ease-glide') });
    }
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

/** Reads a motion token, such as an easing curve, for the Web Animations API. */
export function cssVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** The walk's layers, once the root layout has mounted them. */
export function portalLayers() {
  return portal.layers;
}

/**
 * Registers the page's walk while it is mounted. `start` and `skip` may change on every render; the
 * latest ones run.
 */
export function useWalk(start: WalkStarter, skip: () => void) {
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

/** A plain left click. Modified and middle clicks follow the link, so a new tab still works. */
export function isPlainClick(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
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
