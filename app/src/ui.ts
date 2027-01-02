// Shared pieces for the rewrite screens: the page template, a line of meaning, the exact maths.
import type { RCtx } from './walk';
import { N } from './scene';

export const tpl = (h1: string, body: string) =>
  `<div class="screen">${h1 ? `<h1 class="h1">${h1}</h1>` : ''}<div class="body r-body">${body}</div></div>`;

export const SWAP_OUT = 240, SWAP_IN = 380;   // the same times as .swap in rewrite.css
/** An element's height in the frame's own pixels (offsetHeight can include the frame's zoom). */
export const heightOf = (el: Element) => parseFloat(getComputedStyle(el).height) || 0;

/**
 * Change a line of text (or a card) in place, strictly in order: the old fades out completely, the content
 * changes while nothing shows, the new fades in and the height glides, so nothing around it jumps.
 * Asked again while the old is still fading out, it goes straight to the newest content.
 */
export function say(ctx: RCtx, el: HTMLElement, html: string) {
  if (el.dataset.html === html) return;
  el.dataset.html = html;
  if (el.dataset.swapping) return;
  if (ctx.reduced) { el.innerHTML = html; el.classList.remove('hide'); return; }
  ctx.hold(SWAP_OUT + SWAP_IN);
  const empty = !el.innerHTML.trim() || el.classList.contains('hide');
  el.classList.add('swap', 'hide');
  const put = () => {
    delete el.dataset.swapping;
    const h0 = heightOf(el);
    el.innerHTML = el.dataset.html!;
    const h1 = heightOf(el);
    if (!empty && Math.abs(h1 - h0) > 1) el.animate([{ height: `${h0}px` }, { height: `${h1}px` }], { duration: SWAP_IN, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
    void getComputedStyle(el).opacity;   // start the fade from here
    el.classList.remove('hide');
  };
  if (empty) return put();
  el.dataset.swapping = '1';
  ctx.after(SWAP_OUT, put);
}

// ---------- the exact maths ----------

/** One step of the distribution: the runs at k split, (N − k)/N up one and k/N down one. */
export function stepDist(p: number[]): number[] {
  const q = new Array<number>(N + 1).fill(0);
  for (let k = 0; k <= N; k++) {
    if (!p[k]) continue;
    if (k < N) q[k + 1] += p[k] * (N - k) / N;
    if (k > 0) q[k - 1] += p[k] * k / N;
  }
  return q;
}

/** π₀ = (1, 0, …, 0): every run starts with no balls on the left. */
export const start = () => { const p = new Array<number>(N + 1).fill(0); p[0] = 1; return p; };

/** π_s for s = 0 … tMax. */
export function dists(nMax: number): number[][] {
  const out = [start()];
  for (let n = 1; n <= nMax; n++) out.push(stepDist(out[n - 1]));
  return out;
}

/** Pˢ, row by row: row k is the distribution after s steps from the start k. */
export const powRows = (s: number): number[][] => Array.from({ length: N + 1 }, (_, k) => {
  let p = new Array<number>(N + 1).fill(0);
  p[k] = 1;
  for (let i = 0; i < s; i++) p = stepDist(p);
  return p;
});

/** One step back: from the average answer at each count with s steps to go to s + 1 steps to go, (P u)(k). */
export const stepBack = (u: number[]): number[] => u.map((_, k) => (k < N ? (N - k) / N * u[k + 1] : 0) + (k > 0 ? k / N * u[k - 1] : 0));

/** One run of the count from 0: K₀, K₁, …, K_steps. */
export function runPath(steps: number): number[] {
  let k = 0;
  const a = [0];
  for (let i = 0; i < steps; i++) { k += Math.random() < (N - k) / N ? 1 : -1; a.push(k); }
  return a;
}

/** The one-step chance P(k → j). */
export const P = (k: number, j: number) => (j === k + 1 ? (N - k) / N : j === k - 1 ? k / N : 0);

/** With n balls, all starting on the right: the average share on the left after s steps, 𝔼[K_s]/n. */
export const share = (n: number, t: number) => (1 - (1 - 2 / n) ** t) / 2;

/** Chapter 2: the chance k → j in one slot of length h (time in units of N steps): the matrix (1 − Nh) I + Nh P. */
export const slotP = (k: number, j: number, h: number) => (k === j ? 1 - N * h : 0) + N * h * P(k, j);

/** The matrix of rates, Q = N (P − I): entry k → j. */
export const rateQ = (k: number, j: number) => N * (P(k, j) - (k === j ? 1 : 0));
/** π_t in continuous time from K₀ = 0: each ball is on the left with chance ½(1 − e^(−2s)), independently. */
export const lawAt = (s: number) => Array.from({ length: N + 1 }, (_, k) => (s <= 0 ? (k ? 0 : 1) : binomP(N, (1 - Math.exp(-2 * s)) / 2, k)));
/** What comes into bar k and what leaves it, per unit of time. */
export const flows = (p: number[], k: number) => ({ in: (k > 0 ? p[k - 1] * (N - k + 1) : 0) + (k < N ? p[k + 1] * (k + 1) : 0), out: N * p[k] });
/** P(K = k) after 0, 1, 2, … slots of length h, up to time sMax. */
export function slotEntry(h: number, sMax: number, k: number): number[] {
  let p = start();
  const out = [p[k]];
  for (let i = 0; i < Math.round(sMax / h); i++) { const q = stepDist(p); p = p.map((v, j) => (1 - N * h) * v + N * h * q[j]); out.push(p[k]); }
  return out;
}

/** The whole distribution at time t after slots of length h: π₀ (I + hQ)^(t/h). */
export function slotLaw(h: number, t: number): number[] {
  let p = start();
  for (let i = 0; i < Math.round(t / h); i++) { const q = stepDist(p); p = p.map((v, j) => (1 - N * h) * v + N * h * q[j]); }
  return p;
}

let picksCache: number[][] | null = null;
/** π_t as the average of Chapter 1 over a Poisson number of picks: Σ P((#picks)_t = n) π₀Pⁿ, for t up to 2. */
export function pickAverage(t: number): number[] {
  picksCache ??= dists(170);
  const out = new Array<number>(N + 1).fill(0);
  picksCache.forEach((p, n) => { const w = poissonP(N * t, n); p.forEach((v, k) => { out[k] += w * v; }); });
  return out;
}

/** The Taylor coefficients of π_t(k) at t = 0: (π₀ Qⁿ)(k) / n! for n = 0 … nMax. */
export function taylorCoefs(k: number, nMax: number): number[] {
  let v = start();
  const out = [v[k]];
  for (let n = 1; n <= nMax; n++) { const q = stepDist(v); v = v.map((x, j) => N * (q[j] - x) / n); out.push(v[k]); }
  return out;
}

/** Chapter 3: Binomial(n, ½) as [k, height], the tallest bar at 1, out to where it is too small to see. n is even. */
export function restBars(n: number): [number, number][] {
  const up: [number, number][] = [];
  for (let k = n / 2, v = 1; k <= n && v > 1e-4; v *= (n - k) / (k + 1), k++) up.push([k, v]);
  return [...up.slice(1).reverse().map(([k, v]): [number, number] => [n - k, v]), ...up];
}
/** The count nearest to position x with n balls: n/2 + x√n, as a whole number. */
export const countAt = (n: number, x: number) => Math.round(n / 2 + x * Math.sqrt(n));
/** One run of n balls from position x0 up to time tMax, picks at random times: [t, x] after each pick. */
export function posPath(n: number, x0: number, tMax: number): [number, number][] {
  const r = Math.sqrt(n), x = (k: number) => (k - n / 2) / r;
  let k = countAt(n, x0), t = 0;
  const out: [number, number][] = [[0, x(k)]];
  for (;;) {
    t -= Math.log(1 - Math.random()) / n;
    if (t > tMax) return out;
    k += Math.random() < (n - k) / n ? 1 : -1;
    out.push([t, x(k)]);
  }
}

/** Binomial(m, q) for any m, as { lo, p }: the chances of lo, lo + 1, …, leaving out the ends too small to matter.
 *  Built outwards from the likeliest number: (1 − q)^m can be too small to store. */
export function binomial(m: number, q: number): { lo: number; p: number[] } {
  const top = Math.min(m, Math.floor((m + 1) * q)), out = [1], odds = q / (1 - q);
  let lo = top;
  for (let i = top, v = 1; i < m && v > 1e-10; i++) out.push(v *= (m - i) / (i + 1) * odds);
  for (let i = top, v = 1; i > 0 && v > 1e-10; i--) { out.unshift(v *= i / (m - i + 1) / odds); lo = i - 1; }
  const sum = out.reduce((a, v) => a + v, 0);
  return { lo, p: out.map(v => v / sum) };
}

/** The distribution at time t from the start k: of the k balls on the left some stay, of the others some come. */
export function lawFrom(k: number, t: number): number[] {
  const out = new Array<number>(N + 1).fill(0);
  if (t <= 0) { out[k] = 1; return out; }
  const e = Math.exp(-2 * t), a = binomial(k, (1 + e) / 2), b = binomial(N - k, (1 - e) / 2);
  a.p.forEach((p, i) => b.p.forEach((q, j) => { out[a.lo + i + b.lo + j] += p * q; }));
  return out;
}

/** The exact law of the change in the count over a time dt, long or short, from the count nearest to x0: [change, chance].
 *  Each ball has crossed with chance ½(1 − e^(−2dt)), on its own, whichever side it is on. */
export function changeLaw(n: number, x0: number, dt: number): [number, number][] {
  const k = countAt(n, x0), q = (1 - Math.exp(-2 * dt)) / 2;
  const crossed = (m: number) => binomial(m, q);
  const out = crossed(k), inn = crossed(n - k), L = out.p.length - 1, law = new Array<number>(L + inn.p.length).fill(0);
  inn.p.forEach((a, j) => out.p.forEach((b, i) => { law[j - i + L] += a * b; }));
  return law.map((v, i): [number, number] => [i - L + inn.lo - out.lo, v]);
}

const lnFact = (n: number) => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
/** P(n successes in m trials of chance p). */
export const binomP = (m: number, p: number, n: number) =>
  n > m ? 0 : p === 1 ? (n === m ? 1 : 0) : Math.exp(lnFact(m) - lnFact(n) - lnFact(m - n) + n * Math.log(p) + (m - n) * Math.log(1 - p));
/** P(n) for a Poisson distribution with this mean. */
export const poissonP = (mean: number, n: number) => Math.exp(-mean + n * Math.log(mean) - lnFact(n));

/** A probability, written so it reads as one: 1.0, .0, .181, or <.001 for tiny but not zero. */
export const fmtP = (x: number) => (x === 0 ? '.0' : x === 1 ? '1.0' : x < 0.0005 ? '<.001' : x.toFixed(3).replace(/^0/, ''));

/** k → j as a fraction of N, for the table. */
export const fracP = (k: number, j: number) => (j === k + 1 ? (k === 0 ? '1' : `${N - k}/${N}`) : j === k - 1 ? `${k}/${N}` : '0');

/** Mark the card a screen highlights (see MARKS in shelf.ts): once the screen is finished it gets a hand-drawn loop. */
export const mark = (id: string, html: string) => html.replace(/^(\s*)<div /, `$1<div data-mark="${id}" `);

/** Marks for Chapter 3: what belongs to the mean (the pull), and what belongs to the variance (the random part). */
export const mean = (html: string) => `<span class="m-mean">${html}</span>`;
export const vari = (html: string) => `<span class="m-vari">${html}</span>`;

export const sub = (s: string | number) => `<sub>${s}</sub>`;
/** A symbol with a subscript, inside SVG text. */
export const svgSub = (base: string, s: string) => `${base}<tspan baseline-shift="sub" font-size="0.72em">${s}</tspan>`;

/** Axes for k (0 … N, up) against steps s (0 … nMax, across). */
export function kChart(o: { W: number; H: number; PL: number; PR: number; PT: number; PB: number; nMax: number; yLabel: string }) {
  const X = (n: number) => o.PL + (o.W - o.PL - o.PR) * n / o.nMax;
  const Y = (k: number) => o.PT + (o.H - o.PT - o.PB) * (1 - k / N);
  const svg = `
    <line class="ax" x1="${o.PL}" x2="${o.PL}" y1="${o.PT}" y2="${o.H - o.PB}"/>
    <line class="ax" x1="${o.PL}" x2="${o.W - o.PR}" y1="${o.H - o.PB}" y2="${o.H - o.PB}"/>
    ${[0, 25, 50].map(v => `<text class="tk" x="${o.PL - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
    ${[0, o.nMax / 2, o.nMax].map(v => `<text class="tk" x="${X(v)}" y="${o.H - o.PB + 18}" text-anchor="middle">${v}</text>`).join('')}
    <text class="tk" x="${(X(0) + X(o.nMax)) / 2}" y="${o.H - 6}" text-anchor="middle">step s</text>
    <text class="tk ylab" x="${o.PL}" y="${o.PT - 12}" text-anchor="middle">${o.yLabel}</text>`;
  return { X, Y, svg };
}
