// Chapter 2, solving the equation: π_t = π₀ e^(tQ), the same answer as an average over Chapter 1's steps,
// and the mean, now from a differential equation.
import type { RCtx, RScreen } from './walk';
import { N } from './scene';
import { tpl, sub, svgSub, mark, dists, lawAt, slotLaw, taylorCoefs, poissonP } from './ui';
import { stages } from './screens4';
import { card, parts, side } from './screens6';

const pis = (s: string | number = 't') => `π${sub(s)}`;
const sup = (s: string | number) => `<sup>${s}</sup>`;
const E = '𝔼', Kt = `K${sub('t')}`, Picks = `(#picks)${sub('t')}`;
const F = '<span class="ffun">F</span>', FV = '<b class="fvec">f</b>';
const etQ = `e${sup('tQ')}`;
export const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2);

/** An arrow drawn whole, so its head stays wider than the shaft however thick it gets. */
export const arrowPath = (a: number, b: number, y: number, w: number) => {
  const d = Math.sign(b - a), hw = w / 2 + 6, neck = b - d * (10 + w / 2);
  return `M${a},${y - w / 2}H${neck}V${y - hw}L${b},${y}L${neck},${y + hw}V${y + w / 2}H${a}Z`;
};

/** Bars over k = 0 … kMax with a vertical axis whose top can change. */
export function barChart(o: { W: number; H: number; kMax: number; label: string; ticks: number[]; xLabel: string; cls: string }) {
  const PL = 46, PR = 14, PT = 30, PB = 40, B = o.H - PB, cw = (o.W - PL - PR) / (o.kMax + 1);
  const X = (k: number) => PL + (k + 0.5) * cw;
  const svg = `<svg width="${o.W}" height="${o.H}" viewBox="0 0 ${o.W} ${o.H}" class="chart bchart ${o.cls}">
    <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${B}"/><line class="ax" x1="${PL}" x2="${o.W - PR}" y1="${B}" y2="${B}"/>
    <text class="tk" x="${PL - 8}" y="${B + 4}" text-anchor="end">0</text><text class="tk ymax" x="${PL - 8}" y="${PT + 4}" text-anchor="end"></text>
    ${o.ticks.map(k => `<text class="tk" x="${X(k)}" y="${B + 17}" text-anchor="middle">${k}</text>`).join('')}
    <text class="tk" x="${(PL + o.W - PR) / 2}" y="${o.H - 5}" text-anchor="middle">${o.xLabel}</text>
    <text class="tk ylab" x="${PL - 30}" y="${PT - 14}">${o.label}</text>
    <text class="tk tbig c2-lab" x="${o.W - PR}" y="${PT + 2}" text-anchor="end"></text>
    ${['base', 'add'].map(c => Array.from({ length: o.kMax + 1 }, (_, k) => `<rect class="vbar ${c}" x="${(X(k) - cw * 0.37).toFixed(1)}" width="${(cw * 0.74).toFixed(1)}" y="${B}" height="0"/>`).join('')).join('')}
    <g class="c2-dots fade hide">${Array.from({ length: o.kMax + 1 }, (_, k) => `<circle class="dot" r="3" cx="${X(k).toFixed(1)}" cy="${B}"/>`).join('')}</g>
  </svg>`;
  /** `add` is stacked on top of `base`. */
  const draw = (root: HTMLElement, base: (k: number) => number, top: number, add: (k: number) => number = () => 0) => {
    const el = root.querySelector(`.${o.cls}`)!, u = (B - PT) / top;
    const set = (r: Element, from: number, v: number) => { r.setAttribute('y', (B - (from + v) * u).toFixed(1)); r.setAttribute('height', (v * u).toFixed(1)); };
    el.querySelectorAll('.base').forEach((r, k) => set(r, 0, base(k)));
    el.querySelectorAll('.add').forEach((r, k) => set(r, base(k), add(k)));
    el.querySelector('.ymax')!.textContent = String(top);
  };
  const dots = (root: HTMLElement, v: (k: number) => number, top: number) =>
    root.querySelectorAll(`.${o.cls} .dot`).forEach((c, k) => c.setAttribute('cy', (B - v(k) * (B - PT) / top).toFixed(1)));
  return { svg, draw, dots };
}

