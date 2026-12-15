// Keep one deadline per visit. Leaving the meadow suspends the alarm, not
// the clock. A returning visitor gets a moment to settle before a late hop.
export function visitor({ $, tufts, inactive, atHome, messages }) {
  const burrow = $('.burrow');
  const rabbit = $('.rabbit');
  const sign = $('.sign');
  const listeners = ['pointerdown', 'keydown'];
  const fringe = $('.fringe');
  const sheet = new Image();
  let seen = false, inView = false, ready = false, timer, visits = 0, active = false;
  let lastInput = -Infinity, due = 0, reaction, plannedVisit;
  const sway = [];
  function input() { lastInput = performance.now(); }
  function allowed() { return seen && ready && !inactive() && atHome() && visits < 3; }
  function plan() {
    if (active || timer || !allowed()) return;
    const now = performance.now();
    if (!due) due = now + 75000 + Math.random()*60000;
    // Pausing and rearming the same visit keeps its message.
    if (plannedVisit !== visits) {
      sign.textContent = messages.splice(Math.floor(Math.random()*messages.length),1)[0];
      plannedVisit = visits;
    }
    timer = setTimeout(hop, Math.max(1500, due - now));
  }
  function stop() {
    clearTimeout(timer);
    timer = null;
    if (!active) return;
    active = false;
    clearTimeout(reaction);
    rabbit.classList.remove('wink');
    rabbit.hidden = true;
    for (const animation of sway) animation.cancel();
    sway.length = 0;
  }
  function refresh() {
    const visible = active ? inView : seen;
    if (!visible || inactive() || !atHome()) return stop();
    if (ready) plan();
  }
  function interrupt() {
    if (!timer && !active) return;
    stop();
    // Panels and lamps may still be changing in the current event.
    setTimeout(refresh, 0);
  }
  function hop() {
    timer = null;
    if (!allowed()) return;
    // Only the first visit yields to a recent press. Even repeated presses
    // can add at most three seconds. Later hops have a plain random timer.
    const remaining = Math.min(lastInput, due) + 3000 - performance.now();
    if (!visits && remaining > 0) { timer = setTimeout(hop, remaining); return; }
    due = 0;
    visits++;
    active = true;
    rabbit.hidden = false;
    setTimeout(bendGrass, 0);
    if (visits === 1) for (const name of listeners) window.removeEventListener(name,input);
  }
  function bendGrass() {
    if (!active || inactive()) return;
    const banks = innerWidth < 940 ? [tufts[0], fringe] : [tufts[0], tufts[1], fringe];
    for (const [i, bank] of banks.entries()) {
      if (!bank.animate) continue;
      const bend = i === 0 ? -13 : 12;
      sway.push(bank.animate({transform:['none',`skewX(${bend}deg)`,`skewX(${-bend/3}deg)`,'none']},
        {duration:880, delay:i === 0 ? 80 : i === banks.length - 1 ? 1820 : 1150, easing:'ease-out'}));
    }
  }
  // The drawing never receives input. A meadow press inside the moving
  // figure can borrow its landing pose without changing the event target.
  function wink(x,y) {
    if (!active || inactive() || !atHome()) return false;
    const b = rabbit.getBoundingClientRect();
    if (x < b.left || x > b.right || y < b.top || y > b.bottom) return false;
    rabbit.classList.add('wink');
    clearTimeout(reaction);
    reaction = setTimeout(() => rabbit.classList.remove('wink'), 520);
    return true;
  }
  rabbit.addEventListener('animationend', e => {
    if (e.animationName !== 'hop') return;
    stop();
    plan();
  });
  const view = new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1];
    inView = entry.isIntersecting;
    seen = entry.intersectionRatio >= .98;
    refresh();
  }, { threshold:[0,.98] });
  view.observe(burrow);
  async function load() {
    if (visits >= 3) return;
    if (!visits) {
      const loaded = performance.getEntriesByType('navigation')[0]?.loadEventEnd || performance.now();
      due = loaded + 25000 + Math.random()*20000;
      for (const name of listeners) window.addEventListener(name,input,{passive:true});
    }
    sheet.fetchPriority = 'low';
    sheet.src = '/arcade/rabbit.webp';
    try { await sheet.decode(); }
    catch {
      for (const name of listeners) window.removeEventListener(name,input);
      return;
    }
    ready = true;
    refresh();
  }
  return { load, interrupt, refresh, wink };
}
