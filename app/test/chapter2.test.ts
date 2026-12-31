// Chapter 2's claims, checked: the timescale, and one slot as a matrix.
import { describe, expect, it } from 'vitest';
import { N } from '../src/scene';
import { P, binomP, dists, flows, lawAt, pickAverage, poissonP, rateQ, share, slotEntry, slotLaw, slotP, taylorCoefs } from '../src/ui';

describe('the timescale', () => {
  it('uses the exact mean of Chapter 1', () => {
    dists(100).forEach((p, t) => expect(share(N, t)).toBeCloseTo(p.reduce((s, v, k) => s + v * k, 0) / N, 10));
  });
  it('has the mean within 0.1 of 25, and settled bars, at the end of the opening refresh', () => {
    const all = dists(151), p = all[150].map((v, k) => (v + all[151][k]) / 2);
    expect(N / 2 - N * share(N, 150)).toBeLessThan(0.1);
    p.forEach((v, k) => expect(Math.abs(v - binomP(N, 0.5, k))).toBeLessThan(0.002));
  });
  it('takes about N/2 steps to shrink the gap to 1/e', () => {
    for (const n of [50, 200, 1000]) expect(Math.abs(-1 / Math.log(1 - 2 / n) - n / 2)).toBeLessThan(0.6);
  });
  it('has nearly the same curve for every N once time is t = s/N', () => {
    for (let s = 0; s <= 2; s += 0.02) for (const n of [50, 200, 1000]) expect(Math.abs(share(n, s * n) - (1 - Math.exp(-2 * s)) / 2)).toBeLessThan(0.005);
  });
});

describe('one slot of length h', () => {
  const row = (k: number, h: number) => Array.from({ length: N + 1 }, (_, j) => slotP(k, j, h));
  it('moves up with (N − k)h, down with kh, stays with 1 − Nh', () => {
    for (const d of [1, 2, 4, 8, 16]) for (let k = 0; k <= N; k++) {
      const h = 1 / (N * d), r = row(k, h);
      expect(r.reduce((a, b) => a + b)).toBeCloseTo(1, 12);
      if (k < N) expect(r[k + 1]).toBeCloseTo((N - k) * h, 12);
      if (k > 0) expect(r[k - 1]).toBeCloseTo(k * h, 12);
      expect(r[k]).toBeCloseTo(1 - N * h, 12);
    }
  });
  it('is P itself at h = 1/N', () => {
    for (let k = 0; k <= N; k++) for (let j = 0; j <= N; j++) expect(slotP(k, j, 1 / N)).toBeCloseTo(P(k, j), 12);
  });
});

describe('picks as h → 0', () => {
  const sum = (f: (n: number) => number) => Array.from({ length: 400 }, (_, n) => f(n)).reduce((a, b) => a + b);
  it('is certain at h = 1/N, and always has mean Nt and variance Nt(1 − Nh)', () => {
    expect(binomP(10, 1, 10)).toBe(1);
    for (const d of [2, 4, 8, 32]) {
      const m = 10 * d, p = (n: number) => binomP(m, 1 / d, n), mean = sum(n => n * p(n));
      expect(mean).toBeCloseTo(10, 8);
      expect(sum(n => n * n * p(n)) - mean ** 2).toBeCloseTo(10 * (1 - 1 / d), 7);
    }
  });
  it('approaches Poisson(Nt), closer as h shrinks', () => {
    const far = (d: number) => sum(n => Math.abs(binomP(10 * d, 1 / d, n) - poissonP(10, n))) / 2;
    expect(far(8)).toBeLessThan(far(2)); expect(far(32)).toBeLessThan(0.01);
  });
  it('splits into the three factors on screen 4, with the limits shown', () => {
    const three = (d: number, n: number) => {
      const m = 10 * d; let a = 1, f = 1;
      for (let i = 0; i < n; i++) { a *= (m - i) / m; f *= i + 1; }
      return [a, 10 ** n / f, (1 - 1 / d) ** (m - n)];
    };
    for (const n of [0, 3, 10, 15]) {
      for (const d of [2, 8, 32]) { const [a, b, c] = three(d, n); expect(a * b * c).toBeCloseTo(binomP(10 * d, 1 / d, n), 10); }
      const [a, , c] = three(1e6, n);
      expect(a).toBeCloseTo(1, 4); expect(c).toBeCloseTo(Math.exp(-10), 6);
    }
  });
  it('has a wait that approaches e^(−Nt)', () => {
    for (const x of [0.02, 0.05, 0.1]) expect(Math.abs((1 - 1 / 1000) ** (x * N * 1000) - Math.exp(-N * x))).toBeLessThan(0.001);
  });
  it('fits the bars shown for every t on screen 4', () => {
    for (let s = 0.1; s <= 0.5; s += 0.01) for (let n = 0; n <= 45; n++) expect(poissonP(N * s, n)).toBeLessThan(0.2);
  });
});

