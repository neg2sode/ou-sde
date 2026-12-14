// The 2 × 2 level map (reference/components/LevelMap.dc.html). Opens every level anchor.
import { mount, page, type Screen } from '../screen';

const LINES: Record<number, string> = {
  1: 'Time jumps in whole steps. Space is a count. Evolution is a power.',
  2: 'Same counts, but time now flows. Evolution is an exponential of a rate.',
  3: 'Time flows and space is a line. Evolution is a differential operator.',
  4: 'A power, an exponential of a rate, a differential operator: three ways to write P, one bracket.',
};
const HEAD: Record<number, string> = {
  1: 'Where we are: time in steps, space in counts.',
  2: 'What changes: time starts to flow. The counts stay.',
  3: 'What changes: the counts become a line.',
  4: 'All three levels.',
};

const cell = (n: number, sym: string, name: string) => `
  <div class="lvl" data-n="${n}" style="border-radius:16px;border:2px solid var(--hairline);padding:18px;display:flex;flex-direction:column;justify-content:space-between;transition:background .6s,color .6s,border-color .6s">
    <span class="mono" style="font-size:15px">level ${n}</span><span class="mono" style="font-size:30px;font-weight:600">${sym}</span><span style="font-size:15px">${name}</span>
  </div>`;

function levelMap(level: number, from?: number): Screen {
  return ctx => {
    const { q, qa } = mount(ctx.el, page(HEAD[level], `
      <div class="paper-area" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px">
        <div style="width:760px;height:400px;display:grid;grid-template-columns:120px repeat(2,minmax(0,1fr));grid-template-rows:32px repeat(2,minmax(0,1fr));gap:12px;position:relative">
          <span></span>
          <span class="muted" style="font-size:14px;font-weight:600;text-align:center;align-self:end">space: counts</span>
          <span class="muted" style="font-size:14px;font-weight:600;text-align:center;align-self:end">space: a line</span>
          <span class="muted" style="font-size:14px;font-weight:600;align-self:center">time: steps</span>
          ${cell(1, 'Pⁿ', 'one pick at a time')}
          <div style="border-radius:16px;border:2px dashed var(--hairline);display:flex;align-items:center;justify-content:center;font-size:14px;padding:12px;text-align:center" class="muted">not on this walk</div>
          <span class="muted" style="font-size:14px;font-weight:600;align-self:center">time: flowing</span>
          ${cell(2, 'e^{tQ}', 'a clock per ball')}
          ${cell(3, 'L, L*', 'the zoom')}
          <div class="move mono muted fade hide" style="position:absolute;font-size:15px;white-space:nowrap"></div>
        </div>
        <div class="line muted fade hide" style="font-size:17px;min-height:24px;text-align:center;max-width:760px"></div>
      </div>`));
    const paint = (lv: number) => qa('.lvl').forEach(c => {
      const n = Number(c.dataset.n);
      const now = level === 4 || n === lv, past = n < lv;
      c.style.background = now ? 'var(--text)' : past ? 'var(--raised)' : 'transparent';
      c.style.color = now ? 'var(--background)' : 'var(--secondary-text)';
      c.style.borderColor = now ? 'var(--text)' : 'var(--hairline)';
    });
    const mv = q('.move');
    if (from) {
      // the previous level first, then the move
      paint(from);
      if (level === 2) Object.assign(mv.style, { left: '-170px', width: '160px', top: '214px', textAlign: 'right' });
      if (level === 3) Object.assign(mv.style, { left: '430px', width: '120px', top: '268px', textAlign: 'center' });
      mv.textContent = level === 2 ? 'steps → flowing ↓' : 'counts → a line →';
      ctx.after(ctx.reduced ? 0 : 1200, () => { paint(level); mv.classList.remove('hide'); });
    } else paint(level);
    q('.line').textContent = LINES[level];
    ctx.after(ctx.reduced ? 0 : from ? 2200 : 900, () => q('.line').classList.remove('hide'));
  };
}

export const D1 = levelMap(1);
export const E1 = levelMap(2, 1);
export const G1 = levelMap(3, 2);
export const H4 = levelMap(4);

/** Screens not built in the MVP: a quiet card that keeps the walk's shape. Next carries on. */
export const placeholder: Screen = ctx => {
  const s = ctx.sub;
  mount(ctx.el, page('', `
    <div class="todo raised" style="margin:auto">
      <span class="chip">${s.id} · ${s.kind} · ${s.min} min</span>
      <h1 class="h1" style="font-size:28px">${s.title}</h1>
      <div class="what">${s.what}</div>
      <div class="muted small">This sub-screen follows the same patterns and isn't built in the MVP yet. Next carries on.</div>
    </div>`));
};
