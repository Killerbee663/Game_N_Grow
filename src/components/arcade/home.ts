import { setupMenu } from '../menu';
import { setupPicker } from './picker';
import { motion } from './motion';
import { setupGuide } from './guide';

const world = document.querySelector<HTMLElement>('.world')!;
const root = document.documentElement;
const locale = root.lang === 'ar' ? 'ar' : 'en';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const pause = world.querySelector<HTMLButtonElement>('.motion-toggle')!;
const drawer = document.getElementById('drawer')!;
const chamber = document.getElementById('chamber')!;
const crossing = document.querySelector<HTMLElement>('.crossing')!;
const skip = crossing.querySelector('button')!;
const storageKey = 'gamengrow.home.motion';
let paused = false;
try { paused = localStorage.getItem(storageKey) === 'paused'; } catch { /* Per-visit preference. */ }
const still = () => reduce.matches || paused;
const walking = () => !crossing.hidden;
const idle = (run: () => void) => typeof requestIdleCallback === 'function' ? requestIdleCallback(run) : setTimeout(run, 0);

if (process.env.NODE_ENV === 'production') setupMenu();
const booking = setupPicker(locale);
const garden = motion({ world, still, walking, idle, messages: JSON.parse(world.dataset.signs!),
  atHome: () => chamber.hasAttribute('aria-hidden') && drawer.hidden && !walking() });
const guide = setupGuide(world, garden, still, (trigger, keyboard) => {
  if (keyboard || !walk(trigger, booking())) location.assign(booking());
});

// Keep the current Booking destination until the booking room is ready.
let departure: { trigger: HTMLElement; href: string; timer: number } | undefined;
const background = document.querySelectorAll<HTMLElement>('body > a, .topbar, #drawer, .world, .foot');
function reset() {
  if (!departure) return;
  const { trigger, timer } = departure;
  departure = undefined;
  clearTimeout(timer);
  crossing.hidden = true;
  crossing.classList.remove('walking', 'filled');
  garden.camera.finish();
  for (const node of background) node.inert = false;
  trigger.focus({ preventScroll: true });
  garden.refresh(true);
}
function arrive() {
  if (!departure || crossing.classList.contains('filled')) return;
  const { href } = departure;
  clearTimeout(departure.timer);
  garden.camera.halt();
  crossing.classList.remove('walking');
  crossing.classList.add('filled');
  departure.timer = window.setTimeout(reset, 1200);
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- Home ships without the client router.
  location.assign(href);
}
function walk(trigger: HTMLElement, href: string) {
  if (still() || walking()) return false;
  guide.settleGate();
  const shot = garden.camera.frame();
  if (!shot || shot.offstage) return false;
  garden.settle();
  crossing.hidden = false;
  departure = { trigger, href, timer: window.setTimeout(arrive, 1500) };
  skip.focus({ preventScroll: true });
  for (const node of background) node.inert = true;
  garden.refresh(true);
  garden.camera.walk(shot, arrive);
  return true;
}
crossing.addEventListener('animationend', e => { if (e.animationName === 'spill') arrive(); });
crossing.addEventListener('click', arrive);
document.addEventListener('keydown', e => {
  if (!walking()) return;
  if (e.key === 'Tab' || e.key === 'Escape') e.preventDefault();
  if (e.key === 'Escape') reset();
});
document.addEventListener('click', e => {
  if (e.defaultPrevented || !e.detail || e.button || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  const link = e.target instanceof Element && e.target.closest('a');
  if (!link || link.target || !link.hasAttribute('data-book')) return;
  if (walk(link, link.href)) e.preventDefault();
});
window.addEventListener('pagehide', reset);
window.addEventListener('resize', arrive);

function syncMotion() {
  pause.hidden = reduce.matches;
  pause.setAttribute('aria-pressed', String(paused));
  pause.setAttribute('aria-label', (paused ? pause.dataset.resume : pause.dataset.pause)!);
  if (still()) {
    arrive();
    guide.settleGate();
    garden.settle();
  }
  for (const layer of world.querySelectorAll('[data-light-mode], .sun, .harvest')) layer.classList.toggle('still', still());
  garden.refresh(true);
}
pause.addEventListener('click', () => {
  paused = !paused;
  try { localStorage.setItem(storageKey, paused ? 'paused' : 'on'); } catch { /* Per-visit preference. */ }
  syncMotion();
});
reduce.addEventListener('change', syncMotion);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) garden.settle();
  garden.refresh();
});
syncMotion();
garden.intro(garden.prepare);
