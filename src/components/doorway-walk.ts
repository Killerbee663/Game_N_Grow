import { useRouter } from 'next/navigation';
import { useEffect, useEffectEvent, useLayoutEffect, useRef, type RefObject } from 'react';
import { cssVar, prefersReducedMotion } from './motion';
import { portalTransition } from './page-transition';
import { expectArrival, portalLayers, useWalk } from './portal';
import s from './home-doorway.module.css';

/* The walk's choreography, in ms. Three footfalls climb the stones, nearest first. The lit doorway then
   hands over to the light layer, which grows past every screen edge. The Booking page opens at ROOM_AT. */
const FOOT_GAP_MS = 80;
const LIFT_AT_MS = 320;
const DIM_MS = 220;
const PUSH_MS = 470;
const ROOM_AT_MS = LIFT_AT_MS + PUSH_MS;
/** How long the light waits once the Booking page is requested. Then it lifts and Home is usable while
    the page finishes loading. */
const STALL_MS = 1200;

/** Everything the walk makes inert: the skip link, header, main and footer. Its own layers sit outside. */
const PAGE_CONTENT = 'body > a, body > header, body > main, body > footer';

/** The lit opening as the visitor sees it, in viewport pixels. */
interface Shape {
  left: number;
  top: number;
  width: number;
  height: number;
  rx: number;
  ry: number;
}

interface Walk {
  trigger: HTMLAnchorElement;
  href: string;
  world: HTMLElement;
  light: HTMLElement;
  dim: HTMLElement;
  skipButton: HTMLButtonElement;
  steps: HTMLElement[];
  anims: Animation[];
  /** The light and dim animations, which Skip runs to their end so the light covers the screen at once. */
  cover: Animation[];
  /** Set once the Booking page is on its way. Skip and Escape no longer apply. */
  leaving: boolean;
  /** Lifts the light if the Booking page is slow to arrive. */
  stallTimer?: number;
}

function setInert(on: boolean) {
  for (const node of document.querySelectorAll<HTMLElement>(PAGE_CONTENT)) node.inert = on;
}

const headerBottom = () => document.querySelector('body > header')?.getBoundingClientRect().bottom ?? 0;

/**
 * The lit opening, or null when too little of it is on screen to aim at. The top stone overlaps the foot
 * of the doorway, so the opening ends at that stone's tread. The rounded head must be in view, below the
 * header, because the light starts as a copy of the whole outline.
 */
function visibleDoor(world: HTMLElement): Shape | null {
  const door = world.querySelector<HTMLElement>(`.${s.door}`);
  const stone = world.querySelector<HTMLElement>(`.${s.step}`);
  const frame = world.querySelector<HTMLElement>(`.${s.archFrame}`);
  if (!door || !stone || !frame) return null;
  const d = door.getBoundingClientRect();
  const top = stone.getBoundingClientRect().top;
  let bottom = top > d.top + d.height / 2 ? Math.min(d.bottom, top - 4) : d.bottom;
  if (getComputedStyle(frame).overflowY === 'clip') bottom = Math.min(bottom, frame.getBoundingClientRect().bottom);
  const height = bottom - d.top;
  const [rx = 0, ry = rx] = getComputedStyle(door).borderTopLeftRadius.split(' ').map(parseFloat);
  const visibleHeight = Math.min(bottom, innerHeight) - d.top;
  const tooSmall = d.width < 90 || height < 72;
  if (tooSmall || d.top < headerBottom() - 1 || visibleHeight < Math.min(ry, height) * 0.8) return null;
  return { left: d.left, top: d.top, width: d.width, height, rx, ry: Math.min(ry, height) };
}

/**
 * Aims the flat middle of the opening at the screen centre and grows it until its rounded head and every
 * edge are past the viewport. The origin is the opening's own centre, so `translate(dx, dy) scale(s)`
 * covers the screen.
 */
function coverPose(shape: Shape) {
  const ox = shape.left + shape.width / 2;
  const oy = shape.top + Math.min(shape.height * 0.72, (shape.ry + shape.height) / 2);
  // 1.25 keeps the screen corners inside the opaque middle of the light's gradient.
  const span = Math.max(shape.height * 0.48, shape.height - shape.ry);
  const scale = 1.25 * Math.max(innerWidth / shape.width, innerHeight / span);
  return { ox, oy, at: `translate(${innerWidth / 2 - ox}px, ${innerHeight / 2 - oy}px) scale(${scale})` };
}

/** A timer on the animation clock, so timed steps stay in step with the motion. Cancel it like any animation. */
function cue(ms: number, then: () => void) {
  const timer = document.body.animate(null, { duration: ms });
  timer.finished.then(then, () => {});
  return timer;
}

