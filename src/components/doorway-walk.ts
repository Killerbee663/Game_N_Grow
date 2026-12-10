'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { portalTransition } from './page-transition';
import { cssVar, expectArrival, portalLayers, useWalk } from './portal';
import s from './home-doorway.module.css';

/* The walk's choreography, in ms. Three footfalls climb the stones, nearest first, then the lit doorway
   lifts off the arch and grows past every screen edge. The Booking page opens at ROOM_AT. */
const FOOT_GAP = 80;
const LIFT_AT = 320;
const APPEAR = 220;
const PUSH = 470;
const ROOM_AT = LIFT_AT + PUSH;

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
  skip: HTMLButtonElement;
  steps: HTMLElement[];
  anims: Animation[];
  /** Set once the Booking page is on its way. The walk can no longer be skipped or backed out of. */
  leaving: boolean;
}

/** Everything that could take focus or a click while the light moves. The Skip button sits outside it. */
function setInert(on: boolean) {
  for (const node of document.querySelectorAll<HTMLElement>('body > header, body > main, body > footer')) node.inert = on;
}

/**
 * The lit opening, or null when too little of it is on screen to aim at. The top stone overlaps the foot
 * of the doorway, so the opening ends at that stone's tread. The rounded head must be in view, below the
 * header: the light lifts off the whole outline or not at all.
 */
