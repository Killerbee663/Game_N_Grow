import type { motion } from './motion';

const steps = ['how', 'formats', 'book'] as const;
type Step = typeof steps[number];
type Garden = ReturnType<typeof motion>;

export function setupGuide(world: HTMLElement, garden: Garden, still: () => boolean, book: (from: HTMLElement, event: MouseEvent) => void) {
  const one = (selector: string) => world.querySelector<HTMLElement>(selector)!;
  const all = (selector: string) => [...world.querySelectorAll<HTMLElement>(selector)];
  const compact = matchMedia('(max-width: 939px)');
  const title = one('.title');
  const tower = one('.portal-set');
  const dial = one('.sundial');
  const trail = one('.steps');
  const keys = all('[data-step]');
  const start = one('#start');
  const prompt = one('.press');
  const chamber = one('#chamber');
  const heading = one('#chamber-title');
  const count = one('#step-count');
  const panels = all('[data-panel]');
  const controls = panels.map(panel => [panel, ...panel.querySelectorAll<HTMLElement>('button, a, input, select')]);
  // A hidden panel keeps its measured rows. Move only its controls out of the tab order.
  function setPanel(index: number, visible: boolean) {
    const panel = panels[index];
    if (panel.hasAttribute('aria-hidden') !== visible) return;
    if (visible) panel.removeAttribute('aria-hidden');
    else panel.setAttribute('aria-hidden', 'true');
    for (const control of controls[index]) control.tabIndex = visible ? 0 : -1;
  }
  for (const [index, panel] of panels.entries()) {
    setPanel(index, false);
    panel.inert = false;
  }
  const back = one('[data-return]');
  const visited = new Set<Step>();
  let current: Step | undefined;
  let from = start;

  const lights = all('[data-light]');
  let lightFrame = 0;
  for (const button of lights) button.addEventListener('click', () => {
    const mode = button.ariaPressed === 'true' ? 'cycle' : button.dataset.light;
    for (const orb of lights) orb.ariaPressed = String(orb.dataset.light === mode);
    cancelAnimationFrame(lightFrame);
    const groups = [all('.sky [data-light-mode], .evening, .burrow'), all('.arch [data-light-mode]'), [title]];
    function tint() {
      for (const node of groups.shift()!) node.dataset.lightMode = mode;
      if (groups.length) lightFrame = requestAnimationFrame(tint);
      else garden.ignite();
    }
    if (still()) for (const node of groups.flat()) node.dataset.lightMode = mode;
    else lightFrame = requestAnimationFrame(tint);
  });

  const plants = all('[data-stage]');
  const leaves = all('.leaf');
  const blooms = [all('[data-bloom="1"]'), all('[data-bloom="2"]'), all('.harvest, .trellis [data-bloom="3"]'),
    all('.shoots [data-bloom="3"]'), all('.curb, .galleries'), all('.brood')];
  let planted = 0;
  let bloom = 0;
  // Distinct visits grow the garden permanently. Checks in the open guide only mark earlier steps.
  function grow(animate: boolean) {
    if (planted === visited.size) return;
    for (const plant of plants) {
      plant.classList.toggle('unfurl', animate);
      plant.dataset.stage = String(visited.size);
    }
    const end = visited.size === steps.length ? blooms.length : visited.size;
    function sprout() {
      while (bloom < end) {
        for (const leaf of blooms[bloom++]) {
          leaf.classList.toggle('unfurl', animate);
          leaf.classList.add('grown');
        }
        if (animate) return later(sprout);
      }
      while (planted < visited.size) {
        leaves[planted].classList.toggle('unfurl', animate);
        leaves[planted++].classList.add('grown');
      }
      if (animate) later(garden.ignite);
    }
    if (animate) later(sprout);
    else sprout();
  }

  const next = () => steps.find(step => !visited.has(step));
  function syncKeys(animate: boolean) {
    const pending = next();
    const index = current ? steps.indexOf(current) : -1;
    keys.forEach((key, i) => {
      const active = i === index;
      const upcoming = !current && pending === steps[i];
      const checked = visited.has(steps[i]) && (!current || i < index);
      key.classList.toggle('is-next', upcoming);
      key.classList.toggle('key-press', active && animate);
      if (active) key.setAttribute('aria-current', 'step');
      else key.removeAttribute('aria-current');
      if (upcoming || checked) key.setAttribute('aria-describedby', upcoming ? 'next-step' : 'visited-step');
      else key.removeAttribute('aria-describedby');
    });
  }
  function caption() {
    const pending = next();
    const label = current ? back.textContent : pending ? world.dataset.press! : document.querySelector('[data-book]')!.textContent;
    if ((!current || !compact.matches) && prompt.textContent !== label) prompt.textContent = label;
    const action = current || !pending ? label : pending === 'how'
      ? world.dataset.startLabel! : panels[steps.indexOf(pending)].dataset.title;
    start.ariaLabel = `${start.textContent}: ${action}`;
    const booking = !current && !pending;
    start.ariaHasPopup = booking ? 'dialog' : null;
    start.setAttribute('aria-controls', booking ? 'room' : 'chamber');
  }
  function position(animate = false) {
    const reading = compact.matches && !!current;
    trail.classList.toggle('shelved', reading);
    dial.classList.toggle('indexed', reading);
    tower.classList.toggle('glide', compact.matches && animate);
    tower.classList.toggle('reading', reading);
    garden.resizePad();
  }

  // Each frame does one piece of work. Finish synchronously for keyboard input.
  let timer = 0;
  let pendingInput = 0;
  function later(action: () => void) {
    timer = requestAnimationFrame(() => {
      timer = 0;
      action();
    });
  }
  function cancel() {
    clearTimeout(pendingInput);
    pendingInput = 0;
    cancelAnimationFrame(timer);
    timer = 0;
  }
  function present(animate: boolean, keyboard: boolean, focus?: HTMLElement) {
    const index = current ? steps.indexOf(current) : -1;
    caption();
    if (current) title.setAttribute('aria-hidden', 'true');
    else title.removeAttribute('aria-hidden');
    one('.prices').tabIndex = current ? -1 : 0;
    if (!current) {
      chamber.setAttribute('aria-hidden', 'true');
      chamber.classList.remove('reveal');
      back.tabIndex = -1;
      panels.forEach((_, i) => setPanel(i, false));
      const restore = () => {
        position(animate);
        function focusTrigger() {
          from.focus({ preventScroll: true });
          if (from.getBoundingClientRect().bottom > innerHeight) from.scrollIntoView({ block: 'nearest' });
          grow(false);
          garden.gardenReady();
        }
        if (animate) later(focusTrigger);
        else focusTrigger();
      };
      if (animate && compact.matches) later(() => { trail.classList.remove('shelved'); later(restore); });
      else if (animate) later(restore);
      else restore();
      return;
    }
    const panel = panels[index];
    panels.forEach((_, i) => { if (i !== index) setPanel(i, false); });
    const text = panel.dataset.title!;
    if (heading.textContent !== text) heading.textContent = text;
    const number = count.dataset.count!.replace('{n}', String(index + 1));
    if (count.textContent !== number) count.textContent = number;
    function place() {
      if (keyboard || focus) (focus ?? heading).focus({ preventScroll: true });
      position(animate);
      if (animate) later(() => grow(true));
      else if (!keyboard && !focus && still()) {
        // Commit the final garden state separately from the compact key layout.
        later(() => later(() => grow(false)));
      } else grow(false);
    }
    function reveal() {
      // Reset the stored scroll position before the panel changes layout.
      panel.scrollTop = 0;
      back.tabIndex = 0;
      chamber.removeAttribute('aria-hidden');
      chamber.classList.toggle('reveal', animate);
      setPanel(index, true);
      visited.add(steps[index]);
      if (animate) later(place);
      else place();
    }
    if (animate) later(reveal);
    else reveal();
  }
  function finish() {
    if (!timer && !pendingInput) return;
    cancel();
    syncKeys(false);
    present(false, false);
  }
  function show(step: Step | undefined, keyboard: boolean, trigger?: HTMLElement, focus?: HTMLElement) {
    cancel();
    chamber.classList.remove('covered');
    garden.settle(true);
    if (trigger) from = trigger;
    if (scrollY) scrollTo(0, 0);
    if (document.activeElement instanceof HTMLElement && (title.contains(document.activeElement) || chamber.contains(document.activeElement))) document.activeElement.blur();
    current = step;
    if (keyboard || focus) {
      syncKeys(false);
      return present(false, keyboard, focus);
    }
    if (still()) {
      // Render the final state without playing the guide transition.
      pendingInput = window.setTimeout(finish, 0);
      return;
    }
    const select = () => { syncKeys(true); later(() => present(true, false)); };
    if (step && compact.matches && chamber.hasAttribute('aria-hidden')) {
      later(() => {
        title.setAttribute('aria-hidden', 'true');
        later(() => { trail.classList.add('shelved'); later(select); });
      });
    } else if (!step) {
      // A quick return can still be painting the guide. Let that frame
      // finish before updating the checks and changing the key layout.
      later(() => later(select));
    } else later(select);
  }
  keys.forEach((key, i) => key.addEventListener('click', e => show(steps[i], !e.detail, key)));
  for (const button of all('[data-goto]')) button.addEventListener('click', e => {
    show(button.dataset.goto === 'book' ? 'book' : 'formats', !e.detail, title.contains(button) ? button : undefined);
  });
  one('[data-intro]').addEventListener('click', () => show('formats', true, undefined, one('#age-band')));
  back.addEventListener('click', e => show(undefined, !e.detail));
  let lastStart = -Infinity;
  one('.controller').addEventListener('click', e => {
    e.preventDefault(); // A label click must not also dispatch a second START click.
    if (!(e.target instanceof Element) || (e.detail ? !garden.activate(e) : !e.target.closest('.start,.press'))) return;
    if (e.detail && e.timeStamp - lastStart < 400) return;
    lastStart = e.timeStamp;
    if (current) show(undefined, !e.detail, start);
    else if (next()) show(next(), !e.detail, start);
    else book(start, e);
  });
  trail.addEventListener('keydown', e => {
    const index = keys.findIndex(key => key === e.target);
    const forward = document.dir === 'rtl' ? -1 : 1;
    const delta = trail.classList.contains('shelved')
      ? {ArrowUp: -1, ArrowDown: 1}[e.key] : {ArrowLeft: -forward, ArrowRight: forward}[e.key];
    if (!delta || index < 0) return;
    e.preventDefault();
    keys[(index + delta + keys.length) % keys.length].focus();
  });
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || world.hasAttribute('aria-hidden') || (e.target instanceof Element && e.target.closest('dialog'))) return;
    if (e.key === 'Tab') finish();
    if (e.key === 'Escape' && current) show(undefined, true);
  });
  compact.addEventListener('change', () => { finish(); caption(); position(); garden.settle(); });
  function settleGate() {
    finish();
    // The walk needs the final door coordinates even if the mobile glide is mid-transition.
    tower.classList.remove('glide');
  }
  return { settleGate };
}
