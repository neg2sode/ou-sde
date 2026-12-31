// Chapter 3, exactly: following each ball gives the count at every time, first in the language of K_t; then the same in x,
// and the whole curve; the curve at rest, from the equation alone; and Chapters 2 and 3 side by side.
import type { RCtx, RScreen } from './walk';
import { N, Scene, fresh } from './scene';
import { tpl, sub, svgSub, mark, binomP, changeLaw, countAt } from './ui';
import { stages } from './screens4';
import { card, side } from './screens6';
import { ease } from './screens8';
import { bind } from './screens9';
import { normal, ouMean, ouVar } from './screens0';
import { SIZES, START, barsAt, neg, num, pAt, plot, run } from './screens12';

const sup = (s: string | number) => `<sup>${s}</sup>`;
const Xt = `X${sub('t')}`, Kt = `K${sub('t')}`, x0 = `x${sub(0)}`, k0 = `k${sub(0)}`, e2 = `e${sup('−2t')}`, e4 = `e${sup('−4t')}`;
const STAY = `½ (1 + ${e2})`, CAME = `½ (1 − ${e2})`;
/** The chance of being on the left at time t, for a ball that began on the left, and for one that began on the right. */
export const stay = (t: number) => (1 + Math.exp(-2 * t)) / 2, came = (t: number) => (1 - Math.exp(-2 * t)) / 2;

// ---------- 11 · from single balls to the whole curve ----------
const swapIn = (ctx: RCtx) => (from: string, to: string) => { ctx.el.querySelector(from)!.classList.add('hide'); ctx.after(ctx.reduced ? 0 : 500, () => ctx.el.querySelector(to)!.classList.remove('hide')); };