/** A deduction, one line under another, each with its reason beside it. */
export const chain = (first: string, rows: [string, string][]) => `<div class="c2-chain"><div class="ln">${first}</div><div></div>${rows.map(([eq, why]) => `<div class="ln">= ${eq}</div><div class="why">${why}</div>`).join('')}</div>`;

// ---------- 10 · the solution ----------
export const S10: RScreen = {
  title: 'The solution',
  run(ctx) {
    const T0 = 0.3, TOP = 0.3;
    // One entry against time, with its Taylor polynomials at t = 0.
    const W = 580, H = 380, PL = 46, PR = 14, PT = 30, PB = 40, TM = 0.08, VM = 0.5, K1 = 1, ORDERS = [1, 2, 3, 4, 6, 9, 20];
    const X = (t: number) => PL + (W - PL - PR) * t / TM, Y = (v: number) => H - PB - (H - PB - PT) * v / VM;
    const plot = (g: (t: number) => number) => 'M' + Array.from({ length: 161 }, (_, i) => `${X(TM * i / 160).toFixed(1)},${Y(Math.max(-3, Math.min(3, g(TM * i / 160)))).toFixed(1)}`).join('L');
    const co = taylorCoefs(K1, 20), poly = (n: number) => (t: number) => { let v = 0; for (let i = n; i >= 0; i--) v = v * t + co[i]; return v; };
    const c = barChart({ W, H, kMax: 40, label: `P(${svgSub('K', 't')} = k)`, ticks: [0, 10, 20, 30, 40], xLabel: 'balls on the left, k', cls: 'c2-sol' });
    // The time from 0 to t as slots, one factor each.
    const SX = [46, 164, 282, 448, 566], slot = (x: number) => `<rect class="c2-node" x="${x + 3}" y="6" width="112" height="34" rx="8"/><text class="c2-k" x="${x + 59}" y="28" text-anchor="middle">I + hQ</text>`;
    const strip = `<svg width="${W}" height="66" viewBox="0 0 ${W} 66" class="chart c2-strip fade hide">
      ${[SX[0], SX[1], SX[3]].map(slot).join('')}<text class="c2-k" x="${(SX[2] + SX[3]) / 2}" y="28" text-anchor="middle">…</text>
      ${['0', 'h', '2h', 't−h', 't'].map((s, i) => `<text class="c2-k" x="${SX[i]}" y="58" text-anchor="middle">${svgSub('π', s)}</text>`).join('')}</svg>`;
    ctx.el.innerHTML = tpl('Where is the distribution at time t?', `
      <div class="two derive">
        <div class="col c2-over">
          <div class="c2-tay fade">
            <div class="raised chart-card"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
              <defs><clipPath id="c2tc"><rect x="${PL}" y="${PT - 6}" width="${W - PL - PR}" height="${H - PT - PB + 6}"/></clipPath></defs>
              <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${H - PB}"/><line class="ax" x1="${PL}" x2="${W - PR}" y1="${H - PB}" y2="${H - PB}"/>
              ${[0, 0.25, 0.5].map(v => `<text class="tk" x="${PL - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
              ${[0, 0.02, 0.04, 0.06, 0.08].map(t => `<text class="tk" x="${X(t)}" y="${H - PB + 17}" text-anchor="middle">${t}</text>`).join('')}
              <text class="tk" x="${(PL + W - PR) / 2}" y="${H - 5}" text-anchor="middle">time t</text>
              <text class="tk ylab" x="${PL - 30}" y="${PT - 14}">P(${svgSub('K', 't')} = ${K1})</text>
              <text class="tk tbig c2-ord" x="${W - PR}" y="${PT + 2}" text-anchor="end"></text>
              <g clip-path="url(#c2tc)"><path class="c2-true" d="${plot(t => lawAt(t)[K1])}"/>
                ${ORDERS.map(n => `<path class="curve c2-poly fade hide" data-n="${n}" d="${plot(poly(n))}"/>`).join('')}</g>
              <circle class="dot" r="5" cx="${X(0)}" cy="${Y(0)}"/>
            </svg></div>
            <div class="small muted legend"><span><i class="sw line-sw c2-truesw"></i><span>one entry of ${pis()}: the chance of ${K1} ball on the left</span></span><span class="c2-polyleg fade hide"><i class="sw line-sw"></i><span>the series, cut short</span></span></div>
          </div>
          <div class="c2-solcol fade hide">
            <div class="raised chart-card">${c.svg}</div>
            <div class="c2-s"><span class="mono">t = <b class="c2-sv"></b></span><input class="gen-slider" type="range" min="50" max="2000" step="10" value="${T0 * 1000}" disabled aria-label="Time t"></div>
            ${strip}
          </div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    const T = (ms: number) => (ctx.reduced ? 0 : ms), slider = q<HTMLInputElement>('.gen-slider');
    // d = 1/(Nh); d = 0 is the limit.
    const draw = (t: number, d: number) => {
      const p = d ? slotLaw(1 / (N * d), t) : lawAt(t);
      c.draw(ctx.el, k => p[k], d === 1 ? 0.4 : TOP);   // at h = 1/N every other bar is empty, the rest twice as high
      q('.c2-sol .c2-lab').textContent = d ? `slots, h = 1/${N * d}` : '';
      q('.c2-sv').textContent = t.toFixed(2);
    };
    const move = (v: number) => { slider.value = String(v); draw(Number(slider.value) / 1000, 0); };
    slider.addEventListener('input', () => move(Number(slider.value)));
    slider.addEventListener('keydown', e => {
      const v = Number(slider.value), to = { ArrowRight: v + 20, ArrowUp: v + 20, ArrowLeft: v - 20, ArrowDown: v - 20, Home: 50, End: 2000 }[e.key];
      if (to === undefined) return;
      e.preventDefault(); e.stopPropagation();
      move(to);
    });
    draw(T0, 0);
    const der = (n: string) => `d${n}${pis()}/dt${n}`;
    stages(ctx, [
      { say: 'The equation gives the first derivative. Differentiate it again, and again: <b>each derivative brings out one more Q</b>.',
        card: `<div class="defn">${chain(`d${pis()}/dt = ${pis()} Q`, []).replace('</div><div></div></div>', '</div><div class="why">the equation</div></div>')}
          ${chain(`${der(sup(2))} = (d${pis()}/dt) Q = ${pis()} Q${sup(2)}`, []).replace('<div></div>', '<div class="why">Q is constant</div>')}
          ${chain(`<b>${der(sup('n'))} = ${pis()} Q${sup('n')}</b>`, []).replace('<div></div>', '<div class="why">and so on</div>')}
          <div class="small muted c2-under">at t = 0 they are all known: ${pis(0)}, ${pis(0)}Q, ${pis(0)}Q${sup(2)}, …</div></div>` },
      { say: 'Knowing every derivative at t = 0, we can write the <b>Taylor series</b>. Each term follows the true curve a little further.',
        card: `<div class="defn"><div class="eq big c2-series">${pis()} = ${pis(0)} + t ${pis(0)}Q + t${sup(2)}/2! ${pis(0)}Q${sup(2)} + …</div><div>value, slope, curvature, … all taken at t = 0</div><div class="small muted">n! grows faster than any power, so the series reaches the true curve for every t</div></div>`,
        wait: 700 + 750 * ORDERS.length,
        then: () => {
          q('.c2-polyleg').classList.remove('hide');
          ORDERS.forEach((n, i) => ctx.after(T(500 + 750 * i), () => {
            ctx.el.querySelectorAll<SVGElement>('.c2-poly').forEach(e => e.classList.toggle('hide', Number(e.dataset.n) !== n));
            q('.c2-ord').innerHTML = `up to t${n === 1 ? '' : `<tspan baseline-shift="super" font-size="0.8em">${n}</tspan>`}`;
            if (!ctx.reduced) ctx.sound.tick();
          }));
        } },
      { say: `Every term starts with ${pis(0)}, so take it out. What is left is the series of e${sup('x')} with tQ in place of x, and <b>we give it that name</b>:`,
        card: `<div class="defn"><div class="eq big c2-series">${pis()} = ${pis(0)} (I + tQ + (tQ)${sup(2)}/2! + …)</div><div class="eq big">${etQ} = I + tQ + (tQ)${sup(2)}/2! + …</div><div><b>the matrix exponential</b>, a 51 × 51 matrix</div><div class="small muted">row k, column j: the chance of going from k to j in time t</div></div>` },
      { say: 'So the equation is solved: the start and the matrix Q decide the distribution <b>at every time</b>. Drag t to see it.',
        card: card(`${pis()} = ${pis(0)} ${etQ}`, `the solution of d${pis()}/dt = ${pis()} Q`, `Chapter 1 had ${pis('s')} = ${pis(0)} P${sup('s')}: P${sup('s')} for s steps, ${etQ} for a time t`),
        wait: 4600,
        then: () => {
          q('.c2-tay').classList.add('hide'); ctx.after(T(500), () => q('.c2-solcol').classList.remove('hide'));
          const t0 = performance.now();
          ctx.frame(now => {
            const x = ctx.reduced ? 1 : Math.min(1, Math.max(0, (now - t0 - 1500) / 2800));
            if (x > 0) q('.c2-sol').classList.add('live');
            move(1000 * (T0 + 0.9 * ease(x)));
            if (x < 1) return true;
            slider.disabled = false;
            return false;
          });
        } },
      { say: `The slots give another way to see it. <b>Each slot multiplies by I + hQ</b>, and a time t holds t/h slots of length h:`,
        card: `<div class="defn"><div class="c2-chain"><div class="ln">${pis('t+h')} = ${pis()} (I + hQ)</div><div class="why">any one slot</div>
            <div class="ln">${pis('2h')} = ${pis(0)} (I + hQ)${sup(2)}</div><div class="why">the first two</div>
            <div class="ln"><b>${pis()} = ${pis(0)} (I + hQ)${sup('t/h')}</b></div><div class="why">all t/h of them</div></div>
          <div class="small muted c2-under">the bars: shorter and shorter slots, then ${pis(0)} ${etQ}</div></div>`,
        wait: 4300,
        then: () => {
          q('.c2-strip').classList.remove('hide');
          slider.disabled = true; slider.value = String(T0 * 1000); q('.c2-sol').classList.remove('live');
          [1, 2, 4, 8, 0].forEach((d, i) => ctx.after(T(400 + 850 * i), () => { draw(T0, d); if (!d) { slider.disabled = false; ctx.after(T(500), () => q('.c2-sol').classList.add('live')); } }));
        } },
      { say: 'Multiply it out, and as h → 0 <b>each term becomes a term of the Taylor series</b>:',
        card: `<div class="defn">${chain(`(I + hQ)${sup('t/h')}`, [
            [`I + tQ + t(t − h)/2! Q${sup(2)} + …`, 'expand']])}
          <div class="c2-chain"><div class="ln">→ I + tQ + t${sup(2)}/2! Q${sup(2)} + …</div><div class="why">as h → 0</div><div class="ln"><b>= ${etQ}</b></div><div></div></div>
          <div class="small muted c2-under">just as (1 + rh)${sup('t/h')} → e${sup('rt')} for a number r</div></div>` },
    ]);
  },
};

// ---------- 11 · the same answer from Chapter 1 ----------
export const S11: RScreen = {
  title: 'The same answer from Chapter 1',
  run(ctx) {
    const t = 0.2, NM = 24, KM = 24, n0 = 10, WT = 0.15, all = dists(NM), exact = lawAt(t), w = (n: number) => poissonP(N * t, n);
    const top = barChart({ W: 580, H: 176, kMax: NM, label: `P(${svgSub('(#picks)', 't')} = n)`, ticks: [0, 5, 10, 15, 20], xLabel: 'number of picks n', cls: 'c2-w' });
    const low = barChart({ W: 580, H: 270, kMax: KM, label: 'chance of k', ticks: [0, 5, 10, 15, 20], xLabel: 'balls on the left, k', cls: 'c2-mix' });
    ctx.el.innerHTML = tpl('The same answer from Chapter 1.', `
      <div class="two derive">
        <div class="col c2-stack">${top.svg}${low.svg}
          <div class="small muted legend fade hide c2-mixleg"><span><i class="sw"></i><span>the average over n</span></span><span class="c2-exleg fade hide"><i class="sw dot-sw"></i><span>${pis(0)} ${etQ}</span></span></div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    const light = (n: number | null) => ctx.el.querySelectorAll('.c2-w .base').forEach((r, i) => r.classList.toggle('dn', n !== null && i !== n));
    const lab = (s: string) => { q('.c2-mix .c2-lab').innerHTML = s; };
    top.draw(ctx.el, w, WT); q('.c2-w .c2-lab').textContent = `t = ${t}`;
    light(n0);
    low.draw(ctx.el, k => all[n0][k], 0.6); lab(`after exactly ${n0} picks`);
    low.dots(ctx.el, k => exact[k], 0.2);
    const pile = () => {
      q('.c2-mix').classList.add('live'); q('.c2-mixleg').classList.remove('hide');
      const acc = new Array<number>(N + 1).fill(0), t0 = performance.now(), MS = 170;
      let done = -1;
      ctx.frame(now => {
        const to = ctx.reduced ? NM : Math.min(NM, Math.floor((now - t0 - 700) / MS));
        while (done < to) { done++; all[done].forEach((v, k) => { acc[k] += w(done) * v; }); if (!ctx.reduced && done === to) ctx.sound.tick(); }
        const cur = (k: number) => (done < 0 ? 0 : w(done) * all[done][k]), end = done >= NM;
        low.draw(ctx.el, k => acc[k] - (end ? 0 : cur(k)), 0.2, k => (end ? 0 : cur(k)));
        ctx.el.querySelectorAll('.c2-mix .base').forEach(r => r.classList.toggle('dn', !end));
        light(end ? null : Math.max(0, done));
        lab(end ? 'every n added' : `adding n = ${Math.max(0, done)}`);
        return !end;
      });
    };
    stages(ctx, [
      { say: `<b>Fix the number of picks</b> at n. Then we are back in Chapter 1: n picks are n steps, and the distribution is ${pis(0)}P${sup('n')}.`,
        card: card(`${Picks} = n: ${pis(0)} P${sup('n')}`, 'the distribution when the number of picks is fixed', `after ${n0} picks the count is always even, hence the gaps`) },
      { say: 'But the number of picks is random. So take <b>the average over n</b>, each case weighted by its chance.',
        card: parts([`${pis()} = Σ${sub('n')}`, [`P(${Picks} = n)`, 'the chance of<br>n picks'], '·', [`${pis(0)} P${sup('n')}`, 'Chapter 1,<br>n steps']], 'even n fill the even counts, odd n the odd ones: the gaps of Chapter 1 are gone'),
        wait: 700 + 170 * (NM + 1) + 300,
        then: pile },
      { say: `The dots are ${pis(0)}${etQ}, from solving the equation. The bars are the average over picks. <b>Both ways agree</b>, and a few lines show why:`,
        card: `<div class="c2-agree">${mark('agree', `<div class="defn"><div class="eq big">${pis(0)} ${etQ} = Σ${sub('n')} P(${Picks} = n) · ${pis(0)} P${sup('n')}</div></div>`)}
          <div class="c2-end">solving the equation</div>
          ${chain(`${pis(0)} ${etQ}`, [
            [`${pis(0)} e${sup('Nt (P − I)')}`, 'Q = N (P − I)'],
            [`${pis(0)} e${sup('−Nt')} e${sup('NtP')}`, 'I commutes with P,<br>so the exponential splits'],
            [`${pis(0)} e${sup('−Nt')} Σ${sub('n')} (Nt)${sup('n')}/n! P${sup('n')}`, `the series of e${sup('NtP')}`]])}
          <div class="c2-last"><span class="op">= Σ${sub('n')}</span><span class="part"><span class="sym">e${sup('−Nt')} (Nt)${sup('n')}/n!</span><span class="mean">P(${Picks} = n), Poisson</span></span><span class="op">·</span><span class="part"><span class="sym">${pis(0)} P${sup('n')}</span><span class="mean">Chapter 1, n steps</span></span></div>
          <div class="c2-end">averaging over the number of picks</div></div>`,
        then: () => { q('.c2-mix .c2-dots').classList.remove('hide'); q('.c2-exleg').classList.remove('hide'); } },
    ]);
  },
};

// ---------- 12 · the mean ----------
export const S12: RScreen = {
  title: 'The mean, again',
  run(ctx: RCtx) {
    const W = 580, H = 380, PL = 50, PR = 16, PT = 34, PB = 42, TM = 2;
    const X = (t: number) => PL + (W - PL - PR) * t / TM, Y = (m: number) => H - PB - (H - PB - PT) * m / N;
    const mean = (t: number) => N / 2 * (1 - Math.exp(-2 * t));
    // Little strokes with slope N − 2m: they depend on the height only.
    const strokes = [5, 15, 25, 35, 45].flatMap(m => Array.from({ length: 9 }, (_, i) => {
      const t = 0.12 + i * 0.22, dx = X(1) - X(0), dy = Y(N - 2 * m) - Y(0), u = 13 / Math.hypot(dx, dy);
      return `<line x1="${(X(t) - u * dx).toFixed(1)}" x2="${(X(t) + u * dx).toFixed(1)}" y1="${(Y(m) - u * dy).toFixed(1)}" y2="${(Y(m) + u * dy).toFixed(1)}" marker-end="url(#c2fh)"/>`;
    })).join('');
    ctx.el.innerHTML = tpl('How fast does the mean move?', `
      <div class="two derive">
        <div class="col c2-over">
          <svg width="${W}" height="250" viewBox="0 0 ${W} 250" class="chart c2-jump fade">
            <defs><marker id="c2jh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" class="c2-ahead"/></marker></defs>
            ${[['k−1', 90], ['k', 290], ['k+1', 490]].map(([s, x]) => `<circle class="c2-node" cx="${x}" cy="130" r="32"/><text class="c2-k" x="${x}" y="135" text-anchor="middle">${s}</text>`).join('')}
            <path class="c2-arrow" d="M313,104C360,54 422,54 464,100" marker-end="url(#c2jh)"/><path class="c2-arrow" d="M267,104C220,54 158,54 116,100" marker-end="url(#c2jh)"/>
            <text class="c2-ch c2-tot" x="390" y="50" text-anchor="middle">N − k</text><text class="c2-ch c2-tot" x="190" y="50" text-anchor="middle">k</text>
            <text class="tk c2-body" x="${W / 2}" y="18" text-anchor="middle">rates of leaving k</text>
            <g class="c2-vals fade hide">${[['F(k−1)', 90], ['F(k)', 290], ['F(k+1)', 490]].map(([s, x]) => `<text class="c2-chg" x="${x}" y="190" text-anchor="middle">${s}</text>`).join('')}</g>
            <g class="c2-gen fade hide"><text class="c2-chg" x="390" y="196" text-anchor="middle">F(k+1) − F(k)</text><text class="c2-chg" x="190" y="196" text-anchor="middle">F(k−1) − F(k)</text></g>
            <g class="c2-one1 fade hide"><text class="c2-chg" x="390" y="196" text-anchor="middle">+1</text><text class="c2-chg" x="190" y="196" text-anchor="middle">−1</text></g>
            <text class="tk c2-body c2-cl fade hide" x="${W / 2}" y="228" text-anchor="middle">the value of F at each count</text>
          </svg>
          <div class="raised chart-card fade hide c2-field"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
            <defs><marker id="c2fh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0L10,5L0,10z" class="c2-fhead"/></marker></defs>
            <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${H - PB}"/><line class="ax" x1="${PL}" x2="${W - PR}" y1="${H - PB}" y2="${H - PB}"/>
            ${[0, 25, 50].map(m => `<text class="tk" x="${PL - 8}" y="${Y(m) + 4}" text-anchor="end">${m}</text>`).join('')}
            ${[0, 1, 2].map(t => `<text class="tk" x="${X(t)}" y="${H - PB + 18}" text-anchor="middle">${t}</text>`).join('')}
            <text class="tk" x="${(PL + W - PR) / 2}" y="${H - 4}" text-anchor="middle">time t</text>
            <text class="tk ylab" x="${PL - 30}" y="${PT - 16}">𝔼[${svgSub('K', 't')}]</text>
            <g class="c2-strokes">${strokes}</g>
            <path class="curve c2-meanc" pathLength="1" d="M${Array.from({ length: 121 }, (_, i) => `${X(TM * i / 120).toFixed(1)},${Y(mean(TM * i / 120)).toFixed(1)}`).join('L')}"/>
          </svg></div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    const Qe = (j: string) => `Q${sub(`k,${j}`)}`;
    // The same three lines as on “One bar”, here for Q f.
    const qf = (t: [string, string, string], note: string) => `<div class="c2-key sm three"><div class="lhs">(Q${FV})${sub('k')} =</div>
      <div class="io"></div><div class="kterm">${t[0]}</div><div class="why">down, to k − 1</div>
      <div class="io">+</div><div class="kterm">${t[1]}</div><div class="why">up, to k + 1</div>
      <div class="io">+</div><div class="kterm">${t[2]}</div><div class="why">leaves k, either way</div></div>
      <div class="small muted c2-under">${note}</div>`;
    const show = (...s: string[]) => s.forEach(x => q(x).classList.remove('hide'));
    stages(ctx, [
      { say: `As in Chapter 1, the average of ${F} is a row times a column. Only the row ${pis()} changes with time:`,
        card: `<div class="defn">${chain(`d/dt ${E}[${F}(${Kt})]`, [
            [`d/dt (${pis()} ${FV})`, `${E}[${F}(${Kt})] = ${pis()} ${FV}`],
            [`(d/dt ${pis()}) ${FV}`, `${FV} does not depend on t`],
            [`<b>${pis()} Q ${FV}</b>`, `d${pis()}/dt = ${pis()} Q`]])}
          <div class="small muted c2-under">as Chapter 1 did with P${FV}, work out Q${FV} first</div></div>` },
      { say: `Read Q${FV} at one entry, k. For ${pis()}Q it was column k, what comes to k. Now it is <b>row k</b>: where the count can go from k.`,
        card: qf([`${Qe('k−1')} · ${F}(k−1)`, `${Qe('k+1')} · ${F}(k+1)`, `${Qe('k')} · ${F}(k)`], `each term: the rate × the value of ${F} there`),
        then: () => show('.c2-vals', '.c2-cl') },
      { say: `Put in the rates: k down, N − k up, −N for leaving. Since <span class="nb">N = k + (N − k)</span>, <b>each move takes one −${F}(k)</b>:`,
        card: `<div class="c2-key sm"><div class="lhs">(Q${FV})${sub('k')} =</div>
          <div class="io"></div><div class="kterm">k · ${F}(k−1)</div><div class="why">down</div>
          <div class="io">+</div><div class="kterm">(N−k) · ${F}(k+1)</div><div class="why">up</div>
          <div class="io">−</div><div class="kterm">N · ${F}(k)</div><div class="why">leaves k, either way</div>
          <div class="lhs c2-again">=</div>
          <div class="io"></div><div class="kterm"><b>k · [${F}(k−1) − ${F}(k)]</b></div><div class="why">down</div>
          <div class="io">+</div><div class="kterm"><b>(N−k) · [${F}(k+1) − ${F}(k)]</b></div><div class="why">up</div></div>
          <div class="small muted c2-under">each rate times how much that move changes ${F}: how fast the average of ${F} changes when the count is k</div>`,
        then: () => { q('.c2-vals').classList.add('hide'); q('.c2-cl').classList.add('hide'); ctx.after(ctx.reduced ? 0 : 500, () => { q('.c2-cl').textContent = 'what each move adds to F'; show('.c2-gen', '.c2-cl'); }); } },
      { say: `For the mean, take ${F}(k) = k. A move up adds 1 and a move down takes 1 away.`,
        card: parts([['k · (−1)', 'balls on the left,<br>each going out'], '+', ['(N−k) · (+1)', 'balls on the right,<br>each coming in'], '=', ['N−2k', `(Q${FV})${sub('k')}`]], 'positive when fewer than half are on the left, negative when more are'),
        then: () => { q('.c2-gen').classList.add('hide'); ctx.after(ctx.reduced ? 0 : 500, () => show('.c2-one1')); } },
      { say: `Average over k with ${pis()}. The mean gets an equation of its own: <b>it is always pulled towards N/2</b>, faster the further away it is.`,
        card: card(`d/dt ${E}[${Kt}] = N − 2 ${E}[${Kt}]`, 'the slope depends only on where the mean is now', 'each arrow has this slope. At N/2 = 25 it is 0'),
        then: () => { q('.c2-jump').classList.add('hide'); ctx.after(ctx.reduced ? 0 : 600, () => show('.c2-field')); } },
      { say: `So the gap to N/2 shrinks at rate 2. From ${E}[K${sub(0)}] = 0, the mean follows the arrows:`,
        card: card(`${E}[${Kt}] = N/2 · (1 − e${sup('−2t')})`, 'the mean tends to N/2 = 25', `Chapter 1 had (1 − 2/N)${sup('s')} in place of e${sup('−2t')}. With s = Nt steps, (1 − 2/N)${sup('Nt')} → e${sup('−2t')} for large N`),
        then: () => q('.c2-meanc').classList.add('go') },
    ]);
  },
};
