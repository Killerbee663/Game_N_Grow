import { controller } from './controller';
import { camera as createCamera } from './camera';
import { visitor as createVisitor } from './visitor';

export function motion({ still, world, atHome, idle, messages, walking }) {
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const pulse = $('.pulse');
  const spark = $('.scatter');
  const [left, centre, right, midLeft, midRight] = all('.tuft');
  const tufts = [left, midLeft, centre, midRight, right];
  const actors = new Map();
  const lit = new Set();
  const inactive = () => still() || document.hidden || walking();

  // An input during arrival releases the controls in the same turn.
  let arriving, entrance, complete;
  const prompt = $('.press');
  function stopIntro() {
    cancelAnimationFrame(entrance);
    entrance = null;
    if (!arriving) return;
    prompt.removeEventListener('animationend', stopIntro);
    for (const node of arriving) node.classList.remove('arrival');
    arriving = null;
    complete();
  }
  function intro(ready) {
    if (inactive()) return ready();
    complete = ready;
    // Start one key per paint so the garden lights up first.
    const steps = all('.step');
    const beats = [[pulse], [steps[0]], [steps[1]], [steps[2]], [$('.sprout'), prompt]];
    arriving = [];
    function climb() {
      if (inactive()) return stopIntro();
      const beat = beats.shift();
      for (const node of beat) node.classList.add('arrival');
      arriving.push(...beat);
      if (beats.length) entrance = requestAnimationFrame(climb);
      else prompt.addEventListener('animationend', stopIntro, { once: true });
    }
    entrance = requestAnimationFrame(() => { entrance = requestAnimationFrame(climb); });
  }
  // The new leaves, moss and pulse can all run without another JS tick.
  function dim() {
    pulse.removeEventListener('animationend', dim);
    pulse.classList.remove('flare');
  }
  function ignite() {
    if (inactive()) return;
    stopIntro();
    pulse.classList.add('flare');
    pulse.addEventListener('animationend', dim);
  }
  // The clump can bend while its parent keeps swaying in the breeze.
  const trails = [];
  const bends = new Map();
  let flight, lastPatch = -1, lastBurst = -Infinity;
  function hush() {
    clearTimeout(flight);
    flight = null;
    // Release the five paths before the room hides the meadow. A later
    // tap creates new ones instead of reviving a covered paint layer.
    for (const bend of bends.values()) bend.cancel();
    bends.clear();
    lastPatch = -1;
    lastBurst = -Infinity;
    for (const trail of trails) trail.cancel();
    trails.length = 0;
  }
  // The meadow is stationary in page coordinates. During a flurry of taps
  // keep the bend and the fan independent of hover and focus layout.
  let bank;
  new ResizeObserver(() => { bank = null; }).observe(world);
  function bankRect() {
    if (!bank) {
      const rect = world.getBoundingClientRect();
      bank = { x:rect.left + scrollX, y:rect.top + scrollY, width:rect.width, height:rect.height };
    }
    return bank;
  }
  function scatter(event) {
    if (inactive() || !event.isPrimary || event.target.closest('button, a, .controller, .chamber, .title, .steps, .sundial')) return;
    const brush = event.type === 'pointermove';
    if (!brush && (event.button !== 0 || visitor.wink(event.clientX, event.clientY))) return;
    if (brush && flight != null) return;
    clearTimeout(flight);
    flight = setTimeout(scatterLight, 0, event.pageX, event.pageY, brush);
  }
  function scatterLight(pageX, pageY, brush) {
    flight = null;
    if (inactive()) return;
    const bank = bankRect();
    const x = pageX - bank.x, y = pageY - bank.y;
    const across = x / bank.width;
    if (across < 0 || across >= 1 || y < 0 || y > bank.height) return;
    const nearest = Math.min(4, Math.floor((document.dir === 'rtl' ? 1 - across : across) * 5));
    if (brush && y < bank.height * (bank.width < 940 ? .56 : .71)) { lastPatch = -1; return; }
    if (brush && nearest === lastPatch) return;
    lastPatch = nearest;
    if (y > bank.height * .45) {
      const clump = tufts[nearest];
      bends.get(clump)?.cancel();
      const bend = (across % .2 < .1 ? -1 : 1) * 19;
      bends.set(clump, clump.animate({ transform: ['none', `skewX(${bend}deg)`, `skewX(${-bend / 3}deg)`, 'none'] },
        { duration:720, easing:'ease-out' }));
    }
    // Bend each patch on contact, but let the sparks rise during a fast sweep.
    const now = performance.now();
    if (brush && now - lastBurst < 130) return;
    lastBurst = now;
    spark.style.transform = `translate(${x}px,${y}px) scale(${Math.min(1, bank.width / 555)})`;
    // Five paths carry nine fireflies.
    if (trails.length) {
      for (const trail of trails) {
        if (trail.playState === 'running') trail.currentTime = 0;
        else trail.play();
      }
      return;
    }
    for (const [i, node] of Array.from(spark.children).entries()) {
      const dx = (i - 2) * 42;
      const dy = -[55,134,87,152,62][i];
      trails.push(node.animate([
        { transform: 'none', opacity: 1 },
        { transform: `translate(${dx}px,${dy}px)`, opacity: 0 },
      ], { duration:650 + i * 46, easing:'ease-out' }));
    }
  }
  world.addEventListener('pointerdown', scatter, { passive: true });
  world.addEventListener('pointermove', scatter, { passive: true });
  world.addEventListener('pointerleave', () => { lastPatch = -1; });
  $('#start').addEventListener('keydown', e => {
    if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft', 'ArrowRight', 'KeyA'].includes(e.code) || inactive()) return;
    const bank = bankRect();
    const left = e.code === 'ArrowLeft' || (e.code === 'KeyA' && document.dir !== 'rtl');
    clearTimeout(flight);
    scatterLight(bank.x + bank.width * (left ? .08 : .92), bank.y + bank.height * (bank.width < 940 ? .71 : .84), false);
  });

  const toy = controller({ $, all, inactive, still, stopIntro, ignite });
  const camera = createCamera({ $, world, inactive, toy });
  const visitor = createVisitor({ $, tufts, inactive, atHome, messages });
  const float = $('.float');
  // Pause the independent layers in small groups to avoid a full-scene style pass.
  let pending;
  function refresh(split = false) {
    cancelAnimationFrame(pending);
    const play = !inactive();
    const changes = [...actors.keys()].filter(node => (play && actors.get(node)) !== lit.has(node));
    function apply() {
      for (const node of changes.splice(0, split ? 5 : changes.length)) {
        const on = play && actors.get(node);
        node.classList.toggle('running', on);
        if (on) lit.add(node);
        else lit.delete(node);
      }
      if (changes.length) pending = requestAnimationFrame(apply);
    }
    // Keep the pointer event separate from the style work for the first group.
    if (split && changes.length && !document.hidden) pending = requestAnimationFrame(apply);
    else apply();
    camera.track(play && actors.get(float));
    visitor.refresh();
  }
  function settle(keepPointer = false) {
    stopIntro();
    dim();
    // A new meadow tap replaces this cleanup, just like it replaces a burst.
    if (keepPointer && (bends.size || trails.length) && !still()) {
      clearTimeout(flight);
      flight = setTimeout(hush, 0);
    } else hush();
    visitor.interrupt();
    if (!keepPointer) { camera.release(); toy.reset(); }
  }
  // Track stable parent bounds so a moving light never pauses itself beyond an edge.
  const zones = new Map();
  for (const actor of all('.loop')) {
    const zone = actor.closest('[data-zone]') || actor;
    if (!zones.has(zone)) zones.set(zone, []);
    zones.get(zone).push(actor);
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const visible = entry.isIntersecting && entry.intersectionRatio > 0;
      for (const actor of zones.get(entry.target)) actors.set(actor, visible);
    }
    refresh(true);
  }, { threshold: [0, .01] });
  for (const zone of zones.keys()) observer.observe(zone);
  return { intro, prepare: () => idle(visitor.load), ignite, refresh, settle, camera,
    activate: toy.activate, resizePad: toy.resizePad, gardenReady: visitor.refresh };
}
