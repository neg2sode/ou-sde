// From one step to many (π_s = π₀Pˢ), then moments, then 𝔼[F(K_s)], then f as a column vector.
// The function is a capital F (you apply it); its column vector is a bold lower-case f (you multiply it).
import type { RScreen, RCtx } from './walk';
import { N } from './scene';
import { tpl, say, dists, sub, mark } from './ui';

const Kt = `K${sub('s')}`;
const pit = (s: string | number = 's') => `π${sub(s)}`;
const E = '𝔼';
/** The function: capital F, amber. Its column vector: bold lower-case f, amber. */
const F = '<span class="ffun">F</span>';
const FV = '<b class="fvec">f</b>';
const sup = (s: string | number) => `<sup>${s}</sup>`;

const card = (cls: string, sym: string, means: string, note = '') =>
  `<div class="defn fade hide ${cls}"><div class="eq big">${sym}</div><div>${means}</div>${note ? `<div class="small muted">${note}</div>` : ''}</div>`;
const show = (ctx: RCtx, sel: string) => ctx.el.querySelector(sel)?.classList.remove('hide');

/** Green bars of a distribution over k = 0 … kMax, as SVG markup. */
function bars(p: number[], o: { W: number; H: number; kMax: number; scale: number; PL?: number; PB?: number; ticks?: number[] }) {
  const PL = o.PL ?? 10, PB = o.PB ?? 20, cw = (o.W - PL - 6) / (o.kMax + 1), bh = o.H - PB - 8;
  const rects = p.slice(0, o.kMax + 1).map((v, k) => {
    const h = bh * Math.min(1, v / o.scale);
    return `<rect class="vbar" x="${(PL + k * cw + cw * 0.15).toFixed(1)}" width="${(cw * 0.7).toFixed(1)}" y="${(o.H - PB - h).toFixed(1)}" height="${h.toFixed(1)}"/>`;
  }).join('');
  const ticks = (o.ticks ?? []).map(k => `<text class="tk" x="${PL + (k + 0.5) * cw}" y="${o.H - 5}" text-anchor="middle">${k}</text>`).join('');
  return `<line class="ax" x1="${PL}" x2="${o.W - 6}" y1="${o.H - PB}" y2="${o.H - PB}"/>${rects}${ticks}`;
}

// ---------- 10 · many steps: π_s = π₀ Pˢ ----------
export const R10: RScreen = {
  title: 'Many steps',
  run(ctx) {
    const all = dists(4);
    const mini = (t: number) => `
      <div class="mini fade hide" data-t="${t}">
        <svg width="150" height="110" viewBox="0 0 150 110" class="chart">${bars(all[t], { W: 150, H: 110, kMax: 8, scale: 1, ticks: [0, 4, 8] })}</svg>
        <div class="mono mlbl">${pit(t)}</div>
        <div class="mono mform">${t === 0 ? '&nbsp;' : `= ${pit(0)} P${t > 1 ? sup(t) : ''}`}</div>
      </div>`;
    const arrow = (t: number) => `<div class="chain-arrow fade hide" data-a="${t}"><span>× P</span><i></i></div>`;
    ctx.el.innerHTML = tpl('Step after step, the same matrix.', `
      <div class="col center">
        <div class="chain">${[0, 1, 2, 3, 4].map(t => (t ? arrow(t) : '') + mini(t)).join('')}</div>
        <p class="caption say fade" style="max-width:980px"></p>
        <div class="cards">
          ${card('pow', `P${sup('s')} = P · P · … · P`, 'P multiplied by itself, s times')}
          ${card('pit', `${pit()} = ${pit(0)} P${sup('s')}`, `the distribution of ${Kt}, from the start and s steps`)}
        </div>
      </div>`);
    const sayEl = ctx.el.querySelector<HTMLElement>('.say')!;
    ctx.snap(0, 5);
    show(ctx, '[data-t="0"]');
    say(ctx, sayEl, `Every step multiplies by the same P. So start from ${pit(0)} and keep going.`);
    let t = 0;
    ctx.tap(() => {
      if (t >= 4) return;
      t++;
      ctx.snap(t, 5);
      show(ctx, `[data-a="${t}"]`);
      ctx.after(ctx.reduced ? 0 : 250, () => show(ctx, `[data-t="${t}"]`));
      ctx.sound.tick();
      if (t === 2) say(ctx, sayEl, `${pit(2)} = ${pit(1)}P = (${pit(0)}P)P = ${pit(0)}P${sup(2)}: two steps are two copies of P.`);
      if (t === 4) {
        say(ctx, sayEl, `So at any step s, the start and <b>s copies of one matrix</b> decide the whole distribution:`);
        ctx.after(600, () => show(ctx, '.pow'));
        ctx.after(1600, () => { show(ctx, '.pit'); ctx.nextPrimary(true); });
      }
    }, 'Tap anywhere for the next step');
  },
};

