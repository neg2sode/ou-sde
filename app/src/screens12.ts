// Chapter 3, the distribution: the bars of π_t become a curve, one bar of Chapter 2 regrouped with nothing left out,
// the equation of the curve (Fokker–Planck), and what each of its terms does.
import type { RCtx, RScreen } from './walk';
import { tpl, sub, svgSub, mark, mean, vari, changeLaw, countAt, posPath } from './ui';
import { stages } from './screens4';
import { card, parts, side } from './screens6';
import { arrowPath, chain, ease } from './screens8';
import { bind } from './screens9';
import { normal, ouMean, ouVar } from './screens0';

export const SIZES = [50, 200, 1000, 5000], START = 1;
const pit = `π${sub('t')}`;
export const num = (n: number) => n.toLocaleString('en');
export const neg = (s: string | number) => String(s).replace('-', '−');
const signed = (v: number, d = 2) => (v > 0 ? '+' : '') + neg(v.toFixed(d));
/** The curve p(x, t) from x₀ = 1, and the bars it comes from: [x, √n π_t(k)] with n balls. */
export const pAt = (x: number, t: number) => normal(x, ouMean(START, t), ouVar(t));
export const barsAt = (n: number, t: number): [number, number][] => {
  const r = Math.sqrt(n), x0 = (countAt(n, START) - n / 2) / r;
  return changeLaw(n, START, t).map(([d, p]) => [x0 + d / r, p * r]);
};
export const plot = (f: (x: number) => number, a: number, b: number, X: (x: number) => number, Y: (v: number) => number) =>
  'M' + Array.from({ length: 241 }, (_, i) => { const x = a + (b - a) * i / 240; return `${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`; }).join('L');
/** Run u from 0 to 1 over ms, after a short pause; at once when motion is off. */
export const run = (ctx: RCtx, ms: number, step: (u: number) => void, end?: () => void) => {
  const t0 = performance.now();
  ctx.frame(now => {
    const u = ctx.reduced ? 1 : Math.min(1, Math.max(0, (now - t0 - 700) / ms));
    step(u);
    if (u < 1) return true;
    end?.();
    return false;
  });
};

