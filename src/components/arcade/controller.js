// PLAY's toy has a single tab stop. Only the painted START and the prompt
// below it can activate that stop by pointer. Proximity only lights toys.
export function controller({ $, all, inactive, still, stopIntro, ignite }) {
  const controller = $('.controller');
  const button = $('.emblem');
  const cradle = $('.cradle');
  const tilt = $('.tilt');
  const caps = $('.caps');
  const pad = $('.rig');
  const prompt = $('.press');
  const keys = Object.fromEntries(all('[data-key]').map(node => [node.dataset.key, node]));
  const positions = {
    up: [.286,.549], right: [.333,.599], down: [.286,.649], left: [.239,.599],
    y: [.719,.547], b: [.767,.598], a: [.719,.65], x: [.671,.598],
    l: [.399,.772], r: [.605,.772],
  };
  const codes = { ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right',
    KeyX:'x', KeyY:'y', KeyA:'a', KeyB:'b', KeyL:'l', KeyR:'r' };
  const clamp = n => Math.max(-1, Math.min(1, n));
  const flashes = new Map();
  const timers = new Set();
  const combo = [];
  let box, hot, down, released, releaseTimer, tilted, near, lean;
  function measure() {
    const rect = cradle.getBoundingClientRect();
    box = { left: rect.left, top: rect.top + scrollY, w: rect.width, h: rect.height };
    const small = innerWidth <= 360 || innerWidth <= 939 && innerHeight <= 660;
    positions.l = small ? [.354,.79] : innerWidth <= 939 ? [.37,.79] : [.399,.772];
    positions.r = small ? [.652,.79] : innerWidth <= 939 ? [.634,.79] : [.605,.772];
  }
  function resizePad() { box = null; }
  const arch = $('.arch');
  // Ignore transitions on the LEDs, sprout and moss. Only a new arch
  // position can change the registration of the controls.
  function landed(e) {
    if (e.target !== arch) return;
    box = null;
    arch.removeEventListener('transitionend', landed);
    arch.removeEventListener('transitioncancel', landed);
  }
  function movePad() {
    resizePad();
    arch.addEventListener('transitionend', landed);
    arch.addEventListener('transitioncancel', landed);
  }
  window.addEventListener('resize', resizePad);
  function locate(e) {
    const target = e.target.closest('[data-key], .press');
    if (target === keys.start || target === prompt) return { key:'start', x:0, y:.22 };
    if (!box) measure();
    const x = (e.pageX - box.left) / box.w, y = (e.pageY - box.top) / box.h;
    let key = target?.dataset.key;
    if (!key) {
      let radius = .074;
      for (const name in positions) {
        const [kx, ky] = positions[name];
        const gap = Math.hypot(x-kx, y-ky);
        if (gap < radius) { key = name; radius = gap; }
      }
    }
    return { key, x:clamp((x-.5)*3.2), y:clamp((y-.61)*3.5) };
  }
  function heat(name) {
    const next = keys[name];
    if (next === hot) return;
    hot?.classList.remove('lit');
    hot = next;
    hot?.classList.add('lit');
  }
  function aim(point, x, y) {
    const over = !!point;
    if (over) { x = point.x; y = point.y; }
    else {
      // At a distance the whole lean is only four degrees. Skip changes
      // smaller than a fifth of a degree without quantising the flare.
      const key = Math.round(x * 23) * 50 + Math.round(y * 23);
      if (tilted && !near && key === lean) return;
      lean = key;
      x *= .29; y *= .29;
    }
    heat(point?.key);
    if (near !== over) {
      near = over;
      prompt.classList.toggle('near', over);
    }
    if (!tilted) {
      tilt.classList.remove('recentring');
      caps.classList.remove('recentring');
    }
    // A gentle lean at a distance. Move the caps separately when a player
    // reaches the pad. A new move never starts another CSS transition.
    tilt.style.transform = `perspective(760px) rotateX(${-y*13}deg) rotateY(${x*16}deg) rotateZ(${x*3}deg)`;
    if (over) caps.style.transform = `translate3d(${x*1.55}%,${y*1.77}%,0)`;
    else if (caps.style.transform) caps.style.transform = '';
    tilted = true;
  }
  function centre(glide = true) {
    heat();
    if (!tilted) return;
    tilted = near = false;
    prompt.classList.remove('near');
    if (glide) {
      tilt.classList.add('recentring');
      caps.classList.add('recentring');
    }
    tilt.style.transform = caps.style.transform = '';
  }
  function cue(node, frames, duration, delay = 0, easing = 'ease-out') {
    if (!node?.animate || inactive()) return;
    flashes.get(node)?.cancel();
    const effect = node.animate(frames, {duration, delay, easing});
    flashes.set(node, effect);
    effect.onfinish = () => flashes.delete(node);
  }
  function light(key) {
    const node = keys[key];
    if (!node || key === 'shoot') return;
    if (still()) return heat(key);
    // The white LED is a pseudo-element. Alternate names to restart even
    // when the same physical button is pressed twice in succession.
    node.dataset.flash = node.dataset.flash === 'a' ? 'b' : 'a';
  }
  const turns = [0,-.00562,-.01776,-.02934,-.03328,-.0225,.01008,.07154,.16896,.30942,.5,.69058,.83104,.92846,.98992,1.0225,1.03328,1.02934,1.01776,1.00562,1];
  let frames;
  function twirl() {
    if (inactive()) return;
    stopIntro();
    for (const timer of timers) clearTimeout(timer);
    timers.clear();
    ['up','right','down','left','l','r','x','y','b','a'].forEach((key, i) => {
      const timer = setTimeout(() => { timers.delete(timer); if (!inactive()) light(key); }, i*53);
      timers.add(timer);
    });
    if (keys.shoot.animate) {
      frames ??= turns.map((t, i) => ({transform: `rotate(${360*t}deg) scale(${1 + .17*Math.sin(Math.PI*i/(turns.length-1))**2})`}));
      cue(keys.shoot, frames, 840, 0, 'linear');
    } else keys.shoot.classList.add('twirl');
    ignite();
  }
  keys.shoot.addEventListener('animationend', () => keys.shoot.classList.remove('twirl'));
  function remember(key) {
    if (!key || inactive()) return;
    combo.push(key);
    if (combo.length > 10) combo.shift();
    if (combo.join(' ') === 'up up down down left right left right b a') {
      combo.length = 0;
      twirl();
    }
  }
  function hold() { controller.classList.add('held'); }
  function letGo() { controller.classList.remove('held'); }
  controller.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    stopIntro();
    clearTimeout(releaseTimer);
    released = false;
    const point = locate(e);
    down = { id:e.pointerId, x:e.clientX, y:e.clientY, key:point.key };
    // Keep the accepted key or label under the pointer while the face sinks.
    // Capture cannot turn a press that began on a grip or stick into START.
    if (point.key === 'start') e.target.setPointerCapture?.(e.pointerId);
    window.addEventListener('pointermove', drag, {passive:true});
    if (point.key === 'start' && !still()) {
      // A quick tap gets the bounce on release. Only sink the button if
      // the finger is still there when the next frame is painted.
      const press = down;
      requestAnimationFrame(() => {
        if (down !== press || press.dragged || inactive()) return;
        hold();
        light('start');
      });
      return;
    }
    light(point.key);
  }, {passive:true});
  function drag(e) {
    if (!down || e.pointerId !== down.id) return;
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) <= 15) return;
    down.dragged = true;
    letGo();
    window.removeEventListener('pointermove', drag);
  }
  function release(e) {
    if (!down || e.pointerId !== down.id) return;
    drag(e);
    window.removeEventListener('pointermove', drag);
    if (e.type === 'pointercancel') released = null;
    else {
      released = !down.dragged && down;
      // Only the click paired with this release needs the drag check.
      releaseTimer = setTimeout(() => { released = null; }, 0);
    }
    down = null;
    letGo();
    if (still() || e.pointerType !== 'mouse') centre();
  }
  window.addEventListener('pointerup', release, {passive:true});
  window.addEventListener('pointercancel', release, {passive:true});
  function bounce() {
    if (still() || document.hidden) return;
    keys.start.classList.add('struck');
    // At 3/3 the camera already pulls the pad back.
    if (!button.hasAttribute('aria-haspopup')) cue(pad, {transform:['translateY(5px) scale(.955)','none']}, 240);
  }
  function activate(e) {
    // Native accessibility activation may send a click without pointer events.
    if (released == null) return !!e.target.closest('.start,.press');
    const key = released?.key;
    const click = !!released;
    released = null;
    if (!click) return false;
    if (key === 'start') {
      // The browser can deliver move, down, up, focus and click in one
      // task. Paint the recoil on release, before Skip or the first step.
      if (!still()) setTimeout(bounce, 0);
      return true;
    }
    if (e.pointerType === 'mouse') button.focus({preventScroll:true});
    if (key === 'shoot') twirl();
    else {
      cue(pad, {transform:['scale(.96,.91)','scale(1.025,1.015)','none']}, 220);
      remember(key);
    }
    return false;
  }
  keys.start.addEventListener('animationend', e => {
    if (e.animationName === 'keystroke') keys.start.classList.remove('struck');
  });
  button.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter' || e.key === ' ') {
      if (e.repeat) return e.preventDefault();
      return hold();
    }
    const key = codes[e.code];
    if (!key) return;
    e.preventDefault();
    if (e.repeat) return;
    stopIntro();
    light(key);
    remember(key);
  });
  button.addEventListener('keyup', e => {
    letGo();
    if (still() && codes[e.code]) heat();
  });
  button.addEventListener('blur', () => { letGo(); if (still()) heat(); });
  function reset() {
    window.removeEventListener('pointermove', drag);
    down = released = null;
    letGo();
    centre();
    for (const effect of flashes.values()) effect.cancel();
    flashes.clear();
    for (const timer of timers) clearTimeout(timer);
    timers.clear();
    keys.shoot.classList.remove('twirl');
    keys.start.classList.remove('struck');
  }
  return { activate, resizePad:movePad, reset, centre, aim, locate };
}