// ---------- 11 · moments ----------
export const R11: RScreen = {
  title: 'Moments',
  run(ctx) {
    const TS = [0, 2, 5, 10, 15, 20, 30, 40, 60, 80, 120, 200];
    const all = dists(200);
    const W = 640, H = 290, PL = 12, PB = 24;
    const cw = (W - PL - 6) / (N + 1);
    const moment = (p: number[], m: number) => p.reduce((a, v, k) => a + v * k ** m, 0);
    ctx.el.innerHTML = tpl(`What does ${pit()} look like, exactly?`, `
      <div class="two">
        <div class="col">
          <svg width="${W}" height="${H + 40}" viewBox="0 -40 ${W} ${H + 40}" class="chart mchart"></svg>
          <div class="mtable mono fade hide"></div>
          <div class="mtrail mono fade hide"></div>
        </div>
        <div class="col side text-col" style="width:440px">
          <p class="say fade"></p>
          ${card('mom', `${E}[${Kt}], ${E}[${Kt}${sup(2)}], ${E}[${Kt}${sup(3)}], …`, `the moments of ${Kt}`, `${E}[${Kt}${sup('m')}] = Σ${sub('k')} k${sup('m')} ${pit()}(k)`)}
          <p class="say2 fade hide"></p>
        </div>
      </div>`);
    const svg = ctx.el.querySelector<SVGSVGElement>('.mchart')!;
    const tbl = ctx.el.querySelector<HTMLElement>('.mtable')!;
    const trail = ctx.el.querySelector<HTMLElement>('.mtrail')!;
    const sayEl = ctx.el.querySelector<HTMLElement>('.say')!;
    let i = TS.indexOf(20), stage = 0;
    const seen = new Map<number, number>();
    function draw() {
      const t = TS[i], p = all[t], m1 = moment(p, 1), m2 = moment(p, 2);
      const x = PL + (m1 + 0.5) * cw;
      svg.innerHTML = bars(p, { W, H, kMax: N, scale: Math.max(...p), PL, PB, ticks: [0, 10, 20, 25, 30, 40, 50] })
        + `<text class="tk tbig" x="${W - 6}" y="-24" text-anchor="end">s = ${t}</text>`
        + (stage >= 1 ? `<g class="mean"><line x1="${x}" x2="${x}" y1="-10" y2="${H - PB}"/><path d="M${x - 7},${H - PB + 12} L${x + 7},${H - PB + 12} L${x},${H - PB + 2} z"/><text x="${x + 8}" y="-14">${E}[K<tspan baseline-shift="sub" font-size="0.72em">s</tspan>] = ${m1.toFixed(2)}</text></g>` : '');
      tbl.innerHTML = `<span>${E}[${Kt}] = ${m1.toFixed(2)}</span><span>${E}[${Kt}${sup(2)}] = ${m2.toFixed(1)}</span><span class="muted">${E}[${Kt}${sup(3)}] = ${moment(p, 3).toFixed(0)}</span><span class="muted">…</span>`;
      if (stage >= 2) {
        seen.set(t, m1);
        trail.innerHTML = `<span class="muted">${E}[${Kt}] so far:</span>` + [...seen.entries()].sort((a, b) => a[0] - b[0])
          .map(([tt, m]) => `<span class="chip-m${tt === t ? ' now' : ''}">s = ${tt}: ${m.toFixed(2)}</span>`).join('');
      }
    }
    draw();

    ctx.snap(0, 3);
    // Why first: we want a formula, not numbers. Then the route: the moments, which the reader already knows.
    say(ctx, sayEl, `We can compute ${pit()} = ${pit(0)}P${sup('s')} for any s, but that gives 51 numbers, not a formula. We want the <b>exact form</b> of ${pit()}: how the shape depends on s.`);
    ctx.tap(() => {
      if (stage === 0) {
        stage = 1;
        ctx.snap(1, 3);
        say(ctx, sayEl, `We will get there through the <b>moments</b> of ${Kt}.`);
        ctx.after(500, () => show(ctx, '.mom'));
        show(ctx, '.mtable');
        draw();
      } else if (stage === 1) {
        stage = 2;
        ctx.snap(2, 3);
        const s2 = ctx.el.querySelector<HTMLElement>('.say2')!;
        s2.innerHTML = `${Kt} takes only 51 values, so its first 50 moments pin ${pit()} down completely. <b>A formula for the moments gives a formula for ${pit()}.</b>`;
        show(ctx, '.say2'); show(ctx, '.mtrail');
        draw();
        ctx.nextPrimary(true);
        ctx.tap(() => { i = (i + 1) % TS.length; draw(); ctx.sound.tick(); }, 'Tap anywhere for a later s');
      }
    }, 'Tap anywhere to continue');
  },
};

