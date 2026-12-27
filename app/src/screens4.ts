// The mean and the variance, worked out by moving the brackets: (π_s P) f = π_s (P f).
// Then why the distribution settles on Binomial(N, ½).
import type { RScreen, RCtx } from './walk';
import { N } from './scene';
import { tpl, dists, sub, svgSub, heightOf } from './ui';

const Kt = `K${sub('s')}`;
const pit = (s: string | number = 's') => `π${sub(s)}`;
const E = '𝔼';
const sup = (s: string | number) => `<sup>${s}</sup>`;
const F = '<span class="ffun">F</span>', FV = '<b class="fvec">f</b>';
const G = '<span class="ffun">G</span>', GV = '<b class="fvec">g</b>';
const ONE = '<b>𝟏</b>';
const a = 1 - 2 / N, b = 1 - 4 / N;

const card = (sym: string, means = '', note = '') =>
  `<div class="defn"><div class="eq big">${sym}</div>${means ? `<div>${means}</div>` : ''}${note ? `<div class="small muted">${note}</div>` : ''}</div>`;

/** A line chart of a quantity against s: computed points, a formula curve, a dashed limit. */
function tChart(o: { W: number; H: number; T: number; yMax: number; yTicks: number[]; yLabel: string; limit: number; limitLabel: string }) {
  const PL = 50, PR = 16, PT = 26, PB = 40;
  const X = (t: number) => PL + (o.W - PL - PR) * t / o.T;
  const Y = (v: number) => PT + (o.H - PT - PB) * (1 - v / o.yMax);
  const frame = `
    <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${o.H - PB}"/>
    <line class="ax" x1="${PL}" x2="${o.W - PR}" y1="${o.H - PB}" y2="${o.H - PB}"/>
    ${o.yTicks.map(v => `<text class="tk" x="${PL - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
    ${[0, o.T / 2, o.T].map(v => `<text class="tk" x="${X(v)}" y="${o.H - PB + 18}" text-anchor="middle">${v}</text>`).join('')}
    <text class="tk" x="${(X(0) + X(o.T)) / 2}" y="${o.H - 4}" text-anchor="middle">step s</text>
    <text class="tk ylab" x="${PL}" y="${PT - 12}" text-anchor="middle">${o.yLabel}</text>
    <g class="limit fade hide"><line x1="${PL}" x2="${o.W - PR}" y1="${Y(o.limit)}" y2="${Y(o.limit)}"/><text class="tk" x="${o.W - PR}" y="${Y(o.limit) - 8}" text-anchor="end">${o.limitLabel}</text></g>`;
  return { X, Y, frame };
}

/**
 * Swap a box's content smoothly: the old content fades out, then the new fades in, and the box's
 * height glides between the two, so nothing below it jumps.
 */
function crossfade(box: HTMLElement, html: string, reduced: boolean) {
  box.querySelectorAll('.xf-old').forEach(n => n.remove()); // finish a swap still in flight
  const cur = box.querySelector<HTMLElement>(':scope > .xf-cur');
  const next = document.createElement('div');
  next.className = 'xf-cur';
  next.innerHTML = html;
  if (reduced || !cur) { box.replaceChildren(next); box.style.height = ''; return; }
  const h0 = heightOf(box);
  cur.className = 'xf-old';
  next.style.opacity = '0';
  box.append(next);
  const h1 = heightOf(next);
  box.style.height = `${h0}px`;
  void box.offsetHeight; // commit the start height before animating
  requestAnimationFrame(() => {
    box.style.height = `${h1}px`;
    next.style.opacity = '1';
    cur.style.opacity = '0';
  });
  setTimeout(() => {
    cur.remove();
    if (box.lastElementChild === next) box.style.height = '';
  }, 620);
}

/** A tap-through screen: each stage crossfades the line of text and the card. */
export function stages(ctx: RCtx, steps: { say: string; card: string; then?: () => void; /** This stage's animation: taps, and the hint, wait for it to end. */ wait?: number }[]) {
  const sayEl = ctx.el.querySelector<HTMLElement>('.say')!;
  const slot = ctx.el.querySelector<HTMLElement>('.stagecard')!;
  const trail = ctx.el.querySelector<HTMLElement>('.trail');
  for (const el of [sayEl, slot]) { el.classList.remove('fade', 'hide'); el.classList.add('xf'); }
  let i = 0;
  const go = () => {
    const s = steps[i];
    ctx.snap(i, steps.length);
    ctx.hold(620);
    crossfade(sayEl, s.say, ctx.reduced);
    crossfade(slot, s.card, ctx.reduced);
    // keep the key line of each earlier stage, small, so the derivation can be read top to bottom;
    // the new line opens its own space smoothly
    if (trail && i > 0) {
      const prev = steps[i - 1].card.match(/<div class="eq big">([\s\S]*?)<\/div>/);
      if (prev) {
        const row = document.createElement('div');
        row.className = 'trail-row';
        row.innerHTML = `<div class="mono">${prev[1]}</div>`;
        trail.append(row);
        void row.offsetHeight;
        if (ctx.reduced) row.classList.add('in'); else requestAnimationFrame(() => row.classList.add('in'));
      }
    }
    s.then?.();
    i++;
    if (i >= steps.length) { ctx.nextPrimary(true); ctx.tap(null); }
    else if (s.wait && !ctx.reduced) { ctx.tap(null); ctx.after(s.wait, () => ctx.tap(go, 'Tap anywhere to continue')); }
  };
  go();
  if (!steps[0].wait || ctx.reduced) ctx.tap(go, 'Tap anywhere to continue');
}

// ---------- 14 · the mean ----------
export const R14: RScreen = {
  title: 'The mean',
  run(ctx) {
    const T = 150, all = dists(T);
    const m = all.map(p => p.reduce((s, v, k) => s + v * k, 0));
    const c = tChart({ W: 560, H: 380, T, yMax: 30, yTicks: [0, 10, 20, 25, 30], yLabel: `𝔼[${svgSub('K', 's')}]`, limit: N / 2, limitLabel: 'N/2 = 25' });
    const curve = Array.from({ length: T + 1 }, (_, t) => `${c.X(t).toFixed(1)},${c.Y(N / 2 * (1 - a ** t)).toFixed(1)}`).join(' ');
    ctx.el.innerHTML = tpl('Working out the mean.', `
      <div class="two derive">
        <div class="col">
          <div class="raised chart-card"><svg width="560" height="380" viewBox="0 0 560 380" class="chart">
            ${c.frame}
            ${m.filter((_, t) => t % 3 === 0).map((v, i) => `<circle class="dot" cx="${c.X(i * 3).toFixed(1)}" cy="${c.Y(v).toFixed(1)}" r="2.6"/>`).join('')}
            <polyline class="curve fade hide" points="${curve}"/>
          </svg></div>
          <div class="small muted legend"><span><i class="sw dot-sw"></i><span>${E}[${Kt}] computed from ${pit()}</span></span><span><i class="sw line-sw"></i><span>the formula</span></span></div>
        </div>
        <div class="col side text-col" style="width:540px">
          <p class="say fade"></p>
          <div class="stagecard fade"></div>
          <div class="trail"></div>
        </div>
      </div>`);
    stages(ctx, [
      { say: `Start with the mean, with ${F}(k) = k. To find a formula, relate one step to the next:`,
        card: card(`${E}[K${sub('s+1')}] = ${pit('s+1')} ${FV} = (${pit()} P) ${FV}`, `since ${E}[${Kt}] = ${pit()} ${FV}`) },
      { say: `${pit()}P has no simple form. But a product can be grouped the other way, and <b>P${FV}</b> is easy:`,
        card: card(`(${pit()} P) ${FV} = ${pit()} (P ${FV})`, `P${FV} is a column vector. Its entry k, (P${FV})${sub('k')} = Σ${sub('j')} P${sub('kj')} f${sub('j')}, is the average of ${F} one step after starting at k.`) },
      { say: `From k, the count goes up with chance (N − k)/N and down with chance k/N:`,
        card: card(`(P${FV})${sub('k')} = (1 − 2/N) k + 1`, `= (k + 1)(N − k)/N + (k − 1)k/N`, `so P${FV} = (1 − 2/N) ${FV} + ${ONE}, where ${ONE} is the column of ones`) },
      { say: `Multiply by ${pit()} on the left: ${pit()}${FV} = ${E}[${Kt}], and ${pit()}${ONE} = 1 because ${pit()} adds up to 1.`,
        card: card(`${E}[K${sub('s+1')}] = (1 − 2/N) ${E}[${Kt}] + 1`, 'one step of the mean, without ever writing down π<sub>s</sub>') },
      { say: `Measured from N/2, each step shrinks the gap by the same factor 1 − 2/N = 0.96. Starting from ${E}[K${sub(0)}] = 0:`,
        card: card(`${E}[${Kt}] = N/2 · (1 − (1 − 2/N)${sup('s')})`, 'the mean tends to N/2 = 25', `because ${E}[K${sub('s+1')}] − N/2 = (1 − 2/N)(${E}[${Kt}] − N/2)`),
        then: () => ctx.after(500, () => { ctx.el.querySelector('.curve')?.classList.remove('hide'); ctx.el.querySelector('.limit')?.classList.remove('hide'); }) },
    ]);
  },
};

// ---------- 15 · the variance ----------
export const R15: RScreen = {
  title: 'The variance',
  run(ctx) {
    const T = 150, all = dists(T);
    const v = all.map(p => { const m = p.reduce((s, x, k) => s + x * k, 0); return p.reduce((s, x, k) => s + x * k * k, 0) - m * m; });
    const formula = (t: number) => N / 4 + b ** t * N * (N - 1) / 4 - a ** (2 * t) * N * N / 4;
    const c = tChart({ W: 560, H: 380, T, yMax: 15, yTicks: [0, 5, 10, 12.5, 15], yLabel: `Var(${svgSub('K', 's')})`, limit: N / 4, limitLabel: 'N/4 = 12.5' });
    const curve = Array.from({ length: T + 1 }, (_, t) => `${c.X(t).toFixed(1)},${c.Y(formula(t)).toFixed(1)}`).join(' ');
    ctx.el.innerHTML = tpl('Working out the variance.', `
      <div class="two derive">
        <div class="col">
          <div class="raised chart-card"><svg width="560" height="380" viewBox="0 0 560 380" class="chart">
            ${c.frame}
            ${v.filter((_, t) => t % 3 === 0).map((x, i) => `<circle class="dot" cx="${c.X(i * 3).toFixed(1)}" cy="${c.Y(x).toFixed(1)}" r="2.6"/>`).join('')}
            <polyline class="curve fade hide" points="${curve}"/>
          </svg></div>
          <div class="small muted legend"><span><i class="sw dot-sw"></i><span>Var(${Kt}) computed from ${pit()}</span></span><span><i class="sw line-sw"></i><span>the formula</span></span></div>
        </div>
        <div class="col side text-col" style="width:540px">
          <p class="say fade"></p>
          <div class="stagecard fade"></div>
          <div class="trail"></div>
        </div>
      </div>`);
    stages(ctx, [
      { say: `For the spread, measure the distance from the middle. Centring at N/2 rather than at the moving mean keeps the step as simple as before.`,
        card: card(`${G}(k) = (k − N/2)${sup(2)}`, `with column vector ${GV}; write x = k − N/2`) },
      { say: `One step moves x up with chance (N/2 − x)/N and down with chance (N/2 + x)/N. So, as for the mean:`,
        card: card(`(P${GV})${sub('k')} = (1 − 4/N) x${sup(2)} + 1`, `= (x + 1)${sup(2)}(N/2 − x)/N + (x − 1)${sup(2)}(N/2 + x)/N`, `so P${GV} = (1 − 4/N) ${GV} + ${ONE}`) },
      { say: `Multiply by ${pit()} and solve as before. The start is K${sub(0)} = 0, so ${G}(K${sub(0)}) = N${sup(2)}/4:`,
        card: card(`${E}[(${Kt} − N/2)${sup(2)}] = N/4 + (1 − 4/N)${sup('s')} · N(N − 1)/4`, '', `from ${E}[${G}(K${sub('s+1')})] = (1 − 4/N) ${E}[${G}(${Kt})] + 1`) },
      { say: `Subtract the squared distance of the mean from N/2, which the last screen gave:`,
        card: card(`Var(${Kt}) = N/4 + (1 − 4/N)${sup('s')} N(N − 1)/4 − (1 − 2/N)${sup('2s')} N${sup(2)}/4`, 'the variance tends to N/4 = 12.5', `because Var(${Kt}) = ${E}[(${Kt} − N/2)${sup(2)}] − (${E}[${Kt}] − N/2)${sup(2)}`),
        then: () => ctx.after(500, () => { ctx.el.querySelector('.curve')?.classList.remove('hide'); ctx.el.querySelector('.limit')?.classList.remove('hide'); }) },
    ]);
  },
};

// ---------- 16 · it tends to a binomial ----------
export const R16: RScreen = {
  title: 'A binomial',
  run(ctx) {
    const TS = [1, 3, 5, 10, 20, 40, 80, 200];
    const all = dists(201);
    // Two neighbouring steps, averaged: on its own π_s sits on every other count.
    const smooth = (t: number) => all[t].map((v, k) => (v + all[t + 1][k]) / 2);
    let c = 1;
    const binom = Array.from({ length: N + 1 }, (_, k) => { const v = c / 2 ** N; c = c * (N - k) / (k + 1); return v; });
    const W = 640, H = 330, PL = 14, PB = 26, top = 24;
    const cw = (W - PL - 6) / (N + 1), bh = H - PB - top, mx = 0.2;
    const Xc = (k: number) => PL + (k + 0.5) * cw, Yv = (v: number) => H - PB - bh * Math.min(1, v / mx);
    ctx.el.innerHTML = tpl('Where it settles: a binomial.', `
      <div class="two derive">
        <div class="col">
          <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart bchart">
            <line class="ax" x1="${PL}" x2="${W - 6}" y1="${H - PB}" y2="${H - PB}"/>
            ${[0, 10, 20, 25, 30, 40, 50].map(k => `<text class="tk" x="${Xc(k)}" y="${H - 6}" text-anchor="middle">${k}</text>`).join('')}
            <g class="bars"></g>
            <polyline class="binom fade hide" points="${binom.map((v, k) => `${Xc(k).toFixed(1)},${Yv(v).toFixed(1)}`).join(' ')}"/>
            <text class="tk tbig tl" x="${W - 6}" y="${top - 6}" text-anchor="end"></text>
          </svg>
          <div class="small muted legend"><span><i class="sw"></i><span>${pit()}, two neighbouring steps averaged</span></span><span><i class="sw line-sw"></i><span>Binomial(50, ½)</span></span></div>
          <p class="small muted" style="margin:0;max-width:${W}px">On its own, ${pit()} sits on every other count (even or odd, like s), with twice the binomial chance there. Averaging two neighbouring steps fills the gaps.</p>
        </div>
        <div class="col side text-col" style="width:520px">
          <p class="say fade"></p>
          <div class="stagecard fade"></div>
        </div>
      </div>`);
    const g = ctx.el.querySelector<SVGGElement>('.bars')!;
    const tl = ctx.el.querySelector('.tl')!;
    let i = 0;
    function draw() {
      const t = TS[i], p = smooth(t);
      g.innerHTML = p.map((v, k) => `<rect class="vbar" x="${(PL + k * cw + cw * 0.15).toFixed(1)}" width="${(cw * 0.7).toFixed(1)}" y="${Yv(v).toFixed(1)}" height="${(H - PB - Yv(v)).toFixed(1)}"/>`).join('');
      tl.textContent = `s = ${t}`;
    }
    draw();
    // Let it settle once on arrival, so the shape is seen before it is explained.
    const sweep = () => { if (i < TS.length - 1) { i++; draw(); ctx.after(ctx.reduced ? 0 : 650, sweep); } };

    stages(ctx, [
      { say: `The mean tends to N/2 and the variance to N/4. Those are exactly the mean and variance of <b>N fair coin flips</b>:`,
        card: card(`Binomial(N, ½): P(k) = C(N, k) / 2${sup('N')}`, 'the number of heads in N fair coin flips', 'mean N/2, variance N/4'),
        then: () => { ctx.after(400, () => ctx.el.querySelector('.binom')?.classList.remove('hide')); ctx.after(700, sweep); } },
      { say: `Two moments are not the whole distribution. The same trick does work for every higher moment: P turns (k − N/2)${sup('m')} into a polynomial of degree m, so each ${E}[(${Kt} − N/2)${sup('m')}] follows from the lower ones. That is the exact road to ${pit()}, but a long one. <b>We skip it here and argue for the answer instead.</b>`,
        card: card(`${E}[(${Kt} − N/2)${sup(3)}], ${E}[(${Kt} − N/2)${sup(4)}], …`, 'the same method, one moment after another', 'skipped: we guess the shape, and the first two moments check the guess') },
      { say: `Why coins? Follow a single ball. Each step it is picked with chance 1/N and switches sides. Over many steps it <b>forgets where it started</b>:`,
        card: card(`P(this ball is on the left) = ½ (1 − (1 − 2/N)${sup('s')}) → ½`, 'each ball ends up like a fair coin: left or right, half and half') },
      { say: `Now look at all 50 balls together: which ones are on the left is an <b>arrangement</b>, one of 2${sup(50)}. A step flips one ball, picked at random, so each arrangement moves to each of its 50 neighbours with the same chance, and is reached from each of them with that same chance. Nothing in the rule favours any arrangement, so in the long run they are all equally likely.`,
        card: card(`every arrangement: chance 1/2${sup(50)}`, 'in the long run') },
      { say: `All arrangements equally likely is the same as saying: <b>each ball is a fair coin, independent of all the others.</b> Fifty independent fair coins, and the count of heads is a binomial: C(50, k) of the arrangements put k balls on the left.`,
        card: card(`${pit()}(k) → C(N, k) / 2${sup('N')}`, '<b>π<sub>s</sub> → Binomial(N, ½)</b>, the shape the walk settles into', 'a heuristic, true apart from the even/odd gaps; its mean and variance match what we worked out'),
        then: () => { i = TS.length - 1; draw(); } },
    ]);
  },
};