describe('the equation dπ/dt = πQ', () => {
  const ks = Array.from({ length: N + 1 }, (_, k) => k);
  it('has Q with rates N − k, k and −N, and rows that add up to 0', () => {
    for (const k of ks) {
      expect(ks.reduce((a, j) => a + rateQ(k, j), 0)).toBeCloseTo(0, 10);
      expect(rateQ(k, k)).toBe(-N);
      if (k < N) expect(rateQ(k, k + 1)).toBeCloseTo(N - k, 10);
      if (k > 0) expect(rateQ(k, k - 1)).toBeCloseTo(k, 10);
      for (const d of [2, 4, 8]) for (const j of ks) expect((slotP(k, j, 1 / (N * d)) - (k === j ? 1 : 0)) * N * d).toBeCloseTo(rateQ(k, j), 8);
    }
  });
  it('is solved by the distribution drawn, bar by bar as in − out', () => {
    for (const s of [0.05, 0.18, 0.5, 1]) {
      const p = lawAt(s), a = lawAt(s - 1e-5), b = lawAt(s + 1e-5);
      for (const k of ks) {
        const f = flows(p, k), piQ = ks.reduce((t, i) => t + p[i] * rateQ(i, k), 0);
        expect(f.in - f.out).toBeCloseTo(piQ, 10);
        expect((b[k] - a[k]) / 2e-5).toBeCloseTo(piQ, 5);
      }
    }
  });
  it('is what the slots approach', () => {
    const end = (d: number) => Math.abs(slotEntry(1 / (N * d), 0.6, 10).at(-1)! - lawAt(0.6)[10]);
    expect(end(8)).toBeLessThan(end(2)); expect(end(8)).toBeLessThan(0.003);
  });
  it('fits the charts on screens 8 and 9', () => {
    for (let s = 0.05; s <= 1; s += 0.005) { const p = lawAt(s), f = flows(p, 10); expect(Math.max(...p)).toBeLessThan(0.28); expect(Math.max(f.in, f.out)).toBeLessThan(9); }
    for (const d of [2, 4, 8]) expect(Math.max(...slotEntry(1 / (N * d), 0.6, 10))).toBeLessThan(0.18);
  });
});

