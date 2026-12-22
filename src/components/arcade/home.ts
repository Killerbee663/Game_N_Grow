import { setupMenu } from '../menu';
import { setupBooking } from '../booking';
import { bookingHref } from '../../lib/routes';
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
const room = document.querySelector<HTMLDialogElement>('#room')!;
const heading = document.getElementById('room-title')!;
heading.autofocus = true;
const storageKey = 'gamengrow.home.motion';
let paused = false;
try { paused = localStorage.getItem(storageKey) === 'paused'; } catch { /* Per-visit preference. */ }
const still = () => reduce.matches || paused;
const walking = () => !crossing.hidden || room.open;
const idle = (run: () => void) => typeof requestIdleCallback === 'function' ? requestIdleCallback(run) : setTimeout(run, 0);

if (process.env.NODE_ENV === 'production') setupMenu();
const picker = setupPicker(locale);
const booking = setupBooking(locale, picker.update);
const garden = motion({ world, still, walking, idle, messages: JSON.parse(world.dataset.signs!),
  atHome: () => chamber.hasAttribute('aria-hidden') && drawer.hidden && !walking() });
const guide = setupGuide(world, garden, still, idle, enter);

let trigger: HTMLElement | undefined;
let walkTimer: number;
let readyTimer: number;
const background = document.querySelectorAll<HTMLElement>('body > a, .topbar, #drawer, .world, .foot');
let paint = 0;
const scenery = [world, ...world.querySelectorAll<HTMLElement>('.sky,.ground,.scene,.title,.arch,.steps')];
const details = [...document.querySelectorAll<HTMLElement>('.nav-desktop,.sundial,.pad,.depth,.shoots,.trellis,.swarm,.brood')];
const header = document.querySelector<HTMLElement>('.topbar')!;
const footer = document.querySelector<HTMLElement>('.foot')!;
const scene = world.querySelector<HTMLElement>('.scene')!;
const keys = world.querySelector<HTMLElement>('.steps')!;
const side = room.querySelector<HTMLElement>('.room-side')!;
const jewels = room.querySelectorAll<HTMLElement>('[data-stage]');
const moss = world.querySelector<HTMLElement>('.moss')!;
const night = world.querySelector('.lunar')!;
const panel = room.querySelector<HTMLElement>('.room-page')!;

function restoreFooter() {
  if (!footer.style.height) return;
  footer.classList.remove('covered');
  footer.style.height = '';
}

