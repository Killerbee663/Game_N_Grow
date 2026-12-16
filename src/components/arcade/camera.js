// PORTAL's camera follows GROW's real gate. Both the guide thumbnail and
// the large arch can be the starting point, including partway through a glide.
export function camera({ $, world, inactive, toy }) {
  const lamp = $('.lamp');
  const shafts = $('.shafts');
  const gallery = $('.galleries');
  const controller = $('.controller');
  const door = $('.door');
  const station = $('.station');
  const flight = $('.flight');
  const steps = $('.steps');
  const chamber = $('#chamber');
  const crossing = $('.crossing');
  let active, pending, sampled, finger, rest, last, overPad, wallX, wallY;
  const sample = {x:0, y:0, point:null};
  let w = innerWidth, h = innerHeight;
  const layers = [lamp, shafts, gallery];
  let lastSample = -Infinity;
  // Coalesce the pointer samples. A guide covering half the screen must
  // never steal the beam or leave the flare at the edge of the doorway.
  function render() {
    pending = null;
    if (!sampled || !active || inactive()) return;
    lastSample = performance.now();
    const {x,y,point} = sample;
    const key = Math.round(x*100)*300 + Math.round(y*100);
    if (last === null) for (const layer of layers) layer.classList.remove('recentring');
    const moved = last !== key;
    if (moved) {
      last = key;
      const height = Math.max(7 + 12*x*x, 37 + y*31);
      lamp.style.transform = `translate3d(${x*38}%,${height-16}%,0)`;
      shafts.style.transform = `translate3d(${x*6}%,0,0) rotate(${-x*12}deg)`;
      // The wall has the shortest travel. Move it one pixel at a time.
      const dx = Math.round(-x * 7), dy = Math.round(-y * 5);
      if (dx !== wallX || dy !== wallY) {
        wallX = dx; wallY = dy;
        gallery.style.transform = `translate3d(${dx}px,${dy}px,0)`;
      }
    }
    if (moved || point || overPad) toy.aim(point,x,y);
    overPad = !!point;
  }
  function steer(e) {
    if (!active || !e.isPrimary || inactive() || e.pointerType === 'touch' && e.pointerId !== finger) return;
    clearTimeout(rest);
    sampled = true;
    sample.x = Math.tanh((e.clientX/w-.5)/.44);
    sample.y = Math.tanh((e.clientY/h-.5)/.42);
    sample.point = controller.contains(e.target) ? toy.locate(e) : null;
    // Use PLAY's 32 ms cadence without a frame callback in the same task
    // as hit testing and hover. A final sample always reaches the door.
    if (!pending) pending = setTimeout(render, Math.max(0, 32 - (performance.now() - lastSample)));
  }
  function cancelSample() {
    clearTimeout(pending);
    pending = null;
  }
  function release(glide = false) {
    clearTimeout(rest);
    finger = null;
    if (!sampled) return;
    cancelSample();
    lastSample = -Infinity;
    sampled = false;
    sample.point = last = wallX = wallY = null;
    for (const layer of layers) {
      layer.classList.toggle('recentring', glide);
      layer.style.transform = '';
    }
    toy.centre(glide);
  }
  function track(on) {
    if (!!active === !!on) return;
    active = on;
    if (on) {
      document.addEventListener('pointermove', steer, {passive:true});
      document.addEventListener('pointerdown', press, {passive:true});
      document.addEventListener('pointerup', lift, {passive:true});
    } else {
      document.removeEventListener('pointermove', steer);
      document.removeEventListener('pointerdown', press);
      document.removeEventListener('pointerup', lift);
      release();
    }
  }
  function press(e) {
    if (!e.isPrimary || e.pointerType !== 'touch') return;
    clearTimeout(rest);
    finger = e.pointerId;
    // A tap already lights the chosen control or the grass. Follow a
    // sustained touch and all drags without a second pose on a quick tap.
    if (controller.contains(e.target) && !e.target.closest('.start,.press')) steer(e);
    else requestAnimationFrame(() => {
      if (finger === e.pointerId && !pending) steer(e);
    });
  }
  function lift(e) {
    if (finger !== e.pointerId) return;
    finger = null;
    rest = setTimeout(() => release(true), 550);
  }
  document.addEventListener('pointercancel', () => release(true), {passive:true});
  document.documentElement.addEventListener('pointerleave', e => {
    if (e.pointerType !== 'touch') release(true);
  });
  addEventListener('resize', () => { w = innerWidth; h = innerHeight; release(); });
  addEventListener('blur', () => { release(true); toy.reset(); });

  const move = (x,y) => `translate3d(${x}px,${y}px,0)`;
  const advance = [0,.006173,.024691,.055556,.098765,.154321,.222222,.302469,.395062,.5,.604938,.697531,.777778,.845679,.901235,.944444,.975309,.993827,1];
  function tracks(cover) {
    const path = [], far = [], near = [];
    advance.forEach((position, i) => {
      const t = i / (advance.length-1);
      const z = 1 / (1-position*(1-1/cover));
      const bob = 4.5*Math.sin(t*Math.PI*5)*(1-t);
      path.push({transform:`${move(0,bob)} scale(${z})`});
      far.push({transform:`scale(${Math.pow(z,-.36)})`});
      near.push({transform:`scale(${Math.min(1.85,Math.pow(z,.9))})`});
    });
    return {path, far, near};
  }
  // A visit can use either gate size. Prepare only the path that was
  // requested, while the light and Skip control are coming into view.
  let normal, thumbnail;
  const fade = [{opacity:1},{opacity:0}];
  const bar = $('.topbar');
  function frame() {
    if (!door.animate) return null;
    const rect = door.getBoundingClientRect();
    if (!rect.width || !rect.height || rect.right <= 0 || rect.left >= w ||
        rect.top >= h || rect.bottom <= bar.getBoundingClientRect().bottom) return null;
    const area = flight.getBoundingClientRect();
    const cx = rect.left + rect.width/2, cy = rect.top + rect.height/2;
    return {
      origin: `${cx-area.left}px ${cy-area.top}px`, x: w/2 - cx, y: h/2 - cy,
      small: rect.width < 100, scrolled: scrollY > 0,
      guide: chamber.hasAttribute('aria-hidden') ? $('.title') : chamber,
    };
  }
  let departure, approachTask;
  const clips = [];
  function halt() {
    cancelAnimationFrame(departure);
    clearTimeout(approachTask);
  }
  function finish() {
    halt();
    for (const clip of clips) clip.cancel();
    clips.length = 0;
    world.classList.remove('over-foot');
    station.classList.remove('departing');
    steps.classList.remove('stride');
    flight.style.transformOrigin = '';
  }
  function walk(shot, onFailure) {
    const next = fn => {
      departure = requestAnimationFrame(() => {
        try { fn(); } catch { onFailure(); }
      });
    };
    const dolly = (node, frames, start, length, easing = 'linear') => {
      clips.push(node.animate(frames, {duration:length*1100, delay:start*1100, easing, fill:'forwards'}));
    };
    function stride() {
      if (shot.small) thumbnail ??= tracks(10);
      else normal ??= tracks(3);
      station.classList.add('departing');
      next(glint);
    }
    function glint() {
      flight.style.transformOrigin = shot.origin;
      steps.classList.add('stride');
      if (shot.scrolled) world.classList.add('over-foot');
      next(recede);
    }
    function recede() {
      dolly($('.topbar'), {transform:['none','translateY(-112%)']},0,.28);
      for (const node of [shot.guide,$('.sundial'),$('.swarm')]) dolly(node,fade,0,.2);
      if (shot.scrolled) dolly($('.foot'),fade,0,.18);
      if (shot.small) dolly(steps,fade,0,.18);
      const side = document.dir === 'rtl' ? -1 : 1;
      const ground = $('.ground');
      // Under 940 px the harvest glow extends below the gate. Let the blades
      // spread outwards under the walk until the wash covers the garden.
      const bank = w < 940 ? `translateY(6%) scale(${side*1.4},1.22)` : `translateY(65%) scale(${side*1.4},1.6)`;
      dolly(ground, { transform:[`scaleX(${side})`,bank] }, 0,w < 940 ? 1 : .53);
      next(light);
    }
    function light() {
      dolly($('.far-door'), {opacity:[0,1]},.23,.39);
      dolly($('.lattice'), fade,.14,.65);
      dolly(controller,[{opacity:1,transform:'scale(1)'},{opacity:1,transform:'scale(.97)',offset:.23},{opacity:0,transform:'scale(.74)'}],.02,.34);
      if (!shot.small) dolly($('.tagline'), fade,.22,.2);
      // Parse the sampled transforms outside the frame that paints the
      // distant doorway. Skip and Escape also cancel this pending task.
      approachTask = setTimeout(() => {
        try { approach(); } catch { onFailure(); }
      }, 17);
    }
    function approach() {
      const {x,y,small} = shot;
      const {path, far, near} = small ? thumbnail : normal;
      dolly(station,{transform:[move(0,0),move(x,y)]},0,.78,'cubic-bezier(.22,1,.36,1)');
      dolly(flight,path,0,1);
      dolly($('.beyond'),far,0,1);
      if (!small) dolly(steps,near,0,1);
      crossing.classList.add('walking');
    }
    // Let Skip paint before any camera layers start to move.
    next(() => next(stride));
  }
  return { track, release, cancelSample, frame, walk, halt, finish };
}
