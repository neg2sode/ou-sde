// Small pieces of picture used across screens.
import type { Vec } from './math';

/** Green bars over k = 0..N (the crowd), with an optional resting outline per bar. */
export function crowdHTML(N: number, height: number, gap = 8): string {
  const bars = Array.from({ length: N + 1 }, (_, k) => `<div data-k="${k}"><div class="b" style="height:0"></div><div class="o" style="bottom:0;opacity:0"></div></div>`).join('');
  const axis = Array.from({ length: N + 1 }, (_, k) => `<div>${k}</div>`).join('');
  return `<div class="crowd" style="height:${height}px;gap:${gap}px">${bars}</div><div class="axis" style="gap:${gap}px">${axis}</div>`;
}

export function setCrowd(root: HTMLElement, p: Vec, o: { max?: number; height: number; outline?: Vec; outlineOn?: boolean }): void {
  const mx = o.max ?? Math.max(...p, ...(o.outline ?? []));
  const cols = root.querySelectorAll<HTMLElement>('.crowd > div');
  cols.forEach((c, k) => {
    (c.firstElementChild as HTMLElement).style.height = `${Math.round((o.height - 10) * (p[k] ?? 0) / mx)}px`;
    const ol = c.lastElementChild as HTMLElement;
    if (o.outline) {
      ol.style.bottom = `${Math.max(0, Math.round((o.height - 10) * o.outline[k] / mx) - 1)}px`;
      ol.style.opacity = o.outlineOn ? '1' : '0';
    }
  });
}

/** An amber price tag. */
export const tag = (text: string, attrs = '') => `<span class="tag" ${attrs}><span class="t">${text}</span><span class="p"></span></span>`;

/** Grey ball (a ball in an urn). */
export const ball = (size: number, colour = 'var(--secondary-text)') =>
  `<span style="display:inline-block;width:${size}px;height:${size}px;border-radius:${size / 2}px;background:${colour}"></span>`;

/** Map data to an SVG polyline points string. */
export function polyline(xs: number[], ys: number[], X: (x: number) => number, Y: (y: number) => number): string {
  return xs.map((x, i) => `${X(x).toFixed(1)},${Y(ys[i]).toFixed(1)}`).join(' ');
}

export const fmt = (x: number, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d);

/** Subscript digits for k labels. */
const SUB = '₀₁₂₃₄₅₆₇₈₉';
export const sub = (n: number | string) => String(n).replace(/\d/g, d => SUB[Number(d)]).replace(/-/g, '₋').replace(/\+/g, '₊');
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const sup = (n: number | string) => String(n).replace(/\d/g, d => SUP[Number(d)]);

/** Exponential waiting time with rate λ. */
export const expWait = (rate: number) => -Math.log(1 - Math.random()) / rate;

/** Ease for one-shot tweens. */
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
