// Shared pieces for the rewrite screens: the page template, a line of meaning, the exact maths.
import type { RCtx } from './walk';
import { N } from './scene';

export const tpl = (h1: string, body: string) =>
  `<div class="screen">${h1 ? `<h1 class="h1">${h1}</h1>` : ''}<div class="body r-body">${body}</div></div>`;

/** Swap a line of meaning in place: fade out, change, fade in. */
export function say(ctx: RCtx, el: HTMLElement, html: string) {
  if (el.dataset.html === html) return;
  el.dataset.html = html;
  el.classList.add('hide');
  ctx.after(ctx.reduced ? 0 : 260, () => { el.innerHTML = html; el.classList.remove('hide'); });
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

/** π_t for t = 0 … tMax. */
export function dists(nMax: number): number[][] {
  const out = [start()];
  for (let n = 1; n <= nMax; n++) out.push(stepDist(out[n - 1]));
  return out;
}

/** One run of the count from 0: K₀, K₁, …, K_steps. */
export function runPath(steps: number): number[] {
  let k = 0;
  const a = [0];
  for (let i = 0; i < steps; i++) { k += Math.random() < (N - k) / N ? 1 : -1; a.push(k); }
  return a;
}

/** The one-step chance P(k → j). */
export const P = (k: number, j: number) => (j === k + 1 ? (N - k) / N : j === k - 1 ? k / N : 0);

/** A probability, written so it reads as one: 1.0, .0, .181, or <.001 for tiny but not zero. */
export const fmtP = (x: number) => (x === 0 ? '.0' : x === 1 ? '1.0' : x < 0.0005 ? '<.001' : x.toFixed(3).replace(/^0/, ''));

/** k → j as a fraction of N, for the table. */
export const fracP = (k: number, j: number) => (j === k + 1 ? (k === 0 ? '1' : `${N - k}/${N}`) : j === k - 1 ? `${k}/${N}` : '0');

/** Mark the card a screen highlights (see MARKS in shelf.ts): once the screen is finished it gets a hand-drawn loop. */
export const mark = (id: string, html: string) => html.replace(/^(\s*)<div /, `$1<div data-mark="${id}" `);

export const sub = (s: string | number) => `<sub>${s}</sub>`;
/** A symbol with a subscript, inside SVG text. */
export const svgSub = (base: string, s: string) => `${base}<tspan baseline-shift="sub" font-size="0.72em">${s}</tspan>`;

/** Axes for k (0 … N, up) against steps t (0 … nMax, across). */
export function kChart(o: { W: number; H: number; PL: number; PR: number; PT: number; PB: number; nMax: number; yLabel: string }) {
  const X = (n: number) => o.PL + (o.W - o.PL - o.PR) * n / o.nMax;
  const Y = (k: number) => o.PT + (o.H - o.PT - o.PB) * (1 - k / N);
  const svg = `
    <line class="ax" x1="${o.PL}" x2="${o.PL}" y1="${o.PT}" y2="${o.H - o.PB}"/>
    <line class="ax" x1="${o.PL}" x2="${o.W - o.PR}" y1="${o.H - o.PB}" y2="${o.H - o.PB}"/>
    ${[0, 25, 50].map(v => `<text class="tk" x="${o.PL - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
    ${[0, o.nMax / 2, o.nMax].map(v => `<text class="tk" x="${X(v)}" y="${o.H - o.PB + 18}" text-anchor="middle">${v}</text>`).join('')}
    <text class="tk" x="${(X(0) + X(o.nMax)) / 2}" y="${o.H - 6}" text-anchor="middle">step t</text>
    <text class="tk ylab" x="${o.PL}" y="${o.PT - 12}" text-anchor="middle">${o.yLabel}</text>`;
  return { X, Y, svg };
}