describe('the solution', () => {
  const ks = Array.from({ length: N + 1 }, (_, k) => k), start = ks.map(k => (k ? 0 : 1));
  const timesQ = (p: number[]) => ks.map(j => (j ? p[j - 1] * rateQ(j - 1, j) : 0) + p[j] * rateQ(j, j) + (j < N ? p[j + 1] * rateQ(j + 1, j) : 0));
  it('is π₀ e^(tQ), summed as the series on screen 10', () => {
    const t = 0.1; let term = start, sum = [...start];
    for (let n = 1; n < 80; n++) { term = timesQ(term).map(v => v * t / n); sum = sum.map((v, k) => v + term[k]); }
    lawAt(t).forEach((v, k) => expect(sum[k]).toBeCloseTo(v, 9));
  });
  it('has the Taylor polynomials drawn on screen 10, the last one on the curve', () => {
    const co = taylorCoefs(1, 20), at = (n: number, t: number) => co.slice(0, n + 1).reduce((a, c, i) => a + c * t ** i, 0);
    expect(co[0]).toBe(0); expect(co[1]).toBeCloseTo(N, 10);
    const far = (n: number, T: number) => Math.max(...Array.from({ length: 41 }, (_, i) => Math.abs(at(n, T * i / 40) - lawAt(T * i / 40)[1])));
    [1, 2, 3, 4, 6, 9].forEach((n, i, a) => { if (i) expect(far(n, 0.02)).toBeLessThan(far(a[i - 1], 0.02)); });
    expect(far(20, 0.08)).toBeLessThan(0.001);
  });
  it('is approached by the slots, which start as Chapter 1 at h = 1/N', () => {
    slotLaw(1 / N, 0.3).forEach((v, k) => expect(v).toBeCloseTo(dists(15)[15][k], 12));
    const far = (d: number) => slotLaw(1 / (N * d), 0.3).reduce((a, v, k) => a + Math.abs(v - lawAt(0.3)[k]), 0) / 2;
    expect(far(8)).toBeLessThan(far(2)); expect(far(8)).toBeLessThan(0.02);
  });
  it('is the Poisson average of π₀Pⁿ, and 24 picks are enough at t = 0.2', () => {
    const all = dists(24), e = lawAt(0.2);
    ks.forEach(k => expect(Math.abs(all.reduce((a, p, n) => a + poissonP(10, n) * p[k], 0) - e[k])).toBeLessThan(1e-4));
  });
  it('fits the charts on screens 10 and 11', () => {
    for (let t = 0.05; t <= 2; t += 0.01) expect(Math.max(...lawAt(t))).toBeLessThan(0.3);
    for (const d of [1, 2, 4, 8]) expect(Math.max(...slotLaw(1 / (N * d), 0.3))).toBeLessThan(d === 1 ? 0.4 : 0.3);
    expect(Math.max(...dists(10)[10])).toBeLessThan(0.6); expect(Math.max(...lawAt(0.2))).toBeLessThan(0.2); expect(poissonP(10, 10)).toBeLessThan(0.15);
  });
});

describe('the mean in continuous time', () => {
  it('has (Qf)_k = N − 2k for F(k) = k, and each rate times the change in F in general', () => {
    const f = (k: number) => k ** 3 - 2 * k;
    for (let k = 0; k <= N; k++) {
      let lin = 0, gen = 0;
      for (let j = 0; j <= N; j++) { lin += rateQ(k, j) * j; gen += rateQ(k, j) * f(j); }
      expect(lin).toBeCloseTo(N - 2 * k, 8);
      expect(gen).toBeCloseTo((N - k) * (f(k + 1) - f(k)) + k * (f(k - 1) - f(k)), 5);
    }
  });
  it('is N/2 (1 − e^(−2t))', () => {
    for (const t of [0.1, 0.5, 1, 2]) expect(lawAt(t).reduce((a, v, k) => a + k * v, 0)).toBeCloseTo(N / 2 * (1 - Math.exp(-2 * t)), 9);
  });
});

describe('the variance, the whole distribution and its limit', () => {
  const ks = Array.from({ length: N + 1 }, (_, k) => k), x2 = (k: number) => (k - N / 2) ** 2;
  it('has (Qg)_k = N − 4x² for G(k) = (k − N/2)²', () => {
    for (const k of ks) expect(ks.reduce((a, j) => a + rateQ(k, j) * x2(j), 0)).toBeCloseTo(N - 4 * x2(k), 7);
  });
  it('has the spread around the middle and the variance shown', () => {
    for (const t of [0.05, 0.3, 1, 2]) {
      const p = pickAverage(t), m = ks.reduce((a, k) => a + k * p[k], 0), mid = ks.reduce((a, k) => a + x2(k) * p[k], 0);
      expect(mid).toBeCloseTo(N / 4 + (N * N / 4 - N / 4) * Math.exp(-4 * t), 4);
      expect(mid - (m - N / 2) ** 2).toBeCloseTo(N / 4 * (1 - Math.exp(-4 * t)), 4);
    }
  });
  it('is exactly the binomial, for every t on the slider', () => {
    for (let t = 0.05; t <= 2; t += 0.05) pickAverage(t).forEach((v, k) => expect(Math.abs(v - lawAt(t)[k])).toBeLessThan(1e-6));
  });
  it('balances between neighbours at Binomial(N, ½), so πQ = 0', () => {
    const p = ks.map(k => binomP(N, 0.5, k));
    for (let k = 0; k < N; k++) expect(p[k] * (N - k)).toBeCloseTo(p[k + 1] * (k + 1), 12);
    for (const j of ks) expect(ks.reduce((a, k) => a + p[k] * rateQ(k, j), 0)).toBeCloseTo(0, 10);
    expect(Math.max(...p)).toBeLessThan(0.12);
  });
});
