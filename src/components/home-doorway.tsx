'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent, type MouseEvent } from 'react';
import type { Dictionary } from '../content/en';
import type { Locale } from '../lib/locale';
import { howItWorksId, routeHref } from '../lib/routes';
import controllerSprout from '../assets/home/controller-sprout.webp';
import { DoorwayPanel, usePicker, type PanelKey } from './doorway-panels';
import { useDoorwayWalk } from './doorway-walk';
import { isPlainClick } from './motion';
import s from './home-doorway.module.css';

type HomeCopy = Pick<Dictionary, 'home' | 'brand' | 'formats' | 'ageBands' | 'price'>;

/** The stones from the top of the stair, next to the doorway, down to the widest stone at the front. */
const stepKeys = ['how', 'formats', 'book'] as const satisfies readonly PanelKey[];

/** From this width the open panel fills the lit doorway. Below it, the panel sits under the stones. */
const wideQuery = '(width >= 1200px)';

function subscribeWide(onChange: () => void) {
  const query = window.matchMedia(wideQuery);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/** Growth glyphs engraved on the stones: a seed, a sprout, then the three-leaf sprout from the logo. */
function Glyph({ step }: { step: PanelKey }) {
  return (
    <svg className={s.glyph} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path className={s.soil} d="M4 20.5h16" />
      {step === 'how' && (
        <path className={s.leaf} d="M12 18c-2.7 0-4.2-2-4.2-4.4 0-2.9 2.5-5.4 4.2-6.6 1.7 1.2 4.2 3.7 4.2 6.6 0 2.4-1.5 4.4-4.2 4.4z" />
      )}
      {step === 'formats' && (
        <>
          <path d="M12 20.5v-8.5" />
          <path className={s.leaf} d="M12 15.2c-.9-3.2-3.6-4.9-6.8-4.5 0 3.2 2.8 5.3 6.8 4.5z" />
          <path className={s.leaf} d="M12 13.2c.9-3.2 3.6-4.9 6.8-4.5 0 3.2-2.8 5.3-6.8 4.5z" />
        </>
      )}
      {step === 'book' && (
        <>
          <path d="M12 20.5V9.5" />
          <path className={s.leaf} d="M12 9.5c-2.1-2.1-2.1-5.3 0-7.5 2.1 2.2 2.1 5.4 0 7.5z" />
          <path className={s.leaf} d="M12 16c-1-3.3-3.9-5-7.4-4.6 0 3.4 3.1 5.5 7.4 4.6z" />
          <path className={s.leaf} d="M12 13.6c1-3.3 3.9-5 7.4-4.6 0 3.4-3.1 5.5-7.4 4.6z" />
        </>
      )}
    </svg>
  );
}

/**
 * The Home page scene from the H15 design: the client's stone arch on the teal lattice, the title split
 * across it on wide screens, the curved tagline, the controller mark in the lit doorway and three stone
 * steps. The steps and the controller mark open the booking preview panels. They stay real links, so
 * the static page and modified clicks still reach the Services and Booking pages. A Book a Session link
 * clicked while the doorway is on screen walks through it into the Booking page (`doorway-walk.ts`);
 * the Book stone itself opens the booking rules first.
 */
export function HomeDoorway({ locale, copy }: { locale: Locale; copy: HomeCopy }) {
  const { home, brand } = copy;
  const howHref = `${routeHref('services', locale)}#${howItWorksId}`;
  const stepHrefs = {
    how: howHref,
    formats: routeHref('services', locale),
    book: routeHref('book', locale),
  } satisfies Record<PanelKey, string>;

  const panelId = useId();
  const picker = usePicker();
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(wideQuery).matches, () => false);
  const [open, setOpen] = useState<PanelKey | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // The control that opened the panels, which gets focus back when they close.
  const trigger = useRef<HTMLElement | null>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  useDoorwayWalk({ world: worldRef, panelOpen: open !== null, wide });

  // The arch glow loops, so it pauses while the doorway is scrolled out of view.
  useEffect(() => {
    const world = worldRef.current;
    const door = world?.querySelector(`.${s.door}`);
    if (!world || !door) return;
    const observer = new IntersectionObserver(([entry]) => {
      world.toggleAttribute('data-offscreen', !entry?.isIntersecting);
    });
    observer.observe(door);
    return () => observer.disconnect();
  }, []);

  // A newly shown panel takes focus at its heading. The panel moves between the doorway and the room
  // when the screen crosses the wide breakpoint, so that move refocuses the heading too.
  useEffect(() => {
    if (open === null) {
      trigger.current?.focus();
      trigger.current = null;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    // Wide screens bring as much of the doorway into view as fits, and the heading always.
    if (wide) panelRef.current?.scrollIntoView({ block: 'nearest' });
    headingRef.current?.scrollIntoView({ block: 'nearest' });
  }, [open, wide]);

  const openFrom = (panel: PanelKey, event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    trigger.current = event.currentTarget;
    if (panel === open) headingRef.current?.focus();
    else setOpen(panel);
  };

  // Escape closes the panel from anywhere in the scene, including the stones. An open select
  // handles its own Escape first.
  const closeOnEscape = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape' || open === null) return;
    event.preventDefault();
    setOpen(null);
  };

  // Under the wide breakpoint an open panel turns the stones into tabs that show their short labels.
  const tabs = !wide && open !== null;

  const panel = open && (
    <div ref={panelRef} className={wide ? s.doorPanel : s.room}>
      <DoorwayPanel
        id={panelId}
        panel={open}
        placement={wide ? 'door' : 'room'}
        locale={locale}
        copy={copy}
        picker={picker}
        headingRef={headingRef}
        onOpen={setOpen}
        onClose={() => setOpen(null)}
      />
    </div>
  );

  return (
    <div ref={worldRef} className={s.world} data-open={open ?? undefined} onKeyDown={closeOnEscape}>
      <div className={s.wings} aria-hidden="true" />
      <div className={s.bay} aria-hidden="true" />

      {/* On wide screens the title splits across the arch, one half on each side of the doorway. */}
      <div className={s.title}>
        <h1 className={s.titleWords}>
          <span className={`${s.titleHalf} ${s.titleA}`}>
            <span className={s.titleWord}>{home.titleFirst}</span>
          </span>{' '}
          <span className={`${s.titleHalf} ${s.titleB}`}>
            <span className={s.titleWord}>{home.titleSecond}</span>
          </span>
        </h1>
        <p className={`${s.titleNote} ${s.noteA}`}>{home.lead}</p>
        <p className={`${s.titleNote} ${s.noteB}`}>{home.policy}</p>
      </div>

      <div className={`${s.rubble} ${s.rubbleLeft}`} aria-hidden="true" />
      <div className={`${s.rubble} ${s.rubbleRight}`} aria-hidden="true" />

      <div className={s.center}>
        {/* Under the wide breakpoint an open panel crops the arch to its crown. */}
        <div className={s.archFrame}>
          <div className={s.arch}>
            {/* The client's arch artwork. Only the pillar block repeats, so the arch never stretches the stones. */}
            <div className={`${s.layer} ${s.stoneBase}`} aria-hidden="true" />
            <div className={`${s.layer} ${s.stoneLit}`} aria-hidden="true" />
            <svg className={s.tagline} viewBox="0 0 882 655" role="img" aria-label={brand.tagline}>
              <defs>
                <path id="tagline-curve" d="M 88,430 A 353,335 0 0,1 794,430" />
              </defs>
              <text>
                <textPath href="#tagline-curve" startOffset="50%" textAnchor="middle">
                  {brand.tagline}
                </textPath>
              </text>
            </svg>

            <div className={s.door}>
              <div className={s.aura} aria-hidden="true" />
              {/* Two drawings, so each ring set turns as a whole element, which the compositor can move. */}
              <svg className={`${s.geo} ${s.geoOuter}`} viewBox="0 0 400 400" aria-hidden="true" focusable="false">
                <circle cx="200" cy="200" r="168" className={s.geoA} strokeDasharray="6 9" />
                <circle cx="200" cy="200" r="154" className={s.geoB} />
              </svg>
              <svg className={`${s.geo} ${s.geoInner}`} viewBox="0 0 400 400" aria-hidden="true" focusable="false">
                <rect x="108" y="108" width="184" height="184" className={s.geoC} />
                <rect x="108" y="108" width="184" height="184" className={s.geoD} transform="rotate(45 200 200)" />
                <circle cx="200" cy="200" r="118" className={s.geoE} strokeDasharray="2 8" />
              </svg>

              {/* The light on the far side, which floods the doorway as the walk starts. */}
              <div className={s.core} aria-hidden="true" />

              {/* Hidden rather than removed while a panel is open, so focus can return to it. */}
              <div className={s.idle} hidden={open !== null}>
                {/* The logo's own START button is the cue. */}
                <Link href={howHref} className={s.emblem} aria-label={home.pressLabel} onClick={(event) => openFrom('how', event)}>
                  <span className={s.halo} aria-hidden="true" />
                  <span className={s.pad}>
                    <Image src={controllerSprout} alt="" preload />
                    <span className={s.startRing} aria-hidden="true" />
                  </span>
                  <span className={s.press}>{home.press}</span>
                </Link>
              </div>

              {wide && panel}
            </div>
          </div>
        </div>

        <nav className={s.steps} aria-label={home.stepsLabel}>
          {stepKeys.map((key) => (
            <Link
              key={key}
              href={stepHrefs[key]}
              className={s.step}
              aria-expanded={open === key}
              aria-controls={open === key ? panelId : undefined}
              onClick={(event) => openFrom(key, event)}
            >
              <span className={s.tread} aria-hidden="true" />
              <span className={s.mark} aria-hidden="true">
                <Glyph step={key} />
                <span className={s.cue}>{home.steps[key].cue}</span>
              </span>
              {/* The visible label is the accessible name, so voice control can use what it shows. */}
              {tabs ? (
                <span className={s.short}>{home.steps[key].short}</span>
              ) : (
                <span className={s.lbl}>{home.steps[key].label}</span>
              )}
            </Link>
          ))}
        </nav>

        <div className={s.grass} aria-hidden="true" />

        {!wide && panel}
      </div>
    </div>
  );
}
