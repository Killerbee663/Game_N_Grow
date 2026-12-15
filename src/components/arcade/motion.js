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
  const nursery = [];
  function prepare() {
    for (const art of ['tips', 'growth-sprout', 'growth-plant']) {
      idle(() => {
        const image = new Image();
        image.src = `/arcade/${art}.webp`;
        nursery.push(image);
        image.decode().catch(() => {}); // CSS can still use a non-decoded image.
      });
    }
    idle(visitor.load);
  }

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
  let flight, grass, lastBurst = -Infinity;
  function hush() {
    clearTimeout(flight);
    flight = null;
    // Release the five paths before the room hides the meadow. A later
    // tap creates new ones instead of reviving a covered paint layer.
    if (grass && grass.playState !== 'finished') grass.cancel();
    grass = null;
    lastBurst = -Infinity;
    for (const trail of trails) trail.cancel();
    trails.length = 0;
  }
  function scatter(event) {
    if (inactive() || !event.isPrimary || event.button !== 0 || event.target.closest('button, a, .controller, .chamber, .title')) return;
    if (visitor.wink(event.clientX, event.clientY)) return;
    // Keep measurement and bending out of the pointer event. Two taps in
    // the same turn have one visible launch point, the latest one.
    clearTimeout(flight);
    flight = setTimeout(scatterLight, 0, event.pageX, event.pageY);
  }
  // The meadow is stationary in page coordinates. During a flurry of taps
  // keep the bend and the fan independent of hover and focus layout.
  let bank;
  window.addEventListener('resize', () => { bank = null; });
  function scatterLight(pageX, pageY) {
    flight = null;
    if (inactive()) return;
    if (!bank) {
      const rect = world.getBoundingClientRect();
      bank = { x:rect.left + scrollX, y:rect.top + scrollY, width:rect.width, height:rect.height };
    }
    const x = pageX - bank.x, y = pageY - bank.y;
    const across = x / bank.width;
    const size = Math.min(1, bank.width * .31 / 142);
    spark.style.transform = `translate3d(${x}px,${y}px,0) rotate(${(.5-across)*58}deg) scale(${size})`;
    // Let the first firefly rise before rewinding all five paths. Rapid
    // taps can steer the fan without repeatedly hiding it at time zero.
    const now = performance.now();
    if (now - lastBurst < 115) return;
    lastBurst = now;
    const nearest = Math.min(4, Math.max(0, Math.floor((document.dir === 'rtl' ? 1 - across : across) * 5)));
    grass?.cancel();
    // Fully grown grass reaches the sides of the gate on phones.
    if (y > bank.height * .4) {
      const clump = tufts[nearest];
      const bend = (across % .2 < .1 ? -1 : 1) * 16;
      grass = clump.animate([{ transform: 'none' }, { transform: `skewX(${bend}deg)`, offset: .22 }, { transform: `skewX(${-bend / 3}deg)` }, { transform: 'none' }],
        { duration:880, easing:'ease-out' });
    }
    // Five paths carry nine fireflies.
    if (trails.length) {
      for (const trail of trails) {
        if (trail.playState === 'running') trail.currentTime = 0;
        else trail.play();
      }
      return;
    }
    for (const [i, node] of Array.from(spark.children).entries()) {
      const dx = (i - 2) * 71;
      const dy = -[104,221,153,267,129][i];
      trails.push(node.animate([
        { transform: 'translate(0,0) scale(.64)', opacity: 0 },
        { opacity: 1, offset: .14 },
        { transform: `translate(${dx * .67}px,${dy * .43}px)`, opacity: .88, offset: .56 },
        { transform: `translate(${dx}px,${dy}px) scale(.74)`, opacity: 0 },
      ], {duration:810 + (i % 3) * 140, delay:(i * 5 % 9) * 23, easing:'ease-out'}));
    }
  }
  world.addEventListener('pointerdown', scatter, { passive: true });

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
    if (keepPointer && (grass || trails.length) && !still()) {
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
  return { intro, prepare, ignite, refresh, settle, camera,
    activate: toy.activate, resizePad: toy.resizePad, gardenReady: visitor.refresh };
}
