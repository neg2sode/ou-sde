import './styles.css';
import { startShell } from './shell';

const app = document.getElementById('app')!;

// Below tablet width the walk shows one card (handoff/reference/components/Phone.dc.html).
const phone = matchMedia('(max-width: 699px), (max-height: 459px)');

function phoneCard() {
  app.innerHTML = `
    <div class="phone">
      <svg width="120" height="96" viewBox="0 0 120 96" aria-hidden="true"><rect x="8" y="8" width="96" height="76" rx="10" fill="none" stroke="var(--text)" stroke-width="3"/><path d="M30 60c10-18 20 8 30-10s16 4 22-6" fill="none" stroke="var(--forward)" stroke-width="3" stroke-linecap="round"/><path d="M100 30l14-14 4 4-14 14-6 2z" fill="none" stroke="var(--backward)" stroke-width="3" stroke-linejoin="round"/></svg>
      <h1>This walk needs room to write.</h1>
      <p>Open it on a desktop or an iPad. You'll work the maths by hand, with a pencil or a trackpad.</p>
      <div class="mono" style="font-size:22px;padding-top:8px"><span class="fw" style="font-weight:600">π₀</span> P(t) <span class="bw" style="font-weight:600">f</span></div>
    </div>`;
}

let started = false;
function boot() {
  if (phone.matches) { if (!started) phoneCard(); else location.reload(); return; }
  if (!started) { started = true; startShell(app); }
}
phone.addEventListener('change', boot);
boot();
