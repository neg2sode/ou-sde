// What the screens of Chapter 4 claim, against exact computation.
import { LAnswer, answerX, meetX, pullOnly, randomOnly, rowTimes } from '../src/screens15';
import { describe, expect, it } from 'vitest';
import { N } from '../src/scene';
import { P, dists, lawAt, lawFrom, powRows, rateQ, stepBack } from '../src/ui';
import { normal, ouMean, ouVar } from '../src/screens0';
import { STEPS, coins, sameRun } from '../src/screens14';

const ids = Array.from({ length: N + 1 }, (_, i) => i);

describe('screen 1: the start', () => {
  it('is a run from 0 with the same random part, plus x0 e^(-2t)', () => {
    const kicks = ids.map(i => Math.sin(i * 7)), dt = 0.01, go = (x: number) => kicks.map(z => (x = x * Math.exp(-2 * dt) + Math.sqrt(ouVar(dt)) * z));
    const a = go(0), b = go(1.3);
    ids.forEach(i => expect(b[i] - a[i]).toBeCloseTo(ouMean(1.3, (i + 1) * dt), 12));
  });
  it('steps that way exactly: the variance after many short steps is the variance of one long one', () => {
    let v = 0;
    expect(Math.exp(-2 * 0.5)).toBeCloseTo(0.37, 2);
    for (let i = 0; i < 250; i++) v = v * Math.exp(-4 * 0.002) + ouVar(0.002);
    expect(v).toBeCloseTo(ouVar(0.5), 12);
  });
});

describe('screen 2: row k of P^s is the distribution from k', () => {
  const mul = (A: number[][], B: number[][]) => ids.map(i => ids.map(j => ids.reduce((a, m) => a + A[i][m] * B[m][j], 0)));
  it('equals the matrix power, multiplied out', () => {
    const one = ids.map(k => ids.map(j => P(k, j)));
    let M = one;
    for (let i = 1; i < 10; i++) M = mul(M, one);
    const R = powRows(10);
    ids.forEach(k => ids.forEach(j => expect(R[k][j]).toBeCloseTo(M[k][j], 12)));
  });
  it('has Chapter 1 as its top row, and every row adds up to 1', () => {
    const R = powRows(10), c1 = dists(10)[10];
    ids.forEach(j => expect(R[0][j]).toBeCloseTo(c1[j], 12));
    R.forEach(r => expect(r.reduce((a, v) => a + v, 0)).toBeCloseTo(1, 12));
  });
  it('fits the charts: no bar drawn is cut off', () => {
    expect(Math.max(...powRows(STEPS).flat())).toBeLessThanOrEqual(0.3);
  });
});

describe('screens 2 and 3: how the start shapes the end', () => {
  const R = powRows(STEPS), mean = (p: number[], f = (j: number) => j) => p.reduce((a, v, j) => a + v * f(j), 0);
  it('leaves (1 - 2/N)^s of the start in the mean: 35 balls more become 12.6 more', () => {
    ids.forEach(k => expect(mean(R[k])).toBeCloseTo(N / 2 + (k - N / 2) * (1 - 2 / N) ** STEPS, 10));
    expect(mean(R[35]) - mean(R[0])).toBeCloseTo(12.6, 1);
  });
  it('moves one run by valid steps, whatever the start', () => {
    const picks = Array.from({ length: STEPS }, (_, i) => (i * 17) % N);
    ids.forEach(k => { const r = sameRun(picks, k); expect(r[0]).toBe(k); r.slice(1).forEach((v, i) => { expect(Math.abs(v - r[i])).toBe(1); expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(N); }); });
  });
  it('gives a win that rises with the start (but for odd/even dips far too small to draw), and the same whether the start is put in first or last', () => {
    const u = R.map(r => mean(r, coins));
    u.slice(1).forEach((v, k) => expect(v).toBeGreaterThan(u[k] - 0.001));
    let back = ids.map(coins);
    for (let i = 0; i < STEPS; i++) back = ids.map(k => ids.reduce((a, j) => a + P(k, j) * back[j], 0));
    ids.forEach(k => expect(u[k]).toBeCloseTo(back[k], 10));
  });
});

describe('screen 4: one step back', () => {
  it('gives 4.8 coins at 30 with one step to go', () => {
    expect(20 / 50 * 6 + 30 / 50 * 4).toBeCloseTo(4.8, 12);
    expect(stepBack(ids.map(coins))[30]).toBeCloseTo(4.8, 12);
  });
  it('is P u, and s of them are P^s f', () => {
    let u = ids.map(coins);
    for (let s = 1; s <= STEPS; s++) {
      const Pu = ids.map(k => ids.reduce((a, j) => a + P(k, j) * u[j], 0));
      u = stepBack(u);
      ids.forEach(k => expect(u[k]).toBeCloseTo(Pu[k], 12));
    }
    powRows(STEPS).forEach((r, k) => expect(u[k]).toBeCloseTo(r.reduce((a, v, j) => a + v * coins(j), 0), 10));
  });
});