/**
 * The H15 doorway walk into the Booking page, for Book a Session links clicked while the Home doorway is
 * on screen. Only the light layer scales, so the filtered stone artwork is never re-rastered mid-flight.
 * A Skip button takes focus and the page behind it is inert. Skip goes straight to the Booking page, and
 * Escape backs out to the link that started the walk. The light stays up until the Booking page replaces
 * Home. The light, dim and Skip layers live in `PortalLayer`.
 */
export function useDoorwayWalk({
  world: worldRef,
  panelOpen,
  wide,
}: {
  world: RefObject<HTMLElement | null>;
  panelOpen: boolean;
  wide: boolean;
}) {
  const router = useRouter();
  const walk = useRef<Walk | null>(null);

  // Removes every trace of the walk: its animations, its layers and the inert page.
  const endWalk = () => {
    const w = walk.current;
    if (!w) return;
    walk.current = null;
    window.clearTimeout(w.stallTimer);
    w.anims.forEach((a) => a.cancel());
    w.steps.forEach((step) => delete step.dataset.footfall);
    delete w.world.dataset.walking;
    delete document.documentElement.dataset.walking;
    setInert(false);
    w.skipButton.hidden = true;
    w.light.hidden = true;
    w.dim.hidden = true;
  };

  // Focus goes back to the link that started the walk, or the menu button when that link sat in the
  // closed phone menu.
  const returnFocus = (w: Walk) => {
    const fallback = document.querySelector<HTMLElement>('body > header button[aria-expanded]');
    if (w.trigger.isConnected && w.trigger.getClientRects().length) w.trigger.focus({ preventScroll: true });
    else if (fallback?.getClientRects().length) fallback.focus({ preventScroll: true });
    else document.getElementById('main')?.focus({ preventScroll: true });
  };

  // Opens the Booking page under the light, which stays up until the Booking page replaces Home. If Home
  // is still showing after STALL_MS, the light lifts and Home is usable while the navigation finishes;
  // the Booking page still lands with focus on its heading.
  const openBooking = (w: Walk, fullWalk: boolean) => {
    w.leaving = true;
    w.skipButton.hidden = true;
    expectArrival(new URL(w.href, location.href).pathname, fullWalk);
    router.push(w.href, { transitionTypes: [portalTransition] });
    w.stallTimer = window.setTimeout(() => {
      if (walk.current !== w) return;
      // The light is gone, so the late arrival focuses the heading without a fade.
      expectArrival(new URL(w.href, location.href).pathname, false);
      endWalk();
      returnFocus(w);
    }, STALL_MS);
  };

  // Ends the walk at once and opens the Booking page with no light, for a walk that can't continue.
  const leaveWithoutLight = (w: Walk) => {
    endWalk();
    returnFocus(w);
    openBooking(w, false);
  };

  // Skip covers the screen with the light at once when it is already showing. Before it shows, there is
  // nothing to hold, so the walk ends and the page opens directly.
  const skip = () => {
    const w = walk.current;
    if (!w || w.leaving) return;
    if (Number(getComputedStyle(w.light).opacity) === 0) return leaveWithoutLight(w);
    w.anims.forEach((a) => a.pause());
    w.cover.forEach((a) => a.finish());
    openBooking(w, false);
  };

  // A resize makes the light's shape stale, and reduced motion asks for no movement. Once the Booking
  // page is on its way, the walk ends and that navigation finishes without the light fade.
  const cancel = () => {
    const w = walk.current;
    if (!w) return;
    if (!w.leaving) return leaveWithoutLight(w);
    expectArrival(new URL(w.href, location.href).pathname, false);
    endWalk();
    returnFocus(w);
  };

  const backOut = () => {
    const w = walk.current;
    if (!w || w.leaving) return;
    endWalk();
    returnFocus(w);
  };

  const start = (trigger: HTMLAnchorElement, href: string) => {
    const world = worldRef.current;
    const layers = portalLayers();
    if (walk.current || !world || !layers || prefersReducedMotion()) return false;
    const shape = visibleDoor(world);
    if (!shape) return false;

    router.prefetch(href);
    const { light, dim, skip: skipButton } = layers;
    const pose = coverPose(shape);
    const flip = document.documentElement.dir === 'rtl' ? -1 : 1;
    const glideEase = cssVar('--ease-glide');
    const pushEase = cssVar('--ease-push');
    const anims: Animation[] = [];
    const animate = (node: Element | null, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      if (node?.getClientRects().length) anims.push(node.animate(frames, { fill: 'both', ...options }));
    };
    const find = (className: string | undefined) => world.querySelector(`.${className}`);
    const steps = [...world.querySelectorAll<HTMLElement>(`.${s.step}`)];
    const top = headerBottom();

    // Footfalls climb the stones in view, nearest first: each dips 2px and its tread flashes. Under the
    // wide breakpoint an open panel turns the stones into tabs, which stay still.
    const climbing = wide || !panelOpen;
    const stonesInView = climbing
      ? steps.filter((step) => step.getBoundingClientRect().top >= top && step.getBoundingClientRect().bottom <= innerHeight).reverse()
      : [];
    stonesInView.forEach((step, i) => {
      animate(step, [{ translate: '0 0' }, { translate: '0 2px', offset: 0.3 }, { translate: '0 0' }], {
        duration: 190,
        delay: i * FOOT_GAP_MS,
        easing: glideEase,
      });
      anims.push(cue(i * FOOT_GAP_MS + 1, () => walk.current?.anims === anims && (step.dataset.footfall = '')));
    });

    // Each title half slides 80px away from the doorway and fades. The notes fade, and the fallen stones
    // slide out toward the screen edges. `translate` sits outside the left stones' mirroring `scale`.
    const slideAway = (dx: number) => [{ transform: 'none', opacity: 1 }, { transform: `translateX(${dx}px)`, opacity: 0 }];
    const titleTiming = { duration: 420, easing: cssVar('--ease-part') };
    animate(find(s.titleA), slideAway(-80 * flip), titleTiming);
    animate(find(s.titleB), slideAway(80 * flip), titleTiming);
    world.querySelectorAll(`.${s.titleNote}`).forEach((note) => animate(note, [{ opacity: 1 }, { opacity: 0 }], { duration: 260 }));
    for (const [className, dx] of [[s.rubbleLeft, -12], [s.rubbleRight, 12]] as const) {
      animate(find(className), [{ translate: '0 0' }, { translate: `${dx}vw 5vh`, opacity: 0.4 }], {
        duration: ROOM_AT_MS,
        easing: pushEase,
      });
    }

    // The doorway fills with light. Then the light layer, placed exactly over the opening, takes over and
    // grows to cover the screen.
    animate(find(s.core), [{ opacity: 0 }, { opacity: 1 }], { duration: 180, delay: 120, easing: glideEase });
    if (!panelOpen || wide) {
      animate(find(panelOpen ? s.doorPanel : s.idle), [{ opacity: 1 }, { opacity: 0 }], { duration: 160, delay: 100 });
    }
    Object.assign(light.style, {
      left: `${shape.left}px`,
      top: `${shape.top}px`,
      width: `${shape.width}px`,
      height: `${shape.height}px`,
      borderRadius: `${shape.rx}px ${shape.rx}px 0 0 / ${shape.ry}px ${shape.ry}px 0 0`,
      transformOrigin: `${pose.ox - shape.left}px ${pose.oy - shape.top}px`,
    });
    light.hidden = false;
    dim.hidden = false;
    const cover = [
      light.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 72, delay: LIFT_AT_MS - 52, fill: 'both' }),
      light.animate([{ transform: 'none' }, { transform: pose.at }], {
        duration: PUSH_MS,
        delay: LIFT_AT_MS,
        easing: pushEase,
        fill: 'both',
      }),
      dim.animate([{ opacity: 0 }, { opacity: 0.64 }], { duration: DIM_MS, delay: LIFT_AT_MS, easing: glideEase, fill: 'both' }),
    ];
    anims.push(...cover);

    const w: Walk = { trigger, href, world, light, dim, skipButton, steps, anims, cover, leaving: false };
    walk.current = w;
    world.dataset.walking = '';
    document.documentElement.dataset.walking = '';
    setInert(true);
    skipButton.hidden = false;
    skipButton.focus({ preventScroll: true });
    anims.push(cue(ROOM_AT_MS, () => walk.current === w && openBooking(w, true)));
    return true;
  };
  useWalk(start, skip);

  // Escape backs out. Resizing, or turning on reduced motion, ends the walk and opens the Booking page
  // without light. Leaving the page, including a full page load, ends the walk, so a page restored by
  // Back is never left covered.
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !walk.current) return;
    event.preventDefault();
    backOut();
  });
  const onCancel = useEffectEvent(() => cancel());
  const onLeave = useEffectEvent(() => endWalk());
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => motion.matches && onCancel();
    const key = (event: KeyboardEvent) => onKey(event);
    const resize = () => onCancel();
    const leave = () => onLeave();
    document.addEventListener('keydown', key);
    window.addEventListener('resize', resize);
    window.addEventListener('pagehide', leave);
    motion.addEventListener('change', onMotion);
    return () => {
      document.removeEventListener('keydown', key);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pagehide', leave);
      motion.removeEventListener('change', onMotion);
    };
  }, []);

  // The Booking page replaces Home in one commit. This cleanup removes inert and the light in that
  // commit, before `PortalLayer` focuses the Booking page's heading.
  useLayoutEffect(() => () => onLeave(), []);
}