function visibleDoor(world: HTMLElement): Shape | null {
  const door = world.querySelector<HTMLElement>(`.${s.door}`);
  const stone = world.querySelector<HTMLElement>(`.${s.step}`);
  const frame = world.querySelector<HTMLElement>(`.${s.archFrame}`);
  const header = document.querySelector('body > header');
  if (!door || !stone || !frame || !header) return null;
  const d = door.getBoundingClientRect();
  const top = stone.getBoundingClientRect().top;
  let bottom = top > d.top + d.height / 2 ? Math.min(d.bottom, top - 4) : d.bottom;
  if (getComputedStyle(frame).overflowY === 'clip') bottom = Math.min(bottom, frame.getBoundingClientRect().bottom);
  const height = bottom - d.top;
  const [rx = 0, ry = rx] = getComputedStyle(door).borderTopLeftRadius.split(' ').map(parseFloat);
  const visibleHeight = Math.min(bottom, innerHeight) - d.top;
  const tooSmall = d.width < 90 || height < 72;
  if (tooSmall || d.top < header.getBoundingClientRect().bottom - 1 || visibleHeight < Math.min(ry, height) * 0.8) return null;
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

/**
 * The H15 doorway walk into the Booking page, for Book a Session links clicked while the Home doorway is
 * on screen. Only the light layer scales, so the filtered stone artwork is never re-rastered mid-flight.
 * A Skip button takes focus and the page behind it is inert. Skip goes straight to the Booking page, and
 * Escape backs out to the link that started the walk. The light, dim and Skip layers live in
 * `PortalLayer`.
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

  const drop = () => {
    const w = walk.current;
    if (!w) return;
    walk.current = null;
    w.anims.forEach((a) => a.cancel());
    w.steps.forEach((step) => delete step.dataset.footfall);
    delete w.world.dataset.walking;
    delete document.documentElement.dataset.walking;
    setInert(false);
    w.skip.hidden = true;
    w.light.hidden = true;
    w.dim.hidden = true;
  };

  const go = (w: Walk, flash: boolean) => {
    w.leaving = true;
    expectArrival(flash);
    router.push(w.href, { transitionTypes: [portalTransition] });
  };

  const skip = () => {
    const w = walk.current;
    if (!w || w.leaving) return;
    drop();
    go(w, false);
  };

  const backOut = () => {
    const w = walk.current;
    if (!w || w.leaving) return;
    drop();
    const { trigger } = w;
    const fallback = document.querySelector<HTMLElement>('body > header button[aria-expanded]');
    if (trigger.isConnected && trigger.getClientRects().length) trigger.focus({ preventScroll: true });
    else if (fallback?.getClientRects().length) fallback.focus({ preventScroll: true });
    else document.getElementById('main')?.focus({ preventScroll: true });
  };

  const start = (trigger: HTMLAnchorElement, href: string) => {
    const world = worldRef.current;
    const layers = portalLayers();
    if (walk.current || !world || !layers) return false;
    const { light, dim, skip: skipButton } = layers;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const shape = visibleDoor(world);
    if (!shape) return false;

    router.prefetch(href);
    const pose = coverPose(shape);
    const flip = document.documentElement.dir === 'rtl' ? -1 : 1;
    const glide = cssVar('--ease-glide');
    const push = cssVar('--ease-push');
    const anims: Animation[] = [];
    const run = (node: Element | null, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      if (node?.getClientRects().length) anims.push(node.animate(frames, { fill: 'both', ...options }));
    };
    const one = (selector: string) => world.querySelector(selector);
    const steps = [...world.querySelectorAll<HTMLElement>(`.${s.step}`)];
    const header = document.querySelector('body > header')?.getBoundingClientRect().bottom ?? 0;

    // Footfalls climb the stones in view, nearest first. Under the wide breakpoint an open panel turns
    // the stones into tabs, which don't climb.
    const climbing = wide || !panelOpen;
    const stonesInView = climbing
      ? steps
          .filter((step) => {
            const { top, bottom } = step.getBoundingClientRect();
            return top >= header && bottom <= innerHeight;
          })
          .reverse()
      : [];
    stonesInView.forEach((step, i) => {
      run(step, [{ translate: '0 0' }, { translate: '0 2px', offset: 0.3 }, { translate: '0 0' }], {
        duration: 190,
        delay: i * FOOT_GAP,
        easing: glide,
      });
      const footfall = document.body.animate(null, { duration: i * FOOT_GAP + 1 });
      footfall.finished.then(() => (step.dataset.footfall = ''), () => {});
      anims.push(footfall);
    });

    // The title parts like a curtain, each half sliding away from the doorway. The notes and fallen
    // stones clear the view.
    const part = (dx: number) => [{ transform: 'none', opacity: 1 }, { transform: `translateX(${dx}px)`, opacity: 0 }];
    const curtain = { duration: 420, easing: cssVar('--ease-part') };
    run(one(`.${s.titleA}`), part(-80 * flip), curtain);
    run(one(`.${s.titleB}`), part(80 * flip), curtain);
    world.querySelectorAll(`.${s.titleNote}`).forEach((note) => run(note, [{ opacity: 1 }, { opacity: 0 }], { duration: 260 }));
    run(one(`.${s.rubbleLeft}`), [{ transform: 'none' }, { transform: 'translate(-12vw, 5vh)', opacity: 0.4 }], {
      duration: ROOM_AT,
      easing: push,
    });
    run(one(`.${s.rubbleRight}`), [{ transform: 'none' }, { transform: 'translate(12vw, 5vh)', opacity: 0.4 }], {
      duration: ROOM_AT,
      easing: push,
    });

    // The doorway fills with light, then hands off to one composited layer cut to its outline.
    run(one(`.${s.core}`), [{ opacity: 0 }, { opacity: 1 }], { duration: 180, delay: 120, easing: glide });
    if (!panelOpen || wide) {
      run(one(panelOpen ? `.${s.doorPanel}` : `.${s.idle}`), [{ opacity: 1 }, { opacity: 0 }], { duration: 160, delay: 100 });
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
    anims.push(light.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 72, delay: LIFT_AT - 52, fill: 'both' }));
    anims.push(
      light.animate([{ transform: 'none' }, { transform: pose.at }], { duration: PUSH, delay: LIFT_AT, easing: push, fill: 'both' }),
    );
    anims.push(dim.animate([{ opacity: 0 }, { opacity: 0.64 }], { duration: APPEAR, delay: LIFT_AT, easing: glide, fill: 'both' }));

    const w: Walk = { trigger, href, world, light, dim, skip: skipButton, steps, anims, leaving: false };
    walk.current = w;
    world.dataset.walking = '';
    document.documentElement.dataset.walking = '';
    setInert(true);
    skipButton.hidden = false;
    skipButton.focus({ preventScroll: true });

    // Timed on the animation clock, so the Booking page opens in step with the light.
    const arrive = document.body.animate(null, { duration: ROOM_AT });
    arrive.finished.then(() => walk.current === w && go(w, true), () => {});
    anims.push(arrive);
    return true;
  };
  useWalk(start, skip);

  // Escape backs out. Resizing, or turning on reduced motion, skips straight to the Booking page.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !walk.current) return;
      event.preventDefault();
      backOut();
    };
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => motion.matches && skip();
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', skip);
    motion.addEventListener('change', onMotion);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', skip);
      motion.removeEventListener('change', onMotion);
    };
  });

  // The Booking page replaces Home in one commit. The page comes back to life here, before
  // `PortalLayer` focuses the Booking page's heading.
  useLayoutEffect(() => drop, []);
}