describe('screen 5: multiply from either end', () => {
  it('gives 3.83 coins wherever the two meet', () => {
    const pi = [ids.map(j => (j === 35 ? 1 : 0))], f = [ids.map(coins)];
    for (let s = 0; s < STEPS; s++) { pi.push(ids.map(j => ids.reduce((a, k) => a + pi[s][k] * P(k, j), 0))); f.push(stepBack(f[s])); }
    for (let s = 0; s <= STEPS; s++) expect(pi[s].reduce((a, p, k) => a + p * f[STEPS - s][k], 0)).toBeCloseTo(3.83, 2);
  });
});

describe('screen 6: in continuous time', () => {
  const F = (t: number) => ids.map(k => lawFrom(k, t).reduce((a, p, j) => a + p * coins(j), 0));
  const Q = (v: number[]) => ids.map(k => (k < N ? (N - k) * (v[k + 1] - v[k]) : 0) + (k > 0 ? k * (v[k - 1] - v[k]) : 0));
  it('gives the distribution of Chapter 2 from its start', () => {
    [0, 0.1, 0.5].forEach(t => { const a = lawFrom(0, t), b = lawAt(t); ids.forEach(k => expect(a[k]).toBeCloseTo(b[k], 8)); });
  });
  it('solves df/dtau = Q f', () => {
    const h = 1e-4;
    [0.1, 0.3, 0.5].forEach(t => { const a = F(t - h), b = F(t + h), q = Q(F(t)); ids.forEach(k => expect((b[k] - a[k]) / (2 * h)).toBeCloseTo(q[k], 3)); });
  });
  it('gives the same coins wherever they meet', () => {
    const all = [0, 0.1, 0.26, 0.3, 0.5].map(t => { const f = F(0.5 - t); return lawFrom(35, t).reduce((a, p, k) => a + p * f[k], 0); });
    all.forEach(v => expect(v).toBeCloseTo(all[0], 6));
  });
});

describe('screen 7: the same Q by column and by row', () => {
  const Q = ids.map(k => ids.map(j => rateQ(k, j))), v = ids.map(k => Math.sin(k) + 2);
  it('reads in - out by column, and rate x (neighbour - mine) by row', () => {
    for (let k = 1; k < N; k++) {
      expect(ids.reduce((a, i) => a + v[i] * Q[i][k], 0)).toBeCloseTo((N - k + 1) * v[k - 1] + (k + 1) * v[k + 1] - N * v[k], 8);
      expect(ids.reduce((a, j) => a + Q[k][j] * v[j], 0)).toBeCloseTo((N - k) * (v[k + 1] - v[k]) + k * (v[k - 1] - v[k]), 8);
    }
  });
});

describe('screen 8: Q becomes L', () => {
  it('has the average win of max(x, 0) as its answer', () => {
    const tau = 0.1, h = 1e-3, xs = Array.from({ length: 8001 }, (_, i) => i * h);
    [-1, 0, 0.6, 1.5].forEach(x => expect(xs.reduce((a, y) => a + y * normal(y, ouMean(x, tau), ouVar(tau)) * h, 0)).toBeCloseTo(answerX(x, tau), 5));
  });
  it('solves df/dtau = L f', () => {
    [-1, 0, 0.6, 1.5].forEach(x => expect((answerX(x, 0.1001) - answerX(x, 0.0999)) / 0.0002).toBeCloseTo(LAnswer(x, 0.1), 4));
  });
  it('is the same sum in x, regrouped', () => {
    const g = (x: number) => answerX(x, 0.1);
    [[10, 7], [50, 32]].forEach(([n, k]) => {
      const r = Math.sqrt(n), x = (k - n / 2) / r, [l, m, q] = [g(x - 1 / r), g(x), g(x + 1 / r)];
      expect(rowTimes(n, k, g)).toBeCloseTo(-x * r * (q - l) + n / 2 * (q - 2 * m + l), 9);
    });
  });
  it('comes closer to L as N grows', () => {
    const off = [10, 100, 1000].map(n => Math.max(...Array.from({ length: n + 1 }, (_, k) => k).filter(k => Math.abs(k - n / 2) <= 1.5 * Math.sqrt(n)).map(k => Math.abs(rowTimes(n, k, x => answerX(x, 0.1)) - LAnswer((k - n / 2) / Math.sqrt(n), 0.1)))));
    expect(off[1]).toBeLessThan(off[0] / 5); expect(off[2]).toBeLessThan(off[1] / 5); expect(off[2]).toBeLessThan(0.002);
  });
});