// Native modal focus changes inertness throughout the document. Skip the
// covered scene during that layout, then prepare one branch per frame.
function reveal(layers: HTMLElement[], index = 0) {
  if (index === layers.length) {
    if (!room.open) garden.refresh(true);
    return;
  }
  paint = requestAnimationFrame(() => {
    layers[index].classList.remove('covered');
    reveal(layers, index + 1);
  });
}
function endWalk() {
  clearTimeout(walkTimer);
  if (crossing.hidden) return;
  crossing.hidden = true;
  crossing.classList.remove('walking');
  garden.camera.finish();
  for (const node of background) node.removeAttribute('aria-hidden');
}
function leave() {
  cancelAnimationFrame(paint);
  clearTimeout(readyTimer);
  endWalk();
  const wasOpen = room.open;
  if (wasOpen) {
    panel.hidden = true;
    room.classList.remove('framed', 'ready');
    if (!scene.contains(trigger ?? null)) scene.classList.add('covered');
    keys.classList.add('covered');
    for (const layer of scenery) if (layer.contains(trigger ?? null)) layer.classList.remove('covered');
    if (chamber.contains(trigger ?? null)) chamber.classList.remove('covered');
    header.classList.remove('covered');
    restoreFooter();
    room.close();
    booking?.reset();
    idle(() => { panel.hidden = false; });
  }
  trigger?.focus({ preventScroll: true });
  for (const layer of scenery) if (layer !== keys) layer.classList.remove('covered');
  trigger = undefined;
  if (!chamber.hasAttribute('aria-hidden')) chamber.classList.remove('covered');
  if (!wasOpen) {
    for (const layer of [keys, ...details, chamber, footer]) layer.classList.remove('covered');
    garden.refresh(true);
  } else paint = requestAnimationFrame(() => reveal([keys, ...details, chamber, footer]));
}
function restoreBehindRoom() {
  endWalk();
  restoreFooter();
  garden.settle();
  garden.refresh(true);
  for (const layer of [...scenery, ...details, chamber]) layer.classList.add('covered');
  header.classList.remove('covered');
  reveal(scenery);
}
function frameRoom() {
  side.dataset.lightMode = night.ariaPressed === 'true' ? 'night' : 'day';
  for (const node of jewels) node.dataset.stage = moss.dataset.stage;
  room.classList.add('framed');
  paint = requestAnimationFrame(restoreBehindRoom);
}
function arrive() {
  if (!trigger || room.open) return;
  clearTimeout(walkTimer);
  // Preserve the scroll range when hiding the footer for native modal focus.
  if (scrollY || footer.contains(trigger)) footer.style.height = `${footer.offsetHeight}px`;
  footer.classList.add('covered');
  world.classList.add('covered');
  header.classList.add('covered');
  garden.camera.halt();
  panel.hidden = false;
  room.showModal();
  if (document.activeElement !== heading) heading.focus({ preventScroll: true });
  booking?.start(picker.selection());
  // Keep focus synchronous. Walk cleanup must not cancel the form's layout.
  readyTimer = window.setTimeout(() => {
    room.classList.add('ready');
    // The form paints first. The garden view beside it starts on the next frame.
    paint = requestAnimationFrame(() => {
      paint = requestAnimationFrame(frameRoom);
    });
  }, 0);
}
function enter(from: HTMLElement, event: MouseEvent) {
  if (trigger) return;
  if (!room.showModal) {
    const { format, program } = picker.selection();
    location.assign(bookingHref(locale, format, program));
    return;
  }
  trigger = from;
  cancelAnimationFrame(paint);
  const plain = event.detail && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey;
  if (!plain || still() || !garden.camera.frame()) {
    guide.settleGate();
    return arrive();
  }
  // A first tap can include hit testing, hover and native focus in one task.
  // Leave the camera setup and Skip focus to the next task, before the walk.
  walkTimer = window.setTimeout(startWalk, 0);
}
function startWalk() {
  guide.settleGate();
  if (still()) return arrive();
  for (const layer of [keys, ...details, chamber, footer]) layer.classList.remove('covered');
  const shot = garden.camera.frame();
  if (!shot) return arrive();
  garden.settle(true);
  crossing.hidden = false;
  walkTimer = window.setTimeout(arrive, 1500);
  skip.focus({ preventScroll: true });
  for (const node of background) node.setAttribute('aria-hidden', 'true');
  garden.refresh(true);
  garden.camera.walk(shot, arrive);
}
room.addEventListener('cancel', event => { event.preventDefault(); leave(); });
for (const button of room.querySelectorAll('[data-close]')) button.addEventListener('click', leave);
function finishWalk() {
  if (room.open || crossing.hidden) return;
  clearTimeout(walkTimer);
  walkTimer = window.setTimeout(arrive, 0);
}
crossing.addEventListener('animationend', e => { if (e.animationName === 'spill') finishWalk(); });
crossing.addEventListener('click', finishWalk);
document.addEventListener('keydown', e => {
  if (room.open && e.key === 'Tab') room.classList.add('ready');
  if (!trigger || room.open) return;
  if (e.key === 'Tab' || e.key === 'Escape') e.preventDefault();
  if (e.key === 'Escape') leave();
}, { capture: true });
for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-book]')) {
  link.setAttribute('aria-haspopup', 'dialog');
  link.setAttribute('aria-controls', room.id);
  link.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || link.target || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    enter(link, event);
  });
}
// A cached document retains the open room and review when the booker returns.
window.addEventListener('pagehide', () => { if (trigger && !room.open) leave(); });
window.addEventListener('resize', arrive);

function syncMotion() {
  pause.hidden = reduce.matches;
  pause.setAttribute('aria-pressed', String(paused));
  pause.setAttribute('aria-label', (paused ? pause.dataset.resume : pause.dataset.pause)!);
  if (still()) {
    arrive();
    guide.settleGate();
    garden.settle();
    // Keep earned growth, but don't replay its entrance when motion resumes.
    for (const node of world.querySelectorAll('.unfurl, .reveal, .key-press')) node.classList.remove('unfurl', 'reveal', 'key-press');
    for (const key of world.querySelectorAll('[data-flash]')) key.removeAttribute('data-flash');
  }
  root.dataset.motion = still() ? 'off' : 'on';
  garden.refresh(!still());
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
