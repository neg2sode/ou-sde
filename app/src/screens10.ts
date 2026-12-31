// Chapter 3, the scale: a recap, then the spread around N/2 as N grows. Subtract the mean, divide by √N, and the
// spread becomes a number that no longer depends on N: this is the position x.
import type { RScreen } from './walk';
import { N, Scene, fresh, leftCount } from './scene';
import { tpl, sub, svgSub, lawAt, restBars, countAt, posPath } from './ui';
import { stages } from './screens4';
import { card, parts, side } from './screens6';
import { barChart, ease } from './screens8';
import { bind } from './screens9';
import { S5, S6 } from './screens11';
import { S7, S8, S9, S10 } from './screens12';
import { S11, S12, S13 } from './screens13';

const sup = (s: string | number) => `<sup>${s}</sup>`;
const Kt = `K${sub('t')}`, Xt = `X${sub('t')}`, x0 = `x${sub(0)}`;
const SIZES = [50, 200, 1000, 5000];
const num = (n: number) => n.toLocaleString('en');

/** The bars of Binomial(n, ½) as one path; X places a count, B is the baseline, H the height of the tallest. */
const barsPath = (n: number, X: (k: number) => number, B: number, H: number) => {
  const w = X(1) - X(0), g = Math.min(1.5, w * 0.12), bars = restBars(n);
  // Too narrow to tell apart: one shape, since hairline gaps would only wash the colour out.
  if (w < 3) return `M${(X(bars[0][0]) - w / 2).toFixed(2)},${B}${bars.map(([k, v]) => `V${(B - H * v).toFixed(2)}H${(X(k) + w / 2).toFixed(2)}`).join('')}V${B}Z`;
  return bars.map(([k, v]) => `M${(X(k) - w / 2 + g).toFixed(2)},${B}V${(B - H * v).toFixed(2)}H${(X(k) + w / 2 - g).toFixed(2)}V${B}Z`).join('');
};