describe('screen 9: Q transposed becomes L*', () => {
  const p = (x: number) => normal(x, 0.5, 0.2), h = 1e-4;
  const Lp = (x: number) => (2 * (x + h) * p(x + h) - 2 * (x - h) * p(x - h)) / (2 * h) + 0.5 * (p(x + h) - 2 * p(x) + p(x - h)) / h ** 2;
  // Row k of Q transposed: the rates into k.
  const into = (n: number, k: number) => { const r = Math.sqrt(n), at = (j: number) => p((j - n / 2) / r); return (n - k + 1) * at(k - 1) - n * at(k) + (k + 1) * at(k + 1); };
  it('is the same sum in x, regrouped', () => {
    const n = 50, r = Math.sqrt(n), x = 7 / r, [l, q] = [x - 1 / r, x + 1 / r];
    expect(into(n, 32)).toBeCloseTo(r * (q * p(q) - l * p(l)) + n / 2 * (p(q) - 2 * p(x) + p(l)), 9);
  });
  it('approaches the right side of Fokker-Planck', () => {
    const off = [100, 10000].map(n => Math.abs(into(n, n / 2 + 0.7 * Math.sqrt(n)) - Lp(0.7)));
    expect(off[1]).toBeLessThan(off[0] / 20); expect(off[1]).toBeLessThan(0.002);
  });
});

describe('screen 10: what each term does to the answers', () => {
  const h = 1e-3, dt = (g: typeof answerX, x: number, t: number) => (g(x, t + 1e-4) - g(x, t - 1e-4)) / 2e-4;
  const d1 = (g: typeof answerX, x: number, t: number) => (g(x + h, t) - g(x - h, t)) / (2 * h), d2 = (g: typeof answerX, x: number, t: number) => (g(x + h, t) - 2 * g(x, t) + g(x - h, t)) / h ** 2;
  it('solves each half of the equation', () => {
    [-0.8, 0.4, 1.5].forEach(x => {
      expect(dt(pullOnly, x, 0.5)).toBeCloseTo(-2 * x * d1(pullOnly, x, 0.5), 4);
      expect(dt(randomOnly, x, 0.5)).toBeCloseTo(0.5 * d2(randomOnly, x, 0.5), 4);
    });
  });
  it('settles at 0.20 from every start', () => {
    [-2, 0, 2].forEach(x => expect(answerX(x, 5).toFixed(2)).toBe('0.20'));
  });
});

describe('screen 10, at the start', () => {
  it('is smooth from the very first moment', () => {
    [1e-9, 1e-5, 0.002, 0.01].forEach(t => [-2.5, -0.5, 0.5, 2.5].forEach(x => [answerX, randomOnly].forEach(g => expect(Math.abs(g(x, t) - Math.max(x, 0))).toBeLessThan(0.06))));
  });
});

describe('screen 11: they meet anywhere, in x', () => {
  it('gives the same average win for every tau', () => {
    [0, 0.05, 0.2, 0.3, 0.45, 0.5].forEach(a => expect(meetX(1, a, 0.5 - a)).toBeCloseTo(answerX(1, 0.5), 3));
  });
  it('shows the same number at every place of the dot', () => {
    const shown = new Set(Array.from({ length: 101 }, (_, s) => meetX(1, 0.5 * s / 100, 0.5 - 0.5 * s / 100).toFixed(2)));
    expect([...shown]).toEqual(['0.42']);
  });
  it('moves L* over to L, term by term', () => {
    const h = 1e-3, xs = Array.from({ length: 8001 }, (_, i) => -4 + i * h), p = (x: number) => normal(x, 0.5, 0.15), f = (x: number) => answerX(x, 0.2);
    const sum = (g: (x: number) => number) => xs.reduce((a, x) => a + g(x) * h, 0), d = (g: (x: number) => number, x: number) => (g(x + h) - g(x - h)) / (2 * h), dd = (g: (x: number) => number, x: number) => (g(x + h) - 2 * g(x) + g(x - h)) / h ** 2;
    expect(sum(x => d(y => 2 * y * p(y), x) * f(x))).toBeCloseTo(sum(x => p(x) * -2 * x * d(f, x)), 4);
    expect(sum(x => 0.5 * dd(p, x) * f(x))).toBeCloseTo(sum(x => p(x) * 0.5 * dd(f, x)), 4);
  });
});
