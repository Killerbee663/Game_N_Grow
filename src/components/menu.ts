/** The static Home and the hydrated inner pages use the same menu. */
export function setupMenu() {
  const header = document.querySelector<HTMLElement>('.topbar')!;
  const button = header.querySelector('button')!;
  const drawer = document.getElementById('drawer')!;
  const desktop = matchMedia('(min-width: 940px)');
  const observer = new ResizeObserver(([entry]) => {
    // CSS already reserves the minimum height. Writing it back on first
    // paint would recalculate inherited styles across the entire scene.
    const height = entry.contentRect.height;
    const minimum = parseFloat(getComputedStyle(header).minHeight);
    const style = document.documentElement.style;
    if (height > minimum + 0.5) style.setProperty('--bar-h', `${height}px`);
    else style.removeProperty('--bar-h');
  });
  observer.observe(header);

  const controller = new AbortController();
  const { signal } = controller;
  function toggle(open: boolean, restore = false) {
    drawer.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', (open ? button.dataset.close : button.dataset.open)!);
    if (open) drawer.querySelector('a')?.focus({ preventScroll: true });
    else if (restore) button.focus({ preventScroll: true });
  }
  function outside({ target }: Event) {
    if (!drawer.hidden && target instanceof Node && !drawer.contains(target) && !button.contains(target)) toggle(false);
  }
  button.addEventListener('click', () => toggle(!!drawer.hidden, true), { signal });
  drawer.addEventListener('click', () => toggle(false, true), { signal });
  document.addEventListener('pointerdown', outside, { signal });
  document.addEventListener('focusin', outside, { signal });
  document.addEventListener('keydown', event => {
    if (!drawer.hidden && event.key === 'Escape') {
      event.preventDefault();
      toggle(false, true);
    }
  }, { signal });
  desktop.addEventListener('change', () => {
    if (drawer.hidden) return;
    toggle(false);
    header.querySelector('a')?.focus();
  }, { signal });
  return () => {
    controller.abort();
    observer.disconnect();
  };
}