const table = (rows: string[][], note: string) => `<div class="defn"><table class="c2-lim c2-chk c3-var">${rows.map(x => `<tr>${x.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table><div class="small muted">${note}</div></div>`;

// ---------- 1 · the recap ----------
const S1: RScreen = {
  title: 'What we know so far',
  run(ctx) {
    const W = 580, H = 380, T0 = 0.1, TM = 3, TOP = 0.2, w = fresh();
    const c = barChart({ W, H, kMax: N, label: `${svgSub('π', 't')}(k)`, ticks: [0, 10, 20, 25, 30, 40, 50], xLabel: 'balls on the left, k', cls: 'c3-law' });
    const X = (k: number) => 46 + (k + 0.5) * 520 / (N + 1), Y = (v: number) => H - 40 - (H - 70) * v / TOP, LV = 0.135;
    ctx.el.innerHTML = tpl('Fifty balls, so far.', `
      <div class="two derive">
        <div class="col c2-over">
          <div class="c2-ball fade c3-scene"><div class="scene-host"></div><div class="c2-runs c3-size">K${sub('t')} = <b>0</b></div></div>
          <div class="c2-excol fade hide">
            <div class="raised chart-card">${c.svg}</div>
            <div class="c2-s"><span class="mono">t = <b class="c3-t"></b></span><input class="gen-slider" type="range" min="${T0 * 1000}" max="${TM * 1000}" step="10" value="${T0 * 1000}" disabled aria-label="Time t"></div>
          </div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!, slider = q<HTMLInputElement>('.gen-slider');
    q('.c3-law').insertAdjacentHTML('beforeend', `<g class="c3-ms fade hide"><line class="c3-mean" y1="${Y(0.17)}" y2="${H - 40}"/><path class="c2-brace"/>
      <text class="tk c2-at c3-ml" y="${Y(0.17) - 8}" text-anchor="middle">mean</text><text class="tk c2-at c3-sl" y="${Y(LV) + 4}">spread</text></g>`);
    const sc = new Scene(q<HTMLElement>('.scene-host'), W, 320, w);
    ctx.onLeave(() => sc.destroy());
    // Picks at random times, on average one every 150 ms, while the balls are on show.
    let live = true;
    const pick = () => {
      if (!live) return;
      void sc.move(Math.floor(Math.random() * N), ctx.reduced ? 0 : 420);
      q('.c3-scene b').textContent = String(leftCount(w));
      ctx.after(60 - 90 * Math.log(1 - Math.random()), pick);
    };
    if (!ctx.reduced) ctx.after(1400, pick);
    const move = (v: number) => {
      slider.value = String(v);
      const t = Number(slider.value) / 1000, law = lawAt(t), p = (1 - Math.exp(-2 * t)) / 2, m = N * p, sd = Math.sqrt(N * p * (1 - p));
      c.draw(ctx.el, k => law[k], TOP);
      q('.c3-t').textContent = t.toFixed(2);
      q('.c3-mean').setAttribute('x1', String(X(m))); q('.c3-mean').setAttribute('x2', String(X(m)));
      q('.c3-ml').setAttribute('x', String(X(m))); q('.c3-sl').setAttribute('x', String(X(m + sd) + 12));
      q('.c3-ms path').setAttribute('d', `M${X(m - sd)},${Y(LV)}m0,-6v12m0,-6H${X(m + sd)}m0,-6v12`);
    };
    bind(slider, 20, move);
    move(T0 * 1000);
    q('.c3-law').classList.add('live');
    const Bin = `Binomial(N, ½ (1 − e${sup('−2t')}))`;
    stages(ctx, [
      { say: 'N = 50 balls, all on the right at the start. Each ball crosses to the other side at random times, again and again, independently of the others.',
        card: card(`<span class="c2-new">${Kt}</span>`, 'the number of balls on the left at time t, a random variable', 'one unit of t: each ball crosses once, on average') },
      { say: `One run is chance, but the chance of each count is not. Chapter 2 found all of them, exactly, at every time t.`,
        card: card(`π${sub('t')}(k) = P(${Kt} = k)<br>${Kt} ~ ${Bin}`, `the <b>distribution</b> of ${Kt}: one bar for each count k`),
        wait: 4400,
        then: () => {
          live = false;
          q('.c2-ball').classList.add('hide');
          ctx.after(ctx.reduced ? 0 : 500, () => q('.c2-excol').classList.remove('hide'));
          const t0 = performance.now();
          ctx.frame(now => {
            const u = ctx.reduced ? 1 : Math.min(1, Math.max(0, (now - t0 - 1000) / 3200));
            move(1000 * (T0 + (TM - T0) * u * u));
            if (u < 1) return true;
            slider.disabled = false;
            return false;
          });
        } },
      { say: 'In the long run, wherever the balls start, the distribution settles. Two things describe it: <b>its mean, and the spread around the mean</b>.',
        card: table([['mean', 'N/2', '= 25'], ['variance', 'N/4', '= 12.5'], ['spread', '√N/2', '≈ 3.5 balls']], 'the <b>spread</b> is the standard deviation: how far from the mean the count usually is'),
        then: () => { move(TM * 1000); q('.c3-ms').classList.remove('hide'); } },
    ]);
  },
};