// ---------- 12 · one kind of question: 𝔼[F(K_s)] ----------
export const R12: RScreen = {
  title: 'Any average',
  run(ctx) {
    const t = 20, p = dists(t)[t];
    const FS: { name: string; f: (k: number) => number; note: string }[] = [
      { name: 'k', f: k => k, note: 'the mean' },
      { name: `k${sup(2)}`, f: k => k * k, note: 'the second moment' },
      { name: `(k − 25)${sup(2)}`, f: k => (k - 25) ** 2, note: 'the average squared distance from the middle' },
      { name: '50 − k', f: k => 50 - k, note: 'the average number on the right' },
      { name: '1 if k = 14, else 0', f: k => (k === 14 ? 1 : 0), note: `a single chance: ${pit()}(14)` },
      { name: '1 if k ≥ 20, else 0', f: k => (k >= 20 ? 1 : 0), note: `the chance that at least 20 are on the left` },
      { name: `(−1)${sup('k')}`, f: k => (k % 2 ? -1 : 1), note: 'even minus odd: exactly 1, since after an even number of steps the count is always even' },
    ];
    const W = 640, H = 360, PL = 12, PB = 24, FT = 30, FB = 160; // F band on top, bars below
    const cw = (W - PL - 6) / (N + 1);
    ctx.el.innerHTML = tpl('One kind of question.', `
      <div class="two">
        <div class="col">
          <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart fchart"></svg>
          <div class="small muted legend"><span><i class="sw"></i><span>${pit()}(k), s = ${t}</span></span><span><i class="sw f"></i><span>${F}(k)</span></span></div>
        </div>
        <div class="col side text-col" style="width:460px">
          <p class="say fade"></p>
          <div class="raised fnow fade hide"></div>
          ${card('ef', `${E}[${F}(${Kt})] = Σ${sub('k')} ${F}(k) ${pit()}(k)`, `for any function ${F} that gives a number to each count k`)}
        </div>
      </div>`);
    const svg = ctx.el.querySelector<SVGSVGElement>('.fchart')!;
    const now = ctx.el.querySelector<HTMLElement>('.fnow')!;
    const sayEl = ctx.el.querySelector<HTMLElement>('.say')!;
    let i = 0;
    function draw() {
      const Fi = FS[i], vals = Array.from({ length: N + 1 }, (_, k) => Fi.f(k));
      const hi = Math.max(0, ...vals), lo = Math.min(0, ...vals), X = (k: number) => PL + (k + 0.5) * cw;
      const fy = (v: number) => FT + (FB - FT) * (hi - v) / ((hi - lo) || 1);
      svg.innerHTML = `<g transform="translate(0 ${FB + 14})">${bars(p, { W, H: H - FB - 14, kMax: N, scale: Math.max(...p), PL, PB, ticks: [0, 10, 20, 30, 40, 50] })}</g>`
        + `<line class="ax faint-ax" x1="${PL}" x2="${W - 6}" y1="${fy(0)}" y2="${fy(0)}"/>`
        + `<polyline class="fline" points="${vals.map((v, k) => `${X(k).toFixed(1)},${fy(v).toFixed(1)}`).join(' ')}"/>`
        + vals.map((v, k) => `<circle class="fdot" cx="${X(k).toFixed(1)}" cy="${fy(v).toFixed(1)}" r="2.4"/>`).join('')
        + `<text class="tk" x="${PL}" y="${FT - 12}">F(k)</text>`;
      const ev = p.reduce((a, v, k) => a + v * vals[k], 0);
      now.innerHTML = `<div class="fname"><span class="ffun">F</span>(k) = ${Fi.name}</div>
        <div class="fval">${E}[${F}(${Kt})] = <b>${Math.abs(ev) < 0.01 ? ev.toFixed(4) : ev.toFixed(2)}</b></div>
        <div class="fnote">${Fi.note}</div>
        <div class="fcount small muted">${i + 1} of ${FS.length}</div>`;
    }
    draw();

    // Why: every moment is the same recipe with different numbers. So let the numbers be anything.
    say(ctx, sayEl, 'Every moment follows the same recipe: a number for each count k, weighted by its chance, added up. Let the numbers be <b>anything</b>:');
    ctx.after(1600, () => show(ctx, '.ef'));
    ctx.after(2600, () => show(ctx, '.fnow'));
    let taps = 0;
    ctx.tap(() => {
      i = (i + 1) % FS.length; draw(); taps++; ctx.sound.tick();
      if (taps === 4) say(ctx, sayEl, `Moments, single chances, chances of ranges: all are ${E}[${F}(${Kt})] for some ${F}. <b>Know ${E}[${F}(${Kt})] for every ${F}, and you know ${pit()}.</b>`);
      if (taps >= 4) ctx.nextPrimary(true);
    }, 'Tap anywhere for another F');
  },
};