// ---------- 7 · from bars to a curve ----------
export const S7: RScreen = {
  title: 'From bars to a curve',
  run(ctx) {
    const W = 580, H = 360, PL = 50, PR = 16, PT = 34, B = H - 42, XM = 2.2, T0 = 0.3, TOP = 1.1;
    const X = (x: number) => PL + (W - PL - PR) * (x + XM) / (2 * XM), Y = (v: number) => B - (B - PT) * v / TOP;
    // The two vertical axes agree at N = 50: a chance of 0.1 stands as high as a density of 0.1·√50.
    const r0 = Math.sqrt(SIZES[0]);
    const bars = (n: number, t: number, high: boolean) => {
      const w = X(1 / Math.sqrt(n)) - X(0), g = w < 3 ? 0 : Math.min(1.5, w * 0.08), k = high ? 1 : r0 / Math.sqrt(n);
      const b = barsAt(n, t).filter(([x, v]) => Math.abs(x) < XM && v > 1e-4);
      return w < 3 ? `M${(X(b[0][0]) - w / 2).toFixed(2)},${B}${b.map(([x, v]) => `V${Y(v * k).toFixed(2)}H${(X(x) + w / 2).toFixed(2)}`).join('')}V${B}Z`
        : b.map(([x, v]) => `M${(X(x) - w / 2 + g).toFixed(2)},${B}V${Y(v * k).toFixed(2)}H${(X(x) + w / 2 - g).toFixed(2)}V${B}Z`).join('');
    };
    const axis = (cls: string, label: string, ts: number[], y: (v: number) => number) => `<g class="fade ${cls}"><text class="tk ylab" x="${PL - 34}" y="16">${label}</text>${ts.map(v => `<text class="tk" x="${PL - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}</g>`;
    ctx.el.innerHTML = tpl('With more and more balls, what do the bars become?', `
      <div class="two derive">
        <div class="col">
          <div class="c3-size">N = <b class="c3-n"></b></div>
          <div class="raised chart-card"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
            <g class="c3-stack"></g><path class="c3-bars fade hide c3-stretch"/><path class="curve fade hide c3-p"/>
            <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${B}"/><line class="ax" x1="${PL}" x2="${W - PR}" y1="${B}" y2="${B}"/>
            ${axis('c3-ch', `chance, ${svgSub('π', 't')}(k)`, [0, 0.05, 0.1, 0.15], v => Y(v * r0))}${axis('c3-de hide', `height, √N ${svgSub('π', 't')}(k)`, [0, 0.5, 1], Y)}
            <g class="fade hide c3-ab">${([['a', 0], ['b', 1]] as const).map(([s, v]) => `<text class="c2-brl" x="${X(v)}" y="${B - 8}" text-anchor="${s === 'a' ? 'end' : 'start'}" dx="${s === 'a' ? -7 : 7}">${s}</text>`).join('')}</g>
            ${[-2, -1, 0, 1, 2].map(v => `<text class="tk" x="${X(v)}" y="${B + 18}" text-anchor="middle">${neg(v)}</text>`).join('')}<text class="tk" x="${(PL + W - PR) / 2}" y="${H - 5}" text-anchor="middle">position x = (k − N/2)/√N</text>
          </svg></div>
          <div class="c2-s fade hide c3-ts"><span class="mono">t = <b class="c3-t"></b></span><input class="gen-slider" type="range" min="200" max="2000" step="10" value="${T0 * 1000}" disabled aria-label="Time t"></div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!, slider = q<HTMLInputElement>('.gen-slider');
    const size = (n: number, high: boolean) => {
      const g = q('.c3-stack');
      g.querySelectorAll('path').forEach(o => { o.classList.add('hide'); ctx.after(ctx.reduced ? 0 : 700, () => o.remove()); });
      g.insertAdjacentHTML('beforeend', `<path class="c3-bars fade hide" d="${bars(n, T0, high)}"/>`);
      const now = g.lastElementChild!;
      now.getBoundingClientRect();
      now.classList.remove('hide');
      q('.c3-n').textContent = num(n);
    };
    const grow = (high: boolean, from: number) => {
      if (ctx.reduced) return size(SIZES[3], high);
      SIZES.slice(1).forEach((n, i) => ctx.after(from + 1200 * i, () => { size(n, high); ctx.sound.tick(); }));
    };
    const move = (v: number) => {
      slider.value = String(v);
      const t = Number(slider.value) / 1000;
      q('.c3-stack path:last-child').setAttribute('d', bars(SIZES[3], t, true));
      q('.c3-p').setAttribute('d', plot(x => pAt(x, t), -XM, XM, X, Y));
      q('.c3-stretch').setAttribute('d', `${plot(x => pAt(x, t), 0, 1, X, Y)}V${B}H${X(0)}Z`);
      q('.c3-t').textContent = t.toFixed(2);
    };
    bind(slider, 20, move);
    size(SIZES[0], false);
    const peak = (n: number) => Math.max(...barsAt(n, T0).map(([, v]) => v)) / Math.sqrt(n);
    stages(ctx, [
      { say: `The equation of a path describes one run. For all runs at once, we have the distribution ${pit}: one bar for each count, now standing at its position x.`,
        card: card(`${pit}(k) = P(K${sub('t')} = k)`, 'the same bars as before, on the axis of x', `drawn here: t = ${T0}, starting from x₀ = 1`) },
      { say: 'With more balls there are more positions, 1/√N apart, and they share the same total chance, 1. So <b>each single bar shrinks to 0</b>.',
        card: `<div class="defn"><table class="c2-tab c3-scale"><tr><th>N</th><th>tallest bar</th></tr>${SIZES.map(n => `<tr><td>${num(n)}</td><td>${peak(n).toFixed(3)}</td></tr>`).join('')}</table></div>`,
        wait: 4000, then: () => grow(false, 700) },
      { say: 'The chance of one exact position vanishes, but the chance of a whole <b>stretch</b> of positions does not. So let a bar show its chance by its <b>area</b>, and find its height from its width.',
        card: parts([[`${pit}(k)`, 'area:<br>the chance'], '/', ['1/√N', 'width: from one<br>position to the next'], '=', [`√N ${pit}(k)`, 'height: does<br>not shrink']], 'the two axes are chosen so that the picture is the same at N = 50'),
        wait: 5600,
        then: () => {
          size(SIZES[0], true);
          q('.c3-ch').classList.add('hide'); ctx.after(ctx.reduced ? 0 : 500, () => q('.c3-de').classList.remove('hide'));
          grow(true, 1700);
        } },
      { say: 'The steps between bars get too small to see, and the tops run along <b>a smooth curve</b>, which moves with time.',
        card: card(`<span class="c2-new">p(x, t) ≈ √N ${pit}(k)</span>`, 'the height of the curve at position x and time t'),
        wait: 3900,
        then: () => {
          move(T0 * 1000);
          q('.c3-p').classList.remove('hide'); q('.c3-ts').classList.remove('hide');
          run(ctx, 2800, u => move(1000 * (T0 + 0.9 * ease(u))), () => { slider.disabled = false; });
        } },
      { say: 'This curve is <b>the density</b> of the position: the chance of a stretch is the area above it. Add up its bars to see why.',
        card: `<div class="defn">${chain(`P(a ≤ X${sub('t')} ≤ b)`, [[`Σ ${pit}(k)`, 'the bars from a to b'], [`Σ √N ${pit}(k) · 1/√N`, 'height × width']])}<div class="c2-chain"><div class="ln">→ <b>∫<sub>a</sub><sup>b</sup> p(x, t) dx</b></div><div class="why">as N → ∞, the bars get thinner</div></div></div>
          <div class="small muted c2-under">What equation does p follow?</div>`,
        then: () => { q('.c3-stack').classList.add('c3-faint'); q('.c3-stretch').classList.remove('hide'); q('.c3-ab').classList.remove('hide'); } },
    ]);
  },
};

// ---------- 8 · one bar, again ----------
const RT = sub('right'), LF = sub('left');
export const S8: RScreen = {
  title: 'One bar, again',
  run(ctx) {
    const W = 580, H = 390, B = H - 58, N = 50, K = 29, T0 = 0.3, r = Math.sqrt(N), Y = (v: number) => B - 272 * v, CX = [100, 290, 480], HW = 48;
    const all = new Map(barsAt(N, T0).map(([x, v]) => [Math.round(N / 2 + x * r), v])), p = [K - 1, K, K + 1].map(k => all.get(k)!), x = [K - 1, K, K + 1].map(k => (k - N / 2) / r);
    const flow = { up: p[0] * (N - K + 1), down: p[2] * (K + 1), lo: p[1] * K, hi: p[1] * (N - K) };
    const arrow = (cls: string, a: number, b: number, y: number, v: number) => `<path class="${cls}" d="${arrowPath(a, b, y, 1 + 0.4 * v)}"/>`;
    ctx.el.innerHTML = tpl('What makes one bar of the curve rise or fall?', `
      <div class="two derive">
        <div class="col">
          <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
            ${CX.map((c, i) => `<rect class="c3-bars${i === 1 ? '' : ' c3-nb'}" x="${c - HW}" width="${2 * HW}" y="${Y(p[i]).toFixed(1)}" height="${(B - Y(p[i])).toFixed(1)}"/><text class="c2-brl" x="${c}" y="${B + 20}" text-anchor="middle">${['left bar', 'this bar', 'right bar'][i]}</text><text class="tk" x="${c}" y="${B + 40}" text-anchor="middle">x = ${x[i].toFixed(2)}</text>`).join('')}
            <line class="ax" x1="20" x2="${W - 20}" y1="${B}" y2="${B}"/>
            ${arrow('c2-inh', 154, 236, 190, flow.up)}${arrow('c2-inh', 426, 344, 190, flow.down)}${arrow('c2-outh', 236, 154, 270, flow.lo)}${arrow('c2-outh', 344, 426, 270, flow.hi)}
            ${[195, 385].map(c => `<text class="c2-brl" x="${c}" y="168" text-anchor="middle">in</text><text class="c2-brl muted-t" x="${c}" y="302" text-anchor="middle">out</text>`).join('')}
          </svg>
          <div class="small muted" style="text-align:center">three neighbouring bars, for N = 50 and t = ${T0}</div>
        </div>
        <div class="col side text-col" style="width:520px"><p class="say fade"></p>
          <div class="c3-group"><div class="lhs">∂p/∂t</div>
            <div class="ln">= p${LF} · (N/2 − x${LF}√N)</div><div class="why">in, from the left bar</div>
            <div class="ln">+ p${RT} · (N/2 + x${RT}√N)</div><div class="why">in, from the right bar</div>
            <div class="ln">− p · N</div><div class="why">out: up + down = N</div></div>
          <div class="c3-again fade hide">
            <div class="c3-group"><div class="ln">= √N · [ (x p)${RT} − (x p)${LF} ]</div><div class="c3-name fade hide">${mean('the pull')}<span>x√N leans to the middle</span></div></div>
            <div class="c3-group"><div class="ln">+ N/2 · [ p${RT} − 2p + p${LF} ]</div><div class="c3-name fade hide">${vari('the random part')}<span>N/2 is the same both ways</span></div></div>
          </div>
          <div class="stagecard fade"></div></div>
      </div>`);
    stages(ctx, [
      { say: 'Chapter 2’s <b>in − out</b>, with p for the height of a bar, and the rates written with x.',
        card: '' },
      { say: '<b>The same sum in another order</b>: first the terms with x√N, then the terms with N/2.',
        card: '<div class="small muted">exact, for every N</div>',
        then: () => ctx.el.querySelector('.c3-again')!.classList.remove('hide') },
      { say: 'Each group has a meaning. One moves the curve <b>towards the middle</b>. The other favours no direction, so all it can do is <b>spread</b>.',
        card: '<div class="small muted">exact, for every N</div>',
        then: () => ctx.el.querySelectorAll('.c3-name').forEach(e => e.classList.remove('hide')) },
    ]);
  },
};

// ---------- 9 · the equation of the curve ----------
export const S9: RScreen = {
  title: 'The equation of the curve',
  run(ctx) {
    const W = 580, H = 196, PL = 50, PR = 16, PT = 30, B = H - 30, T0 = 0.3, AT = 0.5, LO = 0.1, HI = 0.9;
    const f = (x: number) => pAt(x, T0), xf = (x: number) => x * f(x), X = (x: number) => PL + (W - PL - PR) * (x - LO) / (HI - LO);
    const V = [{ name: 'x p', g: xf, a: 0, b: 0.7, at: [0, 0.3, 0.6] }, { name: 'p', g: f, a: 0.5, b: 1, at: [0.5, 0.75, 1] }];
    const Y = (i: number, v: number) => B - (B - PT) * (v - V[i].a) / (V[i].b - V[i].a);
    const v0 = ouVar(T0), m0 = ouMean(START, T0), limit = [2 * f(AT) * (1 - AT * (AT - m0) / v0), 0.5 * f(AT) * ((AT - m0) ** 2 / v0 ** 2 - 1 / v0)];
    // The last picture: many runs, and the curve at three times, standing on its own time.
    const PW = 580, PH = 380, XM = 2, TX = (t: number) => 46 + 440 * t, PY = (x: number) => 30 + (PH - 72) * (XM - x) / (2 * XM);
    const runs = Array.from({ length: 30 }, () => posPath(1000, START, 1).map(([t, x], i) => (i ? `H${TX(t).toFixed(1)}V${PY(x).toFixed(1)}` : `M${TX(0)},${PY(x).toFixed(1)}`)).join(''));
    const hump = (t: number) => `M${TX(t)},${PY(-XM)}${Array.from({ length: 121 }, (_, i) => { const x = -XM + 2 * XM * i / 120; return `L${(TX(t) + 66 * pAt(x, t)).toFixed(1)},${PY(x).toFixed(1)}`; }).join('')}L${TX(t)},${PY(XM)}Z`;
    ctx.el.innerHTML = tpl('The equation of the curve.', `
      <div class="two derive">
        <div class="col c2-over">
          <div class="c2-excol fade c3-quot">
            ${V.map((v, i) => `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart" data-p="${i}">
              <defs><clipPath id="c3q${i}"><rect x="${PL}" y="${PT - 8}" width="${W - PL - PR}" height="${B - PT + 8}"/></clipPath></defs>
              <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${B}"/><line class="ax" x1="${PL}" x2="${W - PR}" y1="${B}" y2="${B}"/>
              <text class="tk ylab" x="${PL}" y="14" text-anchor="middle">${v.name}</text>${v.at.map(a => `<text class="tk" x="${PL - 8}" y="${Y(i, a) + 4}" text-anchor="end">${a}</text>`).join('')}
              ${[0.1, 0.3, 0.5, 0.7, 0.9].map(a => `<text class="tk" x="${X(a)}" y="${B + 18}" text-anchor="middle">${a}</text>`).join('')}
              <g clip-path="url(#c3q${i})"><path class="c3-green" d="${plot(v.g, LO, HI, X, a => Y(i, a))}"/><line class="c2-xl c3-sec"/></g>
              ${(i ? [0, 1, 2] : [0, 2]).map(d => `<circle class="c3-pt ${i ? 'm-vari' : 'm-mean'}" r="6.5" data-d="${d}"/>`).join('')}
              <text class="tk c2-at c3-read" x="${W - PR}" y="14" text-anchor="end"></text></svg>`).join('')}
            <div class="c2-s"><span class="mono">N = <b class="c3-n"></b></span><input class="gen-slider" type="range" min="0" max="1000" value="0" disabled aria-label="Number of balls N"></div>
          </div>
          <div class="c2-excol fade hide c3-both"><div class="raised chart-card"><svg width="${PW}" height="${PH}" viewBox="0 0 ${PW} ${PH}" class="chart">
            <defs><clipPath id="c3bc"><rect x="46" y="30" width="${PW - 46}" height="${PH - 72}"/></clipPath></defs>
            <g clip-path="url(#c3bc)">${runs.map(d => `<path class="path c3-run1" d="${d}"/>`).join('')}${[0.15, 0.5, 1].map(t => `<path class="c3-hump" d="${hump(t)}"/>`).join('')}</g>
            <line class="ax" x1="46" x2="46" y1="30" y2="${PH - 42}"/><line class="ax" x1="46" x2="${TX(1)}" y1="${PH - 42}" y2="${PH - 42}"/>
            ${[-2, -1, 0, 1, 2].map(v => `<text class="tk" x="38" y="${PY(v) + 4}" text-anchor="end">${neg(v)}</text>`).join('')}<text class="tk ylab" x="46" y="16" text-anchor="middle">x</text>
            ${[0, 0.15, 0.5, 1].map(t => `<text class="tk" x="${TX(t)}" y="${PH - 24}" text-anchor="middle">${t}</text>`).join('')}<text class="tk" x="${TX(0.5)}" y="${PH - 5}" text-anchor="middle">time t</text>
          </svg></div><div class="small muted legend"><span><i class="sw line-sw"></i><span>30 runs, N = 1,000</span></span><span><i class="sw"></i><span>p(x, t) at three times</span></span></div></div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!, slider = q<HTMLInputElement>('.gen-slider');
    const move = (v: number) => {
      slider.value = String(v);
      const n = Math.round(50 * 100 ** (Number(slider.value) / 1000)), d = 1 / Math.sqrt(n), xs = [AT - d, AT, AT + d];
      const now = [(xf(xs[2]) - xf(xs[0])) / d, 0.5 * (f(xs[2]) - 2 * f(AT) + f(xs[0])) / d ** 2];
      V.forEach((v, i) => {
        const s = q(`[data-p="${i}"]`), l = s.querySelector('.c3-sec')!;
        s.querySelectorAll<SVGElement>('[data-d]').forEach(c => { const x = xs[Number(c.dataset.d)]; c.setAttribute('cx', X(x).toFixed(1)); c.setAttribute('cy', Y(i, v.g(x)).toFixed(1)); });
        // For x p the line runs on through the two points, to show its slope; for p it joins the two neighbours.
        const [a, b] = [v.g(xs[0]), v.g(xs[2])], over = i ? 0 : 0.2, k = (b - a) / (2 * d);
        l.setAttribute('x1', X(xs[0] - over).toFixed(1)); l.setAttribute('x2', X(xs[2] + over).toFixed(1)); l.setAttribute('y1', Y(i, a - k * over).toFixed(1)); l.setAttribute('y2', Y(i, b + k * over).toFixed(1));
        s.querySelector('.c3-read')!.textContent = `${i ? 'the random part' : 'the pull'}: ${signed(now[i], 3)}   limit: ${signed(limit[i], 3)}`;
      });
      q('.c3-n').textContent = num(n);
    };
    bind(slider, 20, move);
    move(0);
    const grow = () => { slider.disabled = true; run(ctx, 2600, u => move(1000 * ease(u)), () => { slider.disabled = false; }); };
    const FP = `∂p/∂t = ∂/∂x (2x p) + ½ ∂²p/∂x²`;
    stages(ctx, [
      { say: 'Neighbouring bars close up as N → ∞, and <b>the differences become derivatives</b>.',
        card: `<div class="c3-limit"><div class="c3-name">${mean('the pull')}</div>
            <div class="ln">√N · [ (x p)${RT} − (x p)${LF} ]</div>
            <div class="ln">= [ (2x p)${RT} − (2x p)${LF} ] / (2/√N)</div>
            <div class="ln big">→ <b>∂/∂x (2x p)</b></div>
            <div class="small muted">2/√N is the distance between the two bars, and 2x is the pull of dX = −2X dt + dW</div></div>
          <div class="c3-limit"><div class="c3-name">${vari('the random part')}</div>
            <div class="ln">N/2 · [ p${RT} − 2p + p${LF} ]</div>
            <div class="ln">= ½ [ p${RT} − 2p + p${LF} ] / (1/√N)²</div>
            <div class="ln big">→ <b>½ ∂²p/∂x²</b></div></div>
          <div class="small muted c2-under">we take it, without proof, that the tops of the bars approach a smooth curve</div>`,
        wait: 3500, then: grow },
      { say: 'One equation for a single run, one for all runs together. <b>Term by term, they match</b>:',
        card: `${mark('fp', `<div class="defn"><div class="eq big">${FP}</div><div>the density of the position as N → ∞: the <b>Fokker–Planck equation</b></div></div>`)}
          <table class="c2-tab c3-match"><tr><th></th><th>one path</th><th>the curve</th></tr><tr><td>${mean('the pull')}</td><td>−2X dt</td><td>∂/∂x (2x p)</td></tr><tr><td>${vari('the random part')}</td><td>dW, variance dt</td><td>½ ∂²p/∂x²</td></tr></table>`,
        then: () => { q('.c3-quot').classList.add('hide'); ctx.after(ctx.reduced ? 0 : 500, () => q('.c3-both').classList.remove('hide')); } },
    ]);
  },
};

// ---------- 10 · what each term does ----------
export const S10: RScreen = {
  title: 'What each term does',
  run(ctx) {
    const W = 580, H = 146, PL = 20, PR = 20, PT = 26, B = H - 22, XM = 2.5, TOP = 2.6, M0 = 1, V0 = 0.06;
    const X = (x: number) => PL + (W - PL - PR) * (x + XM) / (2 * XM), Y = (v: number) => B - (B - PT) * v / TOP;
    // From the same normal start, each equation keeps the curve normal: [mean, variance] at time t.
    const e = (t: number) => Math.exp(-2 * t);
    const VIEWS: { name: string; at: (t: number) => [number, number] }[] = [
      { name: 'the pull alone', at: t => [M0 * e(t), V0 * e(t) ** 2] },
      { name: 'the random part alone', at: t => [M0, V0 + t] },
      { name: 'both', at: t => [M0 * e(t), V0 * e(t) ** 2 + (1 - e(t) ** 2) / 4] },
    ];
    ctx.el.innerHTML = tpl('What does each term do to the curve?', `
      <div class="two derive">
        <div class="col c3-three">
          ${VIEWS.map((v, i) => `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart fade ${i ? 'hide' : ''}" data-v="${i}">
            <defs><clipPath id="c3t${i}"><rect x="${PL}" y="0" width="${W - PL - PR}" height="${B}"/></clipPath></defs>
            <text class="c2-brl" x="${PL}" y="14">${v.name}</text>
            <g clip-path="url(#c3t${i})"><path class="c3-fill"/><path class="c3-green"/><path class="c2-level c3-was" d="${plot(x => normal(x, M0, V0), -XM, XM, X, Y)}"/></g>
            <line class="ax" x1="${PL}" x2="${W - PR}" y1="${B}" y2="${B}"/>${[-2, -1, 0, 1, 2].map(a => `<text class="tk" x="${X(a)}" y="${B + 16}" text-anchor="middle">${neg(a)}</text>`).join('')}</svg>`).join('')}
          <div class="c2-s"><span class="mono">t = <b class="c3-t"></b></span><input class="gen-slider" type="range" min="0" max="1000" step="5" value="0" disabled aria-label="Time t"></div>
          <div class="small muted" style="text-align:center">dashed: the start, the same for each</div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!, slider = q<HTMLInputElement>('.gen-slider');
    const move = (v: number) => {
      slider.value = String(v);
      const t = Number(slider.value) / 1000;
      VIEWS.forEach((w, i) => {
        const [m, s] = w.at(t), d = plot(x => normal(x, m, s), -XM, XM, X, Y);
        q(`[data-v="${i}"] .c3-green`).setAttribute('d', d); q(`[data-v="${i}"] .c3-fill`).setAttribute('d', `${d}V${B}H${X(-XM)}Z`);
      });
      q('.c3-t').textContent = t.toFixed(2);
    };
    bind(slider, 20, move);
    move(0);
    const go = (last = false) => run(ctx, 3400, u => move(1000 * u), () => { if (last) slider.disabled = false; });
    stages(ctx, [
      { say: 'Keep only the pull. Every point moves towards 0, and <b>faster the further out it is</b>, so the back catches up with the front. The curve is squeezed into a spike, with no randomness left.',
        card: card(`∂p/∂t = ∂/∂x (2x p)`, 'nothing is lost: the area stays 1, so a narrower curve is taller', 'without dW a path is only dX = −2X dt, so x = x₀e<sup>−2t</sup>: every distance shrinks by the same factor'),
        wait: 4300, then: () => go() },
      { say: 'Keep only the random part. Where the curve bends down, at the top, it stands above its neighbours’ average and sinks. Where it bends up, at the sides, it rises. So <b>it spreads, without end</b>.',
        card: card(`∂p/∂t = ½ ∂²p/∂x²`, 'the mean stays where it is: up and down are equally likely', 'without the pull a path is only dX = dW. The variances add up, so after a time t the variance has grown by t'),
        wait: 4300, then: () => { q('[data-v="1"]').classList.remove('hide'); go(); } },
      { say: 'Now both. When the curve is narrow, spreading wins. When it is wide, much of it is far out, where the pull is strong, and squeezing wins. In between <b>they balance, and the curve settles</b>.',
        card: card(`∂p/∂t = ∂/∂x (2x p) + ½ ∂²p/∂x²`, 'one term alone gives a spike, the other alone flattens out; together they give a curve that lasts', 'which curve is it, exactly, at each time t? And where does it settle?'),
        wait: 4300, then: () => { q('[data-v="2"]').classList.remove('hide'); go(true); } },
    ]);
  },
};
