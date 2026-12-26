// Boot. Below tablet size the walk shows one card asking for a desktop or an iPad;
// otherwise it loads the walk itself.
import './styles.css';
import './rewrite.css';
import './fonts';   // starts fetching the fonts alongside the walk

// Narrow means a phone. Short means a phone only on a touch screen: on a Mac, a docked
// DevTools panel makes the window short, and that must not swap the walk for the card.
const phone = matchMedia('(max-width: 699px), (max-height: 459px) and (pointer: coarse)');

// For testing, in the browser console on any page: resetWalk() forgets which screens are finished
// in every chapter (so Next waits and formulae are kept again); resetWalk({ ink: true }) also wipes
// the whiteboards. Defined here, not in the walk, so it exists even when the phone card shows.
(window as unknown as { resetWalk: (o?: { ink?: boolean }) => Promise<void> }).resetWalk = async (o = {}) => {
  try {
    for (const key of Object.keys(localStorage)) {
      if (/^ch\d+-done$/.test(key) || key === 'shelf-unseen' || (o.ink && /^ch\d+-merged$/.test(key))) localStorage.removeItem(key);
    }
  } catch { /* private mode */ }
  if (o.ink) {
    const { listBoards, deleteBoard } = await import('../vendor/ink-board/ink-board.js');
    for (const id of await listBoards()) if (/^ch\d+(-s\d+)?$/.test(id)) await deleteBoard(id);
  }
  console.info(`Progress reset${o.ink ? ', whiteboards wiped' : ''}. Reloading at the first screen.`);
  location.href = location.pathname;
};
let started = false;

function phoneCard() {
  document.getElementById('app')!.innerHTML = `
    <div class="phone">
      <svg width="120" height="96" viewBox="0 0 120 96" aria-hidden="true">
        <rect x="8" y="8" width="96" height="76" rx="10" fill="none" stroke="var(--text)" stroke-width="3"/>
        <line x1="56" x2="56" y1="22" y2="70" stroke="var(--text)" stroke-width="3" stroke-linecap="round"/>
        ${[[30, 34], [38, 52], [70, 30], [82, 44], [74, 58], [88, 64], [66, 70], [92, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="var(--secondary-text)"/>`).join('')}
      </svg>
      <h1>Open this on a desktop or an iPad.</h1>
      <p>The walk needs a large screen: room for the pictures, the maths beside them, and a whiteboard to work on.</p>
      <div class="mono phone-eq"><span class="fw">π<sub>0</sub></span> P<sup>t</sup> <b class="fvec">f</b></div>
    </div>`;
}

function boot() {
  if (phone.matches) {
    // A walk already running that becomes too small reloads into the card, and back.
    if (started) location.reload(); else phoneCard();
    return;
  }
  if (started) return;
  started = true;
  void import('./walk');
}
phone.addEventListener('change', () => (started || document.querySelector('.phone')) ? location.reload() : boot());
boot();
