// Chapter 0, screens 2 and 3: the mixing can be run backwards, and more balls give the two equations' limit.
import { describe, it, expect } from 'vitest';
import { mixDists, cameFromBelow, twoClumps, MIX_STEPS, meltBars, meltDensity, urnFrom, CLUMP } from '../src/screens0';

const N = 50;
const tv = (a: number[], b: number[]) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / 2;
const binom = () => { const p = [2 ** -N]; for (let k = 1; k <= N; k++) p.push(p[k - 1] * (N - k + 1) / k); return p; };
const rewind = (end: number[]) => {
  const pis = mixDists();
  let p = end;
  for (let t = MIX_STEPS; t > 0; t--) {
    const q = new Array<number>(N + 1).fill(0);
    p.forEach((v, j) => { if (!v) return; const b = cameFromBelow(pis[t - 1], j); if (j > 0) q[j - 1] += v * b; if (j < N) q[j + 1] += v * (1 - b); });
    p = q;
  }
  return p;
};

describe('fifty balls, mixed and rewound', () => {
  it('mix into one binomial bell', () => {
    expect(twoClumps().reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(tv(mixDists()[MIX_STEPS], binom())).toBeLessThan(0.002);
  });
  it('come back to the two clumps, also when started from the bell itself', () => {
    expect(tv(rewind(mixDists()[MIX_STEPS]), twoClumps())).toBeLessThan(1e-9);
    expect(tv(rewind(binom()), twoClumps())).toBeLessThan(0.002);
  });
});

describe('more and more balls', () => {
  it('the bars approach the Fokker–Planck density', () => {
    const err = (n: number) => Math.max(...meltBars(n, Math.round(0.3 * n)).map(([x, d]) => Math.abs(d - meltDensity(x, 0.3))));
    const e = [50, 200, 1000, 5000].map(err);
    for (let i = 1; i < e.length; i++) expect(e[i]).toBeLessThan(e[i - 1]);
    expect(e[3]).toBeLessThan(0.005);
  });
  it('the density solves ∂p/∂s = ∂/∂x(2xp) + ½ ∂²p/∂x²', () => {
    const h = 1e-3, p = meltDensity;
    for (const s of [0.2, 0.5, 1]) for (const x of [-1.2, 0.1, 0.8]) {
      const lhs = (p(x, s + h) - p(x, s - h)) / (2 * h);
      const drift = (2 * (x + h) * p(x + h, s) - 2 * (x - h) * p(x - h, s)) / (2 * h);
      const spread = (p(x + h, s) - 2 * p(x, s) + p(x - h, s)) / (2 * h * h);
      expect(lhs).toBeCloseTo(drift + spread, 3);
    }
  });
  it('one urn steps up with chance (n − k)/n', () => {
    const g = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
    let up = 0; const T = 20000, n = 50, k = Math.round(n / 2 + CLUMP * Math.sqrt(n));
    for (let i = 0; i < T; i++) { const p = urnFrom(Array.from({ length: 100 }, g), n); if (p[1] > p[0]) up++; }
    expect(Math.abs(up / T - (n - k) / n)).toBeLessThan(0.015);
  });
});