// ---------- 2 · more balls ----------
const S2: RScreen = {
  title: 'More balls',
  run(ctx) {
    const W = 580, H = 300, PL = 20, PR = 20, PT = 16, B = H - 44;
    const X = (u: number) => PL + (W - PL - PR) * u;
    ctx.el.innerHTML = tpl('With more balls, does the randomness disappear?', `
      <div class="two derive">
        <div class="col">
          <div class="raised chart-card"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
            <g class="c3-old"></g><path class="c3-bars"/>
            <line class="ax" x1="${PL}" x2="${W - PR}" y1="${B}" y2="${B}"/>
            ${[0, 0.25, 0.5, 0.75, 1].map(u => `<text class="tk" x="${X(u)}" y="${B + 18}" text-anchor="middle">${u * 100}%</text>`).join('')}
            <text class="tk" x="${X(0.5)}" y="${H - 6}" text-anchor="middle">share of the balls on the left, k/N</text>
          </svg></div>
          <div class="small muted">Each distribution is drawn to the same height, to compare widths.</div>
          <table class="c2-tab c3-tab">
            <tr><th>N</th><th>spread, in balls</th><th>as a share of N</th></tr>
            ${SIZES.map((n, i) => `<tr class="fade hide" data-r="${i}"><td class="mono">${num(n)}</td><td class="mono">${(Math.sqrt(n) / 2).toFixed(1)}</td><td class="mono">${(50 / Math.sqrt(n)).toFixed(1)}%</td></tr>`).join('')}
          </table>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    const draw = (n: number) => q('.c3-bars').setAttribute('d', barsPath(n, k => X(k / n), B, B - PT));
    const row = (i: number) => q(`[data-r="${i}"]`).classList.remove('hide');
    /** Grow from size a to size b, leaving the outline of each size it passes. */
    const grow = (a: number, b: number, ms: number) => {
      const t0 = performance.now();
      let at = a;
      const leave = (i: number) => {
        const n = SIZES[i];
        q('.c3-old').insertAdjacentHTML('beforeend', `<path d="M${restBars(n).map(([k, v]) => `${X(k / n).toFixed(1)},${(B - (B - PT) * v).toFixed(1)}`).join('L')}"/>`);
      };
      leave(a);
      ctx.frame(now => {
        const u = ctx.reduced ? 1 : Math.min(1, Math.max(0, (now - t0 - 500) / ms)), e = ease(u);
        const n = SIZES[a] * (SIZES[b] / SIZES[a]) ** e;
        draw(u === 1 ? SIZES[b] : 2 * Math.round(n / 2));
        while (at < b && n >= SIZES[at + 1] * 0.999) { at++; row(at); ctx.sound.tick(); if (at < b) leave(at); }
        return u < 1;
      });
    };
    draw(SIZES[0]);
    stages(ctx, [
      { say: 'The settled distribution again, now against the <b>share</b> of the balls on the left, so that every N fits on the same axis.',
        card: card('√N/2 ≈ 3.5 balls out of 50', 'the spread is 7.1% of N'),
        then: () => row(0) },
      { say: 'Four times the balls, but only <b>twice</b> the spread. Compared with N, it has halved.',
        card: card('(√N/2) / N = 1/(2√N)', 'the spread as a share of N', 'counted in balls it grows, compared with N it shrinks'),
        wait: 1900, then: () => grow(0, 1, 1200) },
      { say: 'With 5,000 balls the share on the left is usually within 1% of one half. Seen this way, the randomness does disappear.',
        card: card(`${Kt}/N → ½`, 'as N grows, the share settles on one number', 'yet the count itself is less certain than ever: the spread is now 35 balls'),
        wait: 3600, then: () => grow(1, 3, 2800) },
      { say: 'The mean is N/2 for every N. What we care about is the spread, and it either vanishes, as a share, or grows without end, in balls. <b>How do we turn it into a number that survives N → ∞?</b>',
        card: table([['mean', 'N/2', 'known, and not random'], ['spread', '√N/2', '<b>the part we want to keep</b>']], 'two steps: leave out the mean, then rescale the spread') },
    ]);
  },
};

// ---------- 3 · subtract, then rescale ----------
const S3: RScreen = {
  title: 'Subtract, then rescale',
  run(ctx) {
    const W = 580, H = 142, PL = 20, PR = 20, PT = 30, B = H - 24;
    // The axes are chosen so that the three pictures are the same at N = 50; then they part.
    const VIEWS = [
      { name: 'divided by 1', max: 2 * Math.sqrt(50), at: [-10, -5, 0, 5, 10], by: () => 1 },
      { name: 'divided by N', max: 2 / Math.sqrt(50), at: [-0.2, -0.1, 0, 0.1, 0.2], by: (n: number) => n },
      { name: 'divided by √N', max: 2, at: [-2, -1, 0, 1, 2], by: (n: number) => Math.sqrt(n) },
    ];
    const X = (u: number) => W / 2 + (W - PL - PR) / 2 * u;
    // First view: N = 50 and N = 200, each at its own middle (m = 0), then both around 0 (m = 1).
    const CH = 330, CB = CH - 44, U = (W - PL - PR) / 150, PAIR = [200, 50];
    const CX = (n: number, k: number, m: number) => (1 - m) * (PL + U * k) + m * (W / 2 + U * (k - n / 2));
    const ticks = (cls: string, vs: number[], x: (v: number) => number, label: string) => `<g class="fade ${cls}">${vs.map(v => `<text class="tk" x="${x(v)}" y="${CB + 18}" text-anchor="middle">${lbl(v)}</text>`).join('')}<text class="tk" x="${W / 2}" y="${CH - 6}" text-anchor="middle">${label}</text></g>`;
    const lbl = (v: number) => String(v).replace('-', '−');
    ctx.el.innerHTML = tpl('Leave out the mean, then rescale the spread.', `
      <div class="two derive">
        <div class="col c2-over">
        <div class="c2-excol fade c3-pair">
          <div class="raised chart-card"><svg width="${W}" height="${CH}" viewBox="0 0 ${W} ${CH}" class="chart">
            ${PAIR.map(n => `<path class="c3-bars c3-p${n}"/>`).join('')}
            <line class="ax" x1="${PL}" x2="${W - PR}" y1="${CB}" y2="${CB}"/>
            ${ticks('c3-k', [0, 25, 50, 100, 150], v => PL + U * v, 'balls on the left, k')}
            ${ticks('c3-d hide', [-50, -25, 0, 25, 50], v => W / 2 + U * v, 'balls from the middle, k − N/2')}
          </svg></div>
          <div class="small muted legend"><span><i class="sw c3-sw50"></i><span>N = 50</span></span><span><i class="sw c3-sw200"></i><span>N = 200</span></span><span>drawn to the same height</span></div>
        </div>
        <div class="c2-excol fade hide c3-three">
          ${VIEWS.map((v, i) => `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart c3-view" data-v="${i}">
            <defs><clipPath id="c3clip${i}"><rect x="${PL}" y="0" width="${W - PL - PR}" height="${H}"/></clipPath></defs>
            <text class="c2-brl" x="${PL}" y="${PT - 12}">${v.name}</text>
            <g clip-path="url(#c3clip${i})"><path class="c3-bars"/></g>
            <line class="ax" x1="${PL}" x2="${W - PR}" y1="${B}" y2="${B}"/>
            ${v.at.map(a => `<text class="tk" x="${X(a / v.max)}" y="${B + 17}" text-anchor="middle">${lbl(a)}</text>`).join('')}
          </svg>`).join('')}
          <div class="c2-s"><span class="mono">N = <b class="c3-n"></b></span><input class="gen-slider" type="range" min="0" max="1000" value="0" disabled aria-label="Number of balls N"></div>
          <div class="small muted" style="text-align:center">drawn to the same height</div>
        </div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!, slider = q<HTMLInputElement>('.gen-slider');
    // The slider runs over N from 50 to 5,000, by equal ratios.
    const move = (v: number) => {
      slider.value = String(v);
      const n = 2 * Math.round(25 * 100 ** (Number(slider.value) / 1000));
      VIEWS.forEach((w, i) => q(`[data-v="${i}"] .c3-bars`).setAttribute('d', barsPath(n, k => X((k - n / 2) / w.by(n) / w.max), B, B - PT)));
      q('.c3-n').textContent = num(n);
    };
    bind(slider, 20, move);
    move(0);
    const slide = (m: number) => PAIR.forEach(n => q(`.c3-p${n}`).setAttribute('d', barsPath(n, k => CX(n, k, m), CB, CB - 20)));
    slide(0);
    stages(ctx, [
      { say: 'Each N has its own middle, so the distributions stand far apart. But N/2 is a fixed number: it holds none of the randomness.',
        card: parts([[Kt, 'the count'], '=', ['N/2', 'the mean,<br>not random'], '+', [`(${Kt} − N/2)`, 'the random part']]) },
      { say: 'So subtract it. Every N is now centred at 0, and <b>only the spread is left</b>.',
        card: card(`${Kt} − N/2`, 'mean 0, spread √N/2', '3.5 balls for N = 50, and 7.1 for N = 200: it still grows with N'),
        wait: 2300,
        then: () => {
          q('.c3-k').classList.add('hide');
          ctx.after(ctx.reduced ? 0 : 1500, () => q('.c3-d').classList.remove('hide'));
          const t0 = performance.now();
          ctx.frame(now => { const u = ctx.reduced ? 1 : Math.min(1, Math.max(0, (now - t0 - 500) / 1400)); slide(ease(u)); return u < 1; });
        } },
      { say: 'To hold the spread still, divide by something that grows as fast as it does. Three candidates: 1 (change nothing), N, or √N.',
        card: card(`(${Kt} − N/2) / <b>?</b>`, 'which picture keeps its size as N grows?', 'for N = 50 the three axes are chosen to give the same picture. From here on they stay fixed, and only N changes'),
        then: () => { q('.c3-pair').classList.add('hide'); ctx.after(ctx.reduced ? 0 : 500, () => q('.c3-three').classList.remove('hide')); } },
      { say: `Dividing by a number divides the variance by its square. The variance of ${Kt} − N/2 is N/4, so only one choice <b>cancels N</b>.`,
        card: `<div class="defn"><table class="c2-lim c2-chk c3-var"><tr><td>divided by 1</td><td>N/4</td><td>grows without end</td></tr><tr><td>divided by N</td><td>(N/4) / N${sup(2)} = 1/(4N)</td><td>vanishes</td></tr><tr><td>divided by √N</td><td>(N/4) / N = <b>¼</b></td><td><b>stays</b></td></tr></table>
          <div class="small muted">the variance after dividing</div></div>`,
        wait: 4600,
        then: () => {
          const t0 = performance.now();
          ctx.frame(now => {
            const u = ctx.reduced ? 1 : Math.min(1, Math.max(0, (now - t0 - 800) / 3600));
            move(1000 * ease(u));
            if (u < 1) return true;
            slider.disabled = false;
            return false;
          });
        } },
      { say: 'Why √N? Once settled, the balls are independent, each on the left with chance ½. <b>Variances add up</b>, so N balls give N times the variance, but only √N times the spread, as in the central limit theorem.',
        card: parts([['N', 'balls'], '·', ['¼', 'variance of<br>one ball'], '/', [`(√N)${sup(2)}`, 'from dividing<br>by √N'], '=', ['¼', 'no N left']]).replace(/<\/div>$/, '<div class="eq big">spread = √¼ = ½</div><div>the same number for every N, so it is still there as N → ∞</div></div>') },
    ]);
  },
};

// ---------- 4 · the position x ----------
const S4: RScreen = {
  title: 'The position x',
  run(ctx) {
    const W = 580, H = 400, PL = 44, PR = 58, PT = 34, PB = 42, XM = 2, START = 1;
    const T = (t: number) => PL + (W - PL - PR) * t, Y = (x: number) => PT + (H - PT - PB) * (XM - x) / (2 * XM);
    const xs = [-2, -1, 0, 1, 2];
    ctx.el.innerHTML = tpl('Measure the count from the middle, in units of √N.', `
      <div class="two derive">
        <div class="col">
          <div class="c3-size">N = <b></b></div>
          <div class="raised chart-card"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
            <defs><clipPath id="c3clip"><rect x="${PL}" y="${PT}" width="${W - PL - PR}" height="${H - PT - PB}"/></clipPath></defs>
            <line class="c2-level" x1="${PL}" x2="${W - PR}" y1="${Y(0)}" y2="${Y(0)}"/>
            <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${H - PB}"/><line class="ax" x1="${W - PR}" x2="${W - PR}" y1="${PT}" y2="${H - PB}"/>
            <line class="ax" x1="${PL}" x2="${W - PR}" y1="${H - PB}" y2="${H - PB}"/>
            ${xs.map(x => `<text class="tk" x="${PL - 8}" y="${Y(x) + 4}" text-anchor="end">${String(x).replace('-', '−')}</text>`).join('')}
            <text class="tk ylab" x="${PL}" y="${PT - 14}" text-anchor="middle">x</text><text class="tk ylab" x="${W - PR}" y="${PT - 14}" text-anchor="middle">k</text>
            <g class="c3-ks"></g>
            ${[0, 0.5, 1].map(t => `<text class="tk" x="${T(t)}" y="${H - PB + 18}" text-anchor="middle">${t}</text>`).join('')}
            <text class="tk" x="${T(0.5)}" y="${H - 5}" text-anchor="middle">time t</text>
            <g clip-path="url(#c3clip)" class="c3-paths"></g>
            <circle class="dot" cx="${T(0)}" r="5"/>
          </svg></div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    const size = (n: number) => {
      const r = Math.sqrt(n), path = posPath(n, START, 1), at = (k: number) => Y((k - n / 2) / r);
      const d = path.map(([t, x], i) => (i ? `H${T(t).toFixed(1)}V${Y(x).toFixed(1)}` : `M${T(0)},${Y(x).toFixed(1)}`)).join('') + `H${T(1)}`;
      const g = q('.c3-paths');
      g.querySelectorAll('path').forEach(o => { o.classList.add('hide'); ctx.after(ctx.reduced ? 0 : 1000, () => o.remove()); });
      g.insertAdjacentHTML('beforeend', `<path class="path fade hide" d="${d}"/>`);
      const now = g.lastElementChild as SVGPathElement;
      now.getBoundingClientRect();
      now.classList.remove('hide');
      // Every count has a tick while there is room; the numbers stand at the counts nearest to x = −2 … 2.
      const lo = Math.ceil(n / 2 - XM * r), hi = Math.floor(n / 2 + XM * r);
      q('.c3-ks').innerHTML = Array.from({ length: hi - lo + 1 }, (_, i) => `<line class="ax" style="stroke-width:${Math.min(1.5, (at(0) - at(1)) * 0.3).toFixed(2)}" x1="${W - PR - 5}" x2="${W - PR}" y1="${at(lo + i).toFixed(2)}" y2="${at(lo + i).toFixed(2)}"/>`).join('')
        + xs.map(x => { const k = Math.min(hi, Math.max(lo, countAt(n, x))); return `<text class="tk" x="${W - PR + 8}" y="${(at(k) + 4).toFixed(1)}">${num(k)}</text>`; }).join('');
      q('.dot').setAttribute('cy', String(at(countAt(n, START))));
      q('.c3-size b').textContent = num(n);
    };
    size(SIZES[0]);
    stages(ctx, [
      { say: 'The two steps together give the <b>position x</b>: 0 is the middle, and one unit is √N balls. The same run can be read on either axis, k on the right or x on the left.',
        card: card(`<span class="c2-new">${Xt} = (${Kt} − N/2) / √N</span>`, 'the position at time t, a random variable', `x is a value of ${Xt}, as k is of ${Kt}: x = (k − N/2)/√N, so k = N/2 + x√N`) },
      { say: 'Chapters 1 and 2 began with every ball on the right. In x that is −√N/2, which moves further away as N grows. To compare different N, start them all at <b>the same position</b>.',
        card: card(`X${sub(0)} = ${x0}`, `at the start, N/2 + ${x0}√N balls are on the left`, `drawn here: ${x0} = 1, so ${countAt(50, START)} balls of 50, or ${num(countAt(5000, START))} of 5,000 (to the nearest whole ball)`) },
      { say: 'A pick still moves exactly one ball. In x, that is a small jump, and it gets smaller as N grows.',
        card: parts([['one jump', 'one pick'], '=', ['±1', 'ball'], '/', ['√N', 'balls per<br>unit of x']], '0.14 for N = 50, but only 0.014 for N = 5,000') },
      { say: 'The jumps shrink, but they also come more often. The two balance: <b>the picture keeps its size</b>, and the staircase begins to look like a continuous path.',
        card: card('N jumps per unit of t,<br>each of size 1/√N', 'on average, one pick per ball in each unit of time, as before', 'each N shows a new run. What do these paths become as N → ∞?'),
        wait: 5400,
        then: () => {
          if (ctx.reduced) return size(SIZES[3]);
          SIZES.slice(1).forEach((n, i) => ctx.after(700 + 1700 * i, () => { size(n); ctx.sound.tick(); }));
        } },
    ]);
  },
};

export const CHAPTER3: RScreen[] = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13];