export const S11: RScreen = {
  title: 'The whole curve',
  run(ctx) {
    const W = 580, K = countAt(N, START), T0 = 0.3, r = Math.sqrt(N), a = stay(T0), b = came(T0);
    const w = fresh();
    for (let i = 0; i < K; i++) w.side[i] = 0;
    // The two groups and their sum. The axis reads balls, then positions: take half of each group away and divide by √N.
    const RH = 132, RB = RH - 22, UP = 370, cw = (W - 40) / (N + 1), CX = (k: number) => 20 + (k + 0.5) * cw;
    const law = new Map(changeLaw(N, START, T0).map(([d, p]) => [K + d, p]));
    const GROUPS: { f: (k: number) => number; mean: number; vari: number; half: number }[] = [
      { f: k => binomP(K, a, k), mean: K * a, vari: K * a * b, half: K / 2 },
      { f: k => binomP(N - K, b, k), mean: (N - K) * b, vari: (N - K) * a * b, half: (N - K) / 2 },
      { f: k => law.get(k) ?? 0, mean: K * a + (N - K) * b, vari: N * a * b, half: N / 2 }];
    const tick = (at: number, s: string | number) => `<text class="tk" x="${CX(at).toFixed(1)}" y="${RB + 16}" text-anchor="middle">${s}</text>`;
    const row = (g: typeof GROUPS[number], i: number) => `<svg width="${W}" height="${RH}" viewBox="0 0 ${W} ${RH}" class="chart">
      ${i < 2 ? `<text class="c2-brl" x="20" y="14">began on the ${i ? 'right' : 'left'}, on the left at time t</text>`
        : ['k', 'x'].map(s => `<text class="c2-brl fade ${s === 'x' ? 'hide' : ''} c3-ax${s}" x="20" y="14">together: ${svgSub(s === 'k' ? 'K' : 'X', 't')}</text>`).join('')}
      <path class="c3-bars" d="${Array.from({ length: N + 1 }, (_, k) => g.f(k) > 1e-4 ? `M${(CX(k) - cw * 0.4).toFixed(1)},${RB}V${(RB - UP * g.f(k)).toFixed(1)}h${(cw * 0.8).toFixed(1)}V${RB}Z` : '').join('')}"/>
      <path class="curve fade hide c3-axx" d="${plot(k => normal(k, g.mean, g.vari), -0.5, N + 0.5, CX, v => RB - UP * v)}"/>
      <line class="ax" x1="20" x2="${W - 20}" y1="${RB}" y2="${RB}"/>
      <g class="fade c3-axk">${[0, 10, 20, 30, 40, 50].map(k => tick(k, k)).join('')}</g>
      <g class="fade hide c3-axx">${[-3, -2, -1, 0, 1, 2, 3, 4, 5].filter(x => g.half + x * r >= 0 && g.half + x * r <= N).map(x => tick(g.half + x * r, neg(x))).join('')}</g></svg>`;
    // the last picture: the bars of √N π_t(k) and the one normal
    const H = 360, PL = 50, PR = 16, PT = 34, B = H - 42, XR = 2.2, TOP = 1.1;
    const X = (x: number) => PL + (W - PL - PR) * (x + XR) / (2 * XR), Y = (v: number) => B - (B - PT) * v / TOP;
    const bars = (n: number, t: number) => {
      const bw = X(1 / Math.sqrt(n)) - X(0), g = bw < 3 ? 0 : Math.min(1.5, bw * 0.08), l = barsAt(n, t).filter(([x, v]) => Math.abs(x) < XR && v > 1e-4);
      return bw < 3 ? `M${(X(l[0][0]) - bw / 2).toFixed(2)},${B}${l.map(([x, v]) => `V${Y(v).toFixed(2)}H${(X(x) + bw / 2).toFixed(2)}`).join('')}V${B}Z`
        : l.map(([x, v]) => `M${(X(x) - bw / 2 + g).toFixed(2)},${B}V${Y(v).toFixed(2)}H${(X(x) + bw / 2 - g).toFixed(2)}V${B}Z`).join('');
    };
    ctx.el.innerHTML = tpl('From single balls to the whole curve.', `
      <div class="two derive">
        <div class="col c2-over">
          <div class="c2-excol fade c3-boxes">
            <div class="scene-host c3-count"></div>
            <div class="small muted legend"><span>● began on the left</span><span>○ began on the right</span></div>
          </div>
          <div class="c3-two fade hide">${GROUPS.map(row).join('')}
            <div class="small muted c2-over" style="text-align:center"><span class="fade c3-axk">numbers of balls, for N = 50, ${k0} = ${K} and t = ${T0}</span><span class="fade hide c3-axx">the same bars in units of x, and the normals</span></div></div>
          <div class="c2-excol fade hide c3-whole">
            <div class="c3-size">N = <b class="c3-n"></b></div>
            <div class="raised chart-card"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
              <defs><clipPath id="c3wh"><rect x="${PL}" y="${PT - 14}" width="${W - PL - PR}" height="${B - PT + 14}"/></clipPath></defs><g clip-path="url(#c3wh)"><path class="c3-bars c3-now"/><path class="curve c3-p"/></g>
              <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${B}"/><line class="ax" x1="${PL}" x2="${W - PR}" y1="${B}" y2="${B}"/>
              ${[0, 0.5, 1].map(v => `<text class="tk" x="${PL - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}${[-2, -1, 0, 1, 2].map(v => `<text class="tk" x="${X(v)}" y="${B + 18}" text-anchor="middle">${neg(v)}</text>`).join('')}
              <text class="tk" x="${(PL + W - PR) / 2}" y="${H - 5}" text-anchor="middle">position x</text></svg></div>
            <div class="small muted legend"><span><i class="sw"></i><span>√N π${sub('t')}(k), from the balls</span></span><span><i class="sw line-sw"></i><span>the normal</span></span></div>
            <div class="c2-s"><span class="mono">t = <b class="c3-t"></b></span><input class="gen-slider" type="range" min="50" max="2000" step="10" value="${T0 * 1000}" disabled aria-label="Time t"></div>
          </div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(sel: string) => ctx.el.querySelector<T>(sel)!, slider = q<HTMLInputElement>('.gen-slider'), swap = swapIn(ctx);
    const sc = new Scene(q<HTMLElement>('.scene-host'), W, 300, w);
    ctx.onLeave(() => sc.destroy());
    for (let i = K; i < N; i++) sc.dot(i).classList.add('c3-open');
    let n = SIZES[0];
    const move = (v: number) => {
      slider.value = String(v);
      const t = Number(slider.value) / 1000;
      q('.c3-now').setAttribute('d', bars(n, t)); q('.c3-p').setAttribute('d', plot(x => pAt(x, t), -XR, XR, X, Y));
      q('.c3-t').textContent = t.toFixed(2); q('.c3-n').textContent = num(n);
    };
    bind(slider, 20, move);
    move(T0 * 1000);
    /** Lines of a formula with the left sides in one column, so that every = and + stands under the last. */
    const eqs = (rows: [string, string, string?][]) => `<div class="c3-eqs">${rows.map(([l, m, cls]) => `<div>${l}</div><div class="${cls ?? ''}">${m}</div>`).join('')}</div>`;
    const IN = '&nbsp;'.repeat(9);   // under the first letter inside “= Normal(”
    stages(ctx, [
      { say: 'Go back to the balls, and <b>follow each one on its own</b>. It has its own clock, so all that matters is the side it began on and the time that has passed.',
        card: `<div class="defn"><table class="c3-lr"><tr><th></th><th>is on the left at t</th><th>is on the right at t</th></tr>
            <tr><th>● began on the left</th><td>${STAY}</td><td>${CAME}</td></tr><tr><th>○ began on the right</th><td>${CAME}</td><td>${STAY}</td></tr></table>
          <div class="small muted">Where it comes from: as in Chapter 2, in − out for one ball is<br>d/dt chance on the left = 1 − 2 · chance on the left.<br>It starts from 1 in the first row and from 0 in the second</div></div>`,
        wait: 5200,
        then: () => {
          const last: number[] = [];
          const go = () => {
            let i = 0;
            do i = Math.floor(Math.random() * N); while (last.includes(i));   // not one still in the air
            last.push(i); if (last.length > 8) last.shift();
            void sc.move(i, ctx.reduced ? 0 : 600);
            if (!ctx.reduced) ctx.sound.tick();
          };
          for (let j = 0; j < 36; j++) ctx.after(ctx.reduced ? 0 : 700 + 110 * j, go);
        } },
      { say: `Start with ${k0} balls on the left. The balls are independent, and those that began on the same side share the same chance. So <b>the count is two binomials added up</b>.`,
        card: `<div class="defn">${eqs([[Kt, `= Binomial(${k0}, ${STAY})`], ['', `+ Binomial(N − ${k0}, ${CAME})`],
            [`𝔼[${Kt}]`, `= ${k0} · ${STAY}`, 'gap'], ['', `+ (N − ${k0}) · ${CAME}`], ['', `= <b>N/2 + (${k0} − N/2) ${e2}</b>`],
            [`Var(${Kt})`, `= N · ${STAY} · ${CAME}`, 'gap'], ['', `= <b>N/4 · (1 − ${e4})</b>`]])}
          <div class="small muted">exact for every N. The two groups have the same pair of chances, so for the variance only N = ${k0} + (N − ${k0}) matters</div></div>`,
        then: () => swap('.c3-boxes', '.c3-two') },
      { say: 'Now the position. With many balls each binomial is nearly <b>normal</b>, by the central limit theorem.',
        card: `<div class="c3-def"><span>${Xt} = (${Kt} − N/2)/√N</span><span>${x0} = (${k0} − N/2)/√N</span></div>
          <div class="defn">${eqs([[Xt, `≈ Normal(${k0}/(2√N) ${e2},`], ['', `${IN}${k0}/(4N) (1 − ${e4}))`], ['', `+ Normal(−(N − ${k0})/(2√N) ${e2},`], ['', `${IN}(N − ${k0})/(4N) (1 − ${e4}))`],
            [`𝔼[${Xt}]`, `= <b>${x0} ${e2}</b>`, 'gap'], [`Var(${Xt})`, `= <b>¼ (1 − ${e4})</b>`, 'gap']])}
          <div class="small muted">N/2 is taken away as half of each group: ${k0}/2 and (N − ${k0})/2</div></div>`,
        wait: 2400,
        then: () => ctx.after(ctx.reduced ? 0 : 900, () => {
          ctx.el.querySelectorAll('.c3-axk').forEach(e => e.classList.add('hide'));
          ctx.after(ctx.reduced ? 0 : 500, () => ctx.el.querySelectorAll('.c3-axx').forEach(e => e.classList.remove('hide')));
        }) },
      { say: 'Two independent normals add up to <b>one normal</b>, with that mean and that variance inside:',
        card: `${mark('normal', `<div class="defn"><div class="eq big">${Xt} ~ Normal(${x0} ${e2}, ¼ (1 − ${e4}))</div><div>as N → ∞; its density is p(x, t)</div></div>`)}
          <div class="small muted c2-under">found by counting balls. Differentiate it, and it does solve the equation of the curve</div>`,
        then: () => {
          swap('.c3-two', '.c3-whole');
          const last = () => run(ctx, 3200, u => move(1000 * (T0 + 1.2 * ease(u))), () => { slider.disabled = false; });
          if (ctx.reduced) { n = SIZES[3]; return last(); }
          SIZES.slice(1).forEach((m, i) => ctx.after(1500 + 800 * i, () => { n = m; move(T0 * 1000); ctx.sound.tick(); }));
          ctx.after(3500, last);
        } },
    ]);
  },
};

// ---------- 12 · the curve at rest, from the equation alone ----------
export const S12: RScreen = {
  title: 'The curve at rest',
  run(ctx) {
    const W = 580, H = 340, PL = 30, PR = 20, PT = 30, B = H - 42, STARTS = [START, -1.5], FAR = 3, NEAR = 0.5;
    const X = (x: number) => PL + (W - PL - PR) * (x + FAR) / (2 * FAR), Y = (v: number) => B - (B - PT) * v / 1.3;
    const rest = (x: number) => Math.sqrt(2 / Math.PI) * Math.exp(-2 * x * x);
    const xAxis = `<line class="ax" x1="${PL}" x2="${W - PR}" y1="${B}" y2="${B}"/>${[-3, -2, -1, 0, 1, 2, 3].map(v => `<text class="tk" x="${X(v)}" y="${B + 18}" text-anchor="middle">${neg(v)}</text>`).join('')}<text class="tk" x="${(PL + W - PR) / 2}" y="${H - 5}" text-anchor="middle">position x</text>`;
    ctx.el.innerHTML = tpl('Where does the curve settle?', `
      <div class="two derive">
        <div class="col">
          <div class="raised chart-card"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
            <defs><clipPath id="c3fg"><rect x="${PL}" y="${PT}" width="${W - PL - PR}" height="${B - PT}"/></clipPath><clipPath id="c3tn"><rect x="${PL}" y="${PT}" width="${W - PL - PR}" height="${B - PT + 10}"/></clipPath></defs>
            <g class="fade hide c3-farout">${[-1, 1].map(s => `<rect class="c3-win" x="${X(s > 0 ? 2 : -FAR)}" width="${X(1) - X(0)}" y="${PT}" height="${B - PT}"/><text class="c2-brl" x="${X(2.5 * s)}" y="${PT + 24}" text-anchor="middle">far out</text><text class="tk" x="${X(2.5 * s)}" y="${PT + 46}" text-anchor="middle">p → 0</text><text class="tk" x="${X(2.5 * s)}" y="${PT + 64}" text-anchor="middle">slope → 0</text>`).join('')}</g>
            <g clip-path="url(#c3fg)">${STARTS.map((_, i) => `<path class="c3-fill" data-f="${i}"/><path class="c3-green" data-s="${i}"/>`).join('')}</g>${xAxis}
            <g class="fade hide c3-walk"><g clip-path="url(#c3tn)">${[-1, 1].map(d => `<line class="c2-xl c3-tan" data-d="${d}"/>`).join('')}</g>${[-1, 1].map(d => `<circle class="dot" r="5" data-d="${d}"/>`).join('')}</g></svg></div>
          <div class="c2-over">
            <div class="c2-excol fade c3-clock"><div class="c3-size">t = <b class="c3-t"></b></div><div class="small muted" style="text-align:center">two starts, ${x0} = 1 and ${x0} = −1.5</div></div>
            <div class="c2-excol fade hide c3-walk">
              <div class="c3-meters">${[['p', 'p'], ['s', 'dp/dx']].map(([c, name]) => `<span class="mono">${name}</span><div><i class="c3-m${c}"></i></div><b class="mono c3-v${c}"></b>`).join('')}</div>
              <div class="c2-s"><span class="mono">x = <b class="c3-xv"></b></span><input class="gen-slider" type="range" min="0" max="${FAR * 1000}" step="10" value="${NEAR * 1000}" disabled aria-label="Distance from 0"></div></div>
          </div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(sel: string) => ctx.el.querySelector<T>(sel)!, slider = q<HTMLInputElement>('.gen-slider');
    const age = (t: number) => {
      STARTS.forEach((a, i) => { const d = plot(x => normal(x, ouMean(a, t), ouVar(t)), -FAR, FAR, X, Y); q(`[data-s="${i}"]`).setAttribute('d', d); q(`[data-f="${i}"]`).setAttribute('d', `${d}V${B}H${X(-FAR)}Z`); });
      q('.c3-t').textContent = t.toFixed(2);
    };
    /** Two points at distance x from 0, with the slope there; the two bars show how little is left of p and of its slope. */
    const move = (v: number) => {
      slider.value = String(v);
      const x = Number(slider.value) / 1000, p = rest(x), slope = -4 * x * p;
      ctx.el.querySelectorAll<SVGElement>('[data-d]').forEach(e => {
        const s = Number(e.dataset.d), at = s * x, l = 0.4 / Math.hypot(1, slope);
        if (e.tagName === 'circle') { e.setAttribute('cx', X(at).toFixed(1)); e.setAttribute('cy', Y(p).toFixed(1)); return; }
        e.setAttribute('x1', X(at - l).toFixed(1)); e.setAttribute('x2', X(at + l).toFixed(1)); e.setAttribute('y1', Y(p - s * slope * l).toFixed(1)); e.setAttribute('y2', Y(p + s * slope * l).toFixed(1));
      });
      q<HTMLElement>('.c3-mp').style.width = `${(100 * p).toFixed(1)}%`; q<HTMLElement>('.c3-ms').style.width = `${(100 * Math.abs(slope)).toFixed(1)}%`;
      q('.c3-vp').textContent = p.toFixed(3); q('.c3-vs').textContent = neg(slope.toFixed(3)).replace('−0.000', '0.000'); q('.c3-xv').textContent = x.toFixed(2);
      q('.c3-farout').classList.toggle('hide', x < 2);
    };
    bind(slider, 20, move);
    move(NEAR * 1000);
    age(0.05);
    stages(ctx, [
      { say: `As t grows, ${e2} vanishes, and ${x0} with it: <b>the start is forgotten</b>, and every curve settles into the same one. We found it by counting balls. Does the equation of the curve lead there by itself?`,
        card: card(`Normal(${x0} ${e2}, ¼ (1 − ${e4}))<br>→ <b>Normal(0, ¼)</b>`, 'the curve at rest', 'variance ¼, so spread ½'),
        wait: 4600, then: () => run(ctx, 3600, u => age(0.05 + 2.95 * ease(u))) },
      { say: 'At rest nothing changes, so <b>∂p/∂t = 0</b>, and p depends on x alone. Take one d/dx out: what is left inside is the same at every x. Far out it is 0, <b>so it is 0 everywhere</b>.',
        card: `<div class="defn"><div class="c3-eqs"><div>∂p/∂t</div><div>= ∂/∂x (2x p) + ½ ∂²p/∂x²</div><div>0</div><div>= d/dx (2x p) + ½ d²p/dx²</div><div></div><div>= d/dx ( 2x p + ½ dp/dx )</div>
            <div>0</div><div class="gap">= 2x p + ½ dp/dx</div><div><b>dp/dx</b></div><div><b>= −4x p</b></div></div>
          <div class="small muted">2x p vanishes far out too: p shrinks much faster than x grows</div></div>`,
        wait: 5600,
        then: () => {
          q('.c3-clock').classList.add('hide');
          ctx.after(ctx.reduced ? 0 : 500, () => ctx.el.querySelectorAll('.c3-walk').forEach(e => e.classList.remove('hide')));
          run(ctx, 4400, u => move(1000 * (NEAR + (FAR - NEAR) * Math.max(0, (u - 0.12) / 0.88))), () => { slider.disabled = false; });
        } },
      { say: 'Solve it. <b>The equation leads to the same normal</b>, with no balls in sight:',
        card: `<div class="defn"><div class="c2-chain"><div class="ln">(dp/dx) / p = −4x</div><div class="why">divide by p</div><div class="ln">ln p = −2x² + constant</div><div class="why">integrate</div><div class="ln"><b>p(x) = √(2/π) e${sup('−2x²')}</b></div><div class="why">the area must be 1</div></div>
          <div>this is <b>Normal(0, ¼)</b></div><div class="small muted">the curve is still, although every path keeps moving</div></div>` },
    ]);
  },
};

// ---------- 13 · side by side ----------
export const S13: RScreen = {
  title: 'Side by side',
  run(ctx) {
    const pit = `π${sub('t')}`;
    const rows: [string, string, string][][] = [
      [['one run', `${Kt}, a whole number from 0 to N`, `${Xt} = (${Kt} − N/2)/√N, any number`],
       ['its change', 'k → k + 1 at rate N − k<br>k → k − 1 at rate k', 'dX = −2X dt + dW'],
       ['all runs', `${pit}(k), one bar for each count`, 'p(x, t), a density'],
       ['their change', `d${pit}/dt = ${pit} Q`, '∂p/∂t = ∂/∂x (2x p) + ½ ∂²p/∂x²']],
      [['the start', `${`K${sub(0)}`} = 0`, `X${sub(0)} = ${x0}`],
       ['at time t', `Binomial(N, ${CAME})`, `Normal(${x0} ${e2}, ¼ (1 − ${e4}))`],
       ['at rest', 'Binomial(N, ½)', 'Normal(0, ¼)']],
    ];
    const same: [string, string][] = [
      ['one unit of time', '<span class="c2-plain">each ball crosses once, on average</span>'],
      ['the mean', `<span class="c2-plain">after a time t, its distance from the middle is multiplied by</span> ${e2}`],
      ['the variance', `<span class="c2-plain">starts at 0, and at time t it is</span> 1 − ${e4} <span class="c2-plain">of its value at rest</span>`],
      ['the next move', `<b class="c2-plain">depends on the present, ${Kt} or ${Xt}, and not on the path that led there</b>`]];
    ctx.el.innerHTML = tpl('What changed, and what did not.', `
      <table class="c2-side c3-side">
        <tr><th></th><th>Chapter 2: N balls</th><th>Chapter 3: N → ∞</th></tr>
        ${rows.map((g, i) => g.map(([a, b, d]) => `<tr class="fade hide" data-g="${i}"><td>${a}</td><td>${b}</td><td>${d}</td></tr>`).join('')).join('')}
        ${same.map(([a, b]) => `<tr class="fade hide same" data-g="2"><td>${a}</td><td colspan="2">${b}</td></tr>`).join('')}
      </table>`);
    let g = 0;
    const show = () => {
      ctx.snap(g, 3);
      ctx.el.querySelectorAll(`[data-g="${g}"]`).forEach((r, i) => ctx.after(ctx.reduced ? 0 : 160 * i, () => r.classList.remove('hide')));
      ctx.sound.tick();
      if (++g > 2) { ctx.nextPrimary(true); ctx.tap(null); }
    };
    show();
    ctx.tap(show, 'Tap anywhere to continue');
  },
};