// ---------- 13 · F as a column vector f ----------
export const R13: RScreen = {
  title: 'F as a column vector',
  run(ctx) {
    const rowE = (k: string) => `<span class="ve">${pit()}(${k})</span>`;
    const colE = (k: string) => `<span class="ve">f${sub(k)}</span>`;
    const prod = (k: string) => `<span class="pe" data-k="${k}">${pit()}(${k}) f${sub(k)}</span>`;
    ctx.el.innerHTML = tpl(`Write ${F} as a column vector.`, `
      <div class="col center r13">
        <p class="say fade" style="max-width:1000px;text-align:center"></p>
        <div class="fvdef-row">
          ${card('fvdef', `${FV} = (${F}(0), ${F}(1), …, ${F}(50))ᵀ`, `the <b>column vector</b> of ${F}: its 51 values, stacked in order of k. Entry k is f${sub('k')} = ${F}(k).`, `for example, ${F}(k) = k${sup(2)} gives ${FV} = (0, 1, 4, 9, …, 2500)ᵀ`)}
        </div>
        <div class="rxc mono fade hide">
          <div class="vrow"><span class="br">[</span>${['0', '1'].map(rowE).join('')}<span class="ve dots">⋯</span>${rowE('50')}<span class="br">]</span></div>
          <div class="vcol"><span class="vlbl">${FV}</span>${['0', '1'].map(colE).join('')}<span class="ve dots">⋮</span>${colE('50')}</div>
          <div class="eqs">=</div>
          <div class="sum">${prod('0')}<span>+</span>${prod('1')}<span>+ ⋯ +</span>${prod('50')}</div>
          <div class="eqs">=</div>
          <div class="ve">${E}[${F}(${Kt})]</div>
        </div>
        <div class="cards">
          ${card('fn', F, `a <b>function</b>: give it a count k, it gives back a number ${F}(k)`, 'you apply it')}
          ${card('fv', FV, `a <b>column vector</b>: the same 51 numbers, written as one object`, 'you multiply it')}
          ${mark('avg', card('final', `${E}[${F}(${Kt})] = ${pit()} ${FV} = ${pit(0)} P${sup('s')} ${FV}`, 'the start, s steps, and the question, multiplied in order'))}
        </div>
      </div>`);
    const sayEl = ctx.el.querySelector<HTMLElement>('.say')!;
    ctx.snap(0, 4);
    // Why: the average multiplies matching entries and adds, and π_s is already a row. So stack F's values in a column.
    say(ctx, sayEl, `${E}[${F}(${Kt})] = Σ${sub('k')} ${pit()}(k) ${F}(k) multiplies <b>matching entries</b> and adds them up. ${pit()} is already a row vector; to write this as one product, put ${F}'s values in a column.`);
    ctx.after(1800, () => show(ctx, '.fvdef'));
    let stage = 0, busy = false;
    ctx.tap(async () => {
      if (busy || stage > 2) return;
      busy = true;
      ctx.snap(stage + 1, 4);
      if (stage === 0) {
        stage = 1;
        say(ctx, sayEl, `Now row × column: multiply entry k of ${pit()} by entry k of ${FV}, for every k, and add.`);
        show(ctx, '.rxc');
        for (const k of ['0', '1', '50']) {
          await ctx.wait(ctx.reduced ? 0 : 900);
          ctx.el.querySelectorAll('.pe').forEach(e => e.classList.toggle('lit', (e as HTMLElement).dataset.k === k));
        }
        await ctx.wait(800);
        ctx.el.querySelectorAll('.pe').forEach(e => e.classList.remove('lit'));
      } else if (stage === 1) {
        stage = 2;
        say(ctx, sayEl, `${F} and ${FV} hold the same information, but they are different kinds of object:`);
        show(ctx, '.fn');
        ctx.after(800, () => show(ctx, '.fv'));
      } else if (stage === 2) {
        stage = 3;
        say(ctx, sayEl, `With ${pit()} = ${pit(0)}P${sup('s')}, the whole average is one product:`);
        ctx.after(500, () => { show(ctx, '.final'); ctx.nextPrimary(true); });
      }
      busy = false;
    }, 'Tap anywhere to continue');
  },
};
