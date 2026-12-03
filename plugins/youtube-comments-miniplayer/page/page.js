// Mini Player for Comments: pins the player to the bottom-right corner once
// it scrolls out of view, so the video keeps playing while you read the
// comments. Never in theater mode or full screen.
const root = document.documentElement;
let dismissed = false; // closed by the person; reset when the player is in view again
let lastState = null;

// Close button above the mini player.
const btn = document.createElement('button');
btn.id = 'yab-mini-close';
btn.type = 'button';
btn.title = 'Close mini player';
btn.setAttribute('aria-label', 'Close mini player');
btn.textContent = '×';
document.body.appendChild(btn);

const flexy = () => document.querySelector('ytd-watch-flexy');

// Toggle the classes the stylesheet keys on.
function setMini(on) {
  if (on === lastState) return;
  lastState = on;
  root.classList.toggle('yab-mini', on);
  const f = flexy();
  const usable = !!f && !f.hasAttribute('theater') && !f.hasAttribute('fullscreen');
  root.classList.toggle('yab-mini-on', on && usable);
  // Let YouTube's player recompute its size and controls.
  requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
}

function update() {
  if (location.pathname !== '/watch') { setMini(false); return; }
  const f = flexy();
  const inner = f && f.querySelector('#player-container-inner');
  if (!f || !inner || f.hasAttribute('theater') || f.hasAttribute('fullscreen')) { setMini(false); return; }
  const r = inner.getBoundingClientRect();
  if (r.height === 0) { setMini(false); return; }
  // The player's own box keeps its size: go mini once less than 35% of it is on screen.
  const out = r.bottom < r.height * 0.35;
  if (!out) dismissed = false;
  setMini(out && !dismissed);
}

// One update per frame at most.
let ticking = false;
function schedule() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { ticking = false; update(); });
}

boost.on(btn, 'click', event => {
  event.preventDefault();
  event.stopPropagation();
  dismissed = true;
  setMini(false);
});
boost.on(window, 'scroll', schedule, { passive: true });
boost.on(window, 'resize', schedule, { passive: true });
// YouTube is a single-page app: check again after each navigation inside it.
boost.on(document, 'yt-navigate-finish', () => { dismissed = false; schedule(); });
boost.on(document, 'fullscreenchange', schedule);
update();

// Undo: remove the classes and the button, and give the player its size back.
boost.cleanup(() => {
  root.classList.remove('yab-mini', 'yab-mini-on');
  btn.remove();
  window.dispatchEvent(new Event('resize'));
});
