// Chapter 3, the path: how x changes in a short time, found by counting balls; then how that change is
// distributed, which gives the equation a path follows as N → ∞.
import type { RCtx, RScreen } from './walk';
import { N, Scene, fresh, leftCount } from './scene';
import { tpl, sub, mark, mean, vari, changeLaw, posPath } from './ui';
import { stages } from './screens4';
import { card, parts, side } from './screens6';
import { chain } from './screens8';
import { normal } from './screens0';

const SIZES = [50, 200, 1000, 5000];
const Xt = `X${sub('t')}`, EQ = 'dX = −2X dt + dW';
const num = (n: number) => n.toLocaleString('en');
const neg = (s: string | number) => String(s).replace('-', '−');

const rows = (cls: string, rs: string[][], note = '') => `<div class="defn"><table class="c2-lim c2-chk c3-var ${cls}">${rs.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>${note ? `<div class="small muted">${note}</div>` : ''}</div>`;
// ---------- 5 · the pull and the randomness, by counting balls ----------
export const S5: RScreen = {
  title: 'Counting the balls',
  run(ctx) {
    const W = 580, K = 32, r = Math.sqrt(N);
    const w = fresh();
    for (let i = 0; i < K; i++) w.side[i] = 0;   // every ball sits in its own spot, so it can change sides as it is
    ctx.el.innerHTML = tpl('In a short time, how does x change?', `
      <div class="two derive">
        <div class="col">
          <div class="c3-size">x = <b class="c3-x"></b></div>
          <div class="scene-host c3-count"></div>
          <div class="c3-sides"><div><b>N/2 + x√N</b><span>balls on the left</span></div><div><b>N/2 − x√N</b><span>balls on the right</span></div></div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    const sc = new Scene(q<HTMLElement>('.scene-host'), W, 300, w);
    ctx.onLeave(() => sc.destroy());
    const read = () => { q('.c3-x').textContent = neg(((leftCount(w) - N / 2) / r).toFixed(2)); };
    read();
    // Ball 0 starts on the left and ball N − 1 on the right; they change places on the second snapshot. The extra balls
    // are chosen among the others, so they are right whenever they are lit.
    const extra = (i: number) => i > 0 && i <= 2 * K - N;
    const light = (on: (i: number) => boolean, as: 'mean' | 'vari') => { for (let i = 0; i < N; i++) { const c = sc.dot(i).classList; c.toggle('c3-lit-mean', on(i) && as === 'mean'); c.toggle('c3-lit-vari', on(i) && as === 'vari'); c.toggle('c3-dim', !on(i)); } };
    stages(ctx, [
      { say: 'A position x is a number of balls on each side: the left has <b>x√N more than half</b> of them, and the right x√N fewer.',
        card: rows('', [['left', 'N/2 + x√N', '= 25 + 7'], ['right', 'N/2 − x√N', '= 25 − 7']], `drawn here: N = 50 and k = 32, so x = 7/√50 ≈ 0.99`) },
      { say: 'Let a short time dt pass. Each ball crosses at rate 1, so it crosses with <b>chance dt</b>, whichever side it is on and whatever the others do.',
        card: rows('', [['a ball on the left', 'crosses: x − 1/√N', 'chance dt'], ['a ball on the right', 'crosses: x + 1/√N', 'chance dt']], 'dt is so short that we can ignore a ball that crosses and comes back'),
        wait: 3600,
        then: () => {
          const go = (i: number) => { void sc.move(i, ctx.reduced ? 0 : 900); read(); if (!ctx.reduced) ctx.sound.tick(); };
          ctx.after(ctx.reduced ? 0 : 700, () => go(0));
          ctx.after(ctx.reduced ? 0 : 2300, () => go(N - 1));
        } },
      { say: 'On average, what crosses from the right makes up for as many balls on the left. That leaves only the <b>extra balls on the crowded side</b>, 2x√N of them.',
        card: parts([[mean('−2x√N'), 'right<br>minus left'], '·', ['dt', 'chance that<br>each crosses'], '·', ['1/√N', 'change in x<br>for each'], '=', [mean('−2x dt'), 'average<br>change']], `we call it <b>${mean('the pull')}</b>: always towards the middle, because the crowded side has more balls to lose`),
        then: () => light(extra, 'mean') },
      { say: 'But chance decides which balls cross, so the change varies. The balls are independent, so <b>their variances add up</b>. Up or down makes no difference to a variance: now every ball counts.',
        card: parts([[vari('N'), 'all the<br>balls'], '·', ['dt', 'variance of<br>one crossing'], '·', ['1/N', '1/√N,<br>squared'], '=', [vari('dt'), 'variance of<br>the change']], 'one ball crosses with chance dt, so its variance is dt (1 − dt), nearly dt'),
        then: () => light(() => true, 'vari') },
      { say: 'N has cancelled from both, so <b>both are still there as N → ∞</b>. Dividing by √N is what does it:',
        card: `<div class="defn"><table class="c2-tab c3-scale"><tr><th>k − N/2 divided by</th><th>${mean('average change')}</th><th>${vari('variance')}</th></tr>
          <tr><td>1</td><td>−2 × position × dt</td><td>N dt</td></tr><tr><td>N</td><td>−2 × position × dt</td><td>dt/N</td></tr><tr class="now"><td>√N</td><td>${mean('−2x dt')}</td><td>${vari('dt')}</td></tr></table>
          <div class="small muted">the average change is a share of the position, so it scales along with it. The variance does not: it explodes, vanishes, or, with √N, stays</div></div>` },
    ]);
  },
};

/** The picture of the equation: a path built from its random parts, then cut finer and finer. */
function equation(ctx: RCtx) {
    const W = 580, PL = 46, PR = 16, KH = 150, XH = 262, FINE = 2000, XM = 2, START = 1, COARSE = 20;
    const T = (t: number) => PL + (W - PL - PR) * t;
    const KY = (v: number) => 84 - 52 * v / 0.6, Y = (x: number) => 26 + (XH - 66) * (XM - x) / (2 * XM);
    const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
    const noise = () => Array.from({ length: FINE }, () => gauss() / Math.sqrt(FINE));
    /** The same random parts added up over m equal steps: the steps get shorter, the randomness stays. */
    const kicks = (w: number[], m: number) => Array.from({ length: m }, (_, i) => w.slice(i * FINE / m, (i + 1) * FINE / m).reduce((s, v) => s + v, 0));
    const follow = (dW: number[]) => { let x = START; return [x, ...dW.map(d => (x += -2 * x / dW.length + d))]; };
    const w = noise(), first = follow(kicks(w, COARSE));
    const frame = (h: number, y0: number, label: string, cls: string) => `<line class="ax" x1="${PL}" x2="${PL}" y1="22" y2="${h - 38}"/><line class="${cls}" x1="${PL}" x2="${W - PR}" y1="${y0}" y2="${y0}"/><text class="tk ylab" x="${PL - 30}" y="12">${label}</text>`;
    const ticks = (h: number) => [0, 0.5, 1].map(t => `<text class="tk" x="${T(t)}" y="${h - 18}" text-anchor="middle">${t}</text>`).join('') + `<text class="tk" x="${T(0.75)}" y="${h - 18}" text-anchor="middle">time t</text>`;
    const html = `
          <div class="c2-excol fade hide c3-build">
            <svg width="${W}" height="${KH}" viewBox="0 0 ${W} ${KH}" class="chart">${frame(KH, KY(0), 'dW', 'ax')}<g class="c3-kicks"></g></svg>
            <svg width="${W}" height="${XH}" viewBox="0 0 ${W} ${XH}" class="chart c3-follow">${frame(XH, Y(0), 'x', 'c2-level')}
              ${[-2, -1, 0, 1, 2].map(v => `<text class="tk" x="${PL - 8}" y="${Y(v) + 4}" text-anchor="end">${neg(v)}</text>`).join('')}${ticks(XH)}
              <defs><clipPath id="c3fc"><rect x="${PL}" y="20" width="${W - PL - PR}" height="${XH - 56}"/></clipPath></defs>
              <path class="path c3-eq" clip-path="url(#c3fc)"/><circle class="dot" r="5" cx="${T(0)}" cy="${Y(START)}"/></svg>
            <div class="c3-size">dt = <b class="c3-dt"></b></div>
          </div>`;
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    const drawKicks = (m: number) => {
      const dW = kicks(w, m), bw = Math.max(0.6, (T(1) - T(0)) / m * 0.4);
      q('.c3-kicks').innerHTML = `<path d="${dW.map((d, i) => { const x = T((i + 0.5) / m) - bw / 2; return `M${x.toFixed(2)},${KY(0)}V${KY(d).toFixed(1)}h${bw.toFixed(2)}V${KY(0)}Z`; }).join('')}"/>`;
      q('.c3-dt').textContent = String(1 / m);
      return dW;
    };
    const drawPath = (xs: number[], upTo = xs.length) => {
      q('.c3-eq').setAttribute('d', 'M' + xs.slice(0, upTo).map((x, i) => `${T(i / (xs.length - 1)).toFixed(1)},${Y(x).toFixed(1)}`).join('L'));
      q('.c3-follow .dot').setAttribute('cx', String(T((upTo - 1) / (xs.length - 1)))); q('.c3-follow .dot').setAttribute('cy', Y(xs[upTo - 1]).toFixed(1));
    };
    return {
      html,
      start: () => { drawKicks(COARSE); drawPath(first, 1); },
      build: () => {
        const t0 = performance.now();
        let shown = 1;
        ctx.frame(now => {
          const n = ctx.reduced ? COARSE + 1 : Math.min(COARSE + 1, 1 + Math.max(0, Math.floor((now - t0 - 1100) / 130)));
          if (n !== shown) { shown = n; drawPath(first, n); if (!ctx.reduced) ctx.sound.tick(); }
          return n <= COARSE;
        });
      },
      refine: () => {
        const go = (m: number) => drawPath(follow(drawKicks(m)));
        if (ctx.reduced) return go(FINE);
        [50, 200, FINE].forEach((m, i) => ctx.after(700 + 1100 * i, () => { go(m); ctx.sound.tick(); }));
      },
    };
}

// ---------- 6 · the equation of a path ----------
export const S6: RScreen = {
  title: 'The equation of a path',
  run(ctx) {
    const W = 580, H = 360, PL = 46, PR = 74, PT = 30, PB = 42, DT = 0.02, TA = 0.1, TM = 0.2, LO = 0.2, HI = 1.6;
    const T = (t: number) => PL + (W - PL - PR) * t / TM, Y = (x: number) => PT + (H - PT - PB) * (HI - x) / (HI - LO);
    // A run whose change over the marked dt is large enough to see, and that stays in the picture.
    const at = (p: [number, number][], t: number) => { let v = p[0][1]; for (const [s, x] of p) { if (s > t) break; v = x; } return v; };
    let run = posPath(5000, 1, TM);
    for (let i = 0; i < 300; i++) {
      const d = Math.abs(at(run, TA + DT) - at(run, TA));
      if (d > 0.13 && d < 0.3 && run.every(([, x]) => x > LO + 0.05 && x < HI - 0.05)) break;
      run = posPath(5000, 1, TM);
    }
    const a = at(run, TA), b = at(run, TA + DT);
    // The change over dt from x = 1: bars of area = chance, against the normal curve.
    const DM = 0.6, VM = 3.4, CL = 20, CR = 20, CB = H - 42;
    const CX = (v: number) => CL + (W - CL - CR) * (v + DM) / (2 * DM), CY = (v: number) => CB - (CB - 20) * v / VM;
    const bars = (n: number) => {
      const r = Math.sqrt(n), w = CX(1 / r) - CX(0), g = w < 3 ? 0 : Math.min(1.5, w * 0.06);
      const law = changeLaw(n, 1, DT).filter(([d, p]) => Math.abs(d / r) <= DM - 0.5 / r && p > 1e-7);
      return w < 3 ? `M${(CX(law[0][0] / r) - w / 2).toFixed(2)},${CB}${law.map(([d, p]) => `V${CY(p * r).toFixed(2)}H${(CX(d / r) + w / 2).toFixed(2)}`).join('')}V${CB}Z`
        : law.map(([d, p]) => `M${(CX(d / r) - w / 2 + g).toFixed(2)},${CB}V${CY(p * r).toFixed(2)}H${(CX(d / r) + w / 2 - g).toFixed(2)}V${CB}Z`).join('');
    };
    const curve = 'M' + Array.from({ length: 241 }, (_, i) => { const v = -DM + 2 * DM * i / 240; return `${CX(v).toFixed(1)},${CY(normal(v, -2 * DT, DT)).toFixed(1)}`; }).join('L');
    const BX = T(TM) + 16;
    const eq = equation(ctx);
    ctx.el.innerHTML = tpl('The equation of a path.', `
      <div class="two derive">
        <div class="col c2-over">
          <div class="c2-excol fade c3-run">
            <div class="c3-size">N = <b>5,000</b></div>
            <div class="raised chart-card"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
              <rect class="c3-win" x="${T(TA)}" width="${T(TA + DT) - T(TA)}" y="${PT}" height="${H - PT - PB}"/>
              <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${H - PB}"/><line class="ax" x1="${PL}" x2="${W - PR}" y1="${H - PB}" y2="${H - PB}"/>
              ${[0.5, 1, 1.5].map(v => `<text class="tk" x="${PL - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}<text class="tk ylab" x="${PL}" y="${PT - 12}" text-anchor="middle">x</text>
              ${[0, 0.05, 0.1, 0.15, 0.2].map(v => `<text class="tk" x="${T(v)}" y="${H - PB + 18}" text-anchor="middle">${v}</text>`).join('')}<text class="tk" x="${(T(0) + T(TM)) / 2}" y="${H - 5}" text-anchor="middle">time t</text>
              <path class="path c3-thin" d="${run.map(([t, x], i) => (i ? `H${T(t).toFixed(1)}V${Y(x).toFixed(1)}` : `M${T(0)},${Y(x).toFixed(1)}`)).join('')}H${T(TM)}"/>
              <circle class="dot" r="5" cx="${T(TA)}" cy="${Y(a)}"/><circle class="dot" r="5" cx="${T(TA + DT)}" cy="${Y(b)}"/>
              <path class="c2-level" d="M${T(TA)},${Y(a)}H${BX - 8}M${T(TA + DT)},${Y(b)}H${BX - 8}"/>
              <path class="c2-brace" d="M${BX - 6},${Y(a)}h12m-6,0V${Y(b)}m-6,0h12"/><text class="c2-ch c3-dx" x="${BX + 14}" y="${(Y(a) + Y(b)) / 2 + 5}">dX</text>
              <text class="tk c2-at" x="${T(TA + DT / 2)}" y="${PT - 8}" text-anchor="middle">dt</text>
            </svg></div>
          </div>
          <div class="c2-excol fade hide c3-hist">
            <div class="c3-size">N = <b class="c3-n"></b></div>
            <div class="raised chart-card"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
              <g class="c3-stack"></g>
              <line class="ax" x1="${CL}" x2="${W - CR}" y1="${CB}" y2="${CB}"/>
              ${[-0.4, -0.2, 0, 0.2, 0.4].map(v => `<text class="tk" x="${CX(v)}" y="${CB + 18}" text-anchor="middle">${neg(v)}</text>`).join('')}
              <text class="tk" x="${W / 2}" y="${H - 5}" text-anchor="middle">the change dX over dt = ${DT}, from x = 1</text>
              <path class="curve" d="${curve}"/>
            </svg></div>
            <div class="small muted legend"><span><i class="sw"></i><span>the balls, exactly (area = chance)</span></span><span><i class="sw line-sw"></i><span>Normal(−2x dt, dt)</span></span></div>
          </div>${eq.html}
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    const size = (n: number) => {
      const g = q('.c3-stack');
      g.querySelectorAll('path').forEach(o => { o.classList.add('hide'); ctx.after(ctx.reduced ? 0 : 700, () => o.remove()); });
      g.insertAdjacentHTML('beforeend', `<path class="c3-bars fade hide" d="${bars(n)}"/>`);
      const now = g.lastElementChild!;
      now.getBoundingClientRect();
      now.classList.remove('hide');
      q('.c3-n').textContent = num(n);
    };
    size(SIZES[0]);
    eq.start();
    const swap = (a: string, b: string) => { q(a).classList.add('hide'); ctx.after(ctx.reduced ? 0 : 500, () => q(b).classList.remove('hide')); };
    stages(ctx, [
      { say: 'We know the average and the variance of the change, but not yet its distribution. First, a name for it:',
        card: card(`<span class="c2-new">dX = X${sub('t+dt')} − ${Xt}</span>`, 'the change over the next dt, a random variable', 'mean −2x dt, variance dt. In the picture dt = 0.02, so about 100 of the 5,000 balls cross') },
      { say: 'Each ball adds its own small part to dX, independent of the others because <b>it has its own clock</b>. So dX is nearly normal, by the central limit theorem. Split it into its mean and a random part, and name that part dW:',
        card: `<div class="defn">${chain('dX ≈ Normal(−2x dt, dt)', [[`−2x dt + Normal(0, dt)`, 'mean + random part'], [`<b>−2X dt + dW</b>`, 'the pull + dW']])}</div>
          <div class="defn c3-next"><div class="eq big">dW ~ Normal(0, dt)</div><div class="small muted">a new one for every dt, independent of the past, because the clocks have no memory</div></div>`,
        wait: 6200,
        then: () => {
          q('.c3-run').classList.add('hide');
          ctx.after(ctx.reduced ? 0 : 500, () => q('.c3-hist').classList.remove('hide'));
          if (ctx.reduced) return size(SIZES[3]);
          SIZES.slice(1).forEach((n, i) => ctx.after(2000 + 1400 * i, () => { size(n); ctx.sound.tick(); }));
        } },
      { say: 'In a short time <b>the randomness hides the pull</b>: √dt is much larger than dt. Why does the pull matter at all? It keeps its direction, so it adds up. The random parts go up as often as down, and mostly cancel.',
        card: `<div class="defn"><table class="c2-tab c3-scale"><tr><th></th><th>pull, 2x dt</th><th>spread, √dt</th></tr>
          <tr><td>one dt = 0.01</td><td>0.02</td><td>0.1</td></tr><tr><td>100 of them</td><td>100 · 0.02 = 2</td><td>√100 · 0.1 = 1</td></tr></table>
          <div class="small muted">with the pull kept as it is at x = 1. The variances add up, so the spread grows only like the square root</div></div>`,
        wait: 4000, then: () => { swap('.c3-hist', '.c3-build'); eq.build(); } },
      { say: 'During dt, x moves, and so its pull changes. The equation leaves that out, and <b>the shorter dt, the less it leaves out</b>. With the same randomness, cut finer and finer, the path settles down.',
        card: `${mark('sde', `<div class="defn"><div class="eq big">${EQ}</div><div>the path of the position as N → ∞, with dt → 0: the <b>Ornstein–Uhlenbeck process</b></div></div>`)}
          <div class="small muted c2-under">that the balls’ paths tend to this one is a theorem. We have shown where it comes from, not proved it</div>`,
        wait: 4200, then: eq.refine },
    ]);
  },
};

