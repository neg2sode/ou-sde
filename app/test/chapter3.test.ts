// Chapter 3's claims, checked: the spread for each N, and the position x.
import { describe, expect, it } from 'vitest';
import { binomP, binomial, changeLaw, countAt, lawAt, posPath, restBars } from '../src/ui';
import { normal, ouMean, ouVar } from '../src/screens0';
import { came, stay } from '../src/screens13';

const SIZES = [50, 200, 1000, 5000];
const sd = (n: number) => {
  const b = restBars(n), tot = b.reduce((a, [, v]) => a + v, 0);
  return Math.sqrt(b.reduce((a, [k, v]) => a + v * (k - n / 2) ** 2, 0) / tot);
};

describe('the recap', () => {
  it('has settled by the end of its slider: mean 25, variance 12.5, spread 3.5', () => {
    const p = lawAt(3), m = p.reduce((a, v, k) => a + v * k, 0), v = p.reduce((a, x, k) => a + x * (k - m) ** 2, 0);
    expect(Math.abs(m - 25)).toBeLessThan(0.1);
    expect(v).toBeCloseTo(12.5, 2);
    expect(Math.sqrt(v).toFixed(1)).toBe('3.5');
  });
});

describe('the spread at rest', () => {
  it('draws Binomial(N, ½), scaled to a peak of 1', () => {
    const peak = binomP(50, 0.5, 25);
    for (const [k, v] of restBars(50)) expect(v).toBeCloseTo(binomP(50, 0.5, k) / peak, 10);
  });
  it('is √N/2 balls, so ½ after dividing by √N', () => {
    for (const n of SIZES) expect(sd(n) / Math.sqrt(n)).toBeCloseTo(0.5, 2);
  });
  it('is nearly even over the ÷1 axis at N = 5,000, and the same on every axis at N = 50', () => {
    const edge = 2 * Math.sqrt(50);   // the axis runs to ±14.1 balls
    for (const [k, v] of restBars(5000)) if (Math.abs(k - 2500) <= edge) expect(v).toBeGreaterThan(0.9);
    expect(edge / 50).toBeCloseTo(2 / Math.sqrt(50), 12);
    expect(edge / Math.sqrt(50)).toBeCloseTo(2, 12);
  });
  it('is within 1% of one half most of the time with 5,000 balls', () => {
    const b = restBars(5000), tot = b.reduce((a, [, v]) => a + v, 0);
    expect(b.filter(([k]) => Math.abs(k / 5000 - 0.5) <= 0.01).reduce((a, [, v]) => a + v, 0) / tot).toBeGreaterThan(0.8);
  });
});

describe('the position x', () => {
  it('starts N/2 + √N balls on the left for x₀ = 1', () => {
    expect(SIZES.map(n => countAt(n, 1))).toEqual([32, 114, 532, 2571]);
  });
  it('jumps by 1/√N, about N times per unit of t', () => {
    for (const n of SIZES) {
      const p = posPath(n, 1, 1);
      for (let i = 1; i < p.length; i++) expect(Math.abs(p[i][1] - p[i - 1][1])).toBeCloseTo(1 / Math.sqrt(n), 9);
      expect(Math.abs(p.length - 1 - n)).toBeLessThan(6 * Math.sqrt(n));
    }
  });
});

describe('the path', () => {
  it('counts the balls: right minus left gives −2x dt, all of them give dt, for every N', () => {
    const dt = 0.001;
    for (const n of SIZES) for (const x of [-1.5, 0, 1]) {
      const r = Math.sqrt(n), left = n / 2 + x * r, right = n / 2 - x * r;
      expect((right - left) * dt / r).toBeCloseTo(-2 * x * dt, 10);
      expect((left + right) * dt * (1 / r) ** 2).toBeCloseTo(dt, 10);
    }
    expect(32 - 18).toBeCloseTo(2 * (7 / Math.sqrt(50)) * Math.sqrt(50), 10);   // the 14 balls lit on screen 5
    expect((7 / Math.sqrt(50)).toFixed(2)).toBe('0.99');
  });
  it('keeps the average change on any scale, but the variance only on √N', () => {
    for (const n of SIZES) for (const c of [1, n, Math.sqrt(n)]) {
      const gap = Math.sqrt(n);   // k − N/2
      expect(-2 * gap / c).toBeCloseTo(-2 * (gap / c), 10);
      expect(n / c ** 2).toBeCloseTo(c === 1 ? n : c === n ? 1 / n : 1, 10);
    }
  });
  it('changes over dt = 0.02 with mean near −2x dt and variance near dt, and tends to the normal', () => {
    const dt = 0.02, gap = SIZES.map(n => {
      const law = changeLaw(n, 1, dt), r = Math.sqrt(n), x = (countAt(n, 1) - n / 2) / r;
      const m = law.reduce((a, [d, p]) => a + p * d / r, 0), v = law.reduce((a, [d, p]) => a + p * (d / r - m) ** 2, 0);
      expect(law.reduce((a, [, p]) => a + p, 0)).toBeCloseTo(1, 6);
      expect(m).toBeCloseTo(x * (Math.exp(-2 * dt) - 1), 6);
      expect(v).toBeCloseTo((1 - Math.exp(-4 * dt)) / 4, 6);
      expect(Math.abs(m + 2 * x * dt)).toBeLessThan(0.001);
      expect(Math.abs(v - dt)).toBeLessThan(0.001);
      return Math.max(...law.map(([d, p]) => Math.abs(p * r - normal(d / r, -2 * dt, dt))));
    });
    expect(gap[3]).toBeLessThan(0.1);
    expect(gap[0]).toBeGreaterThan(5 * gap[3]);
  });
});

describe('the distribution', () => {
  const T = 0.3, p = (x: number, t: number) => normal(x, ouMean(1, t), ouVar(t));
  const heights = (n: number, t: number) => new Map(changeLaw(n, 1, t).map(([d, v]) => [countAt(n, 1) + d, v * Math.sqrt(n)]));
  it('has an exact law at every time and size, also where (1 − q)^m underflows', () => {
    for (const n of SIZES) for (const t of [0.05, 0.3, 2]) {
      const law = changeLaw(n, 1, t), k0 = countAt(n, 1), m = law.reduce((a, [d, v]) => a + d * v, 0);
      expect(law.reduce((a, [, v]) => a + v, 0)).toBeCloseTo(1, 9);
      expect(k0 + m - n / 2).toBeCloseTo((k0 - n / 2) * Math.exp(-2 * t), 5);
      expect(law.reduce((a, [d, v]) => a + v * (d - m) ** 2, 0) / n).toBeCloseTo(ouVar(t), 5);
    }
  });
  it('shrinks as chances but keeps its height as √N π, along the curve p', () => {
    const top = SIZES.map(n => Math.max(...heights(n, T).values()));
    expect(top[3] / Math.sqrt(5000)).toBeLessThan(top[0] / Math.sqrt(50) / 9);
    for (const v of top) expect(Math.abs(v - 1 / Math.sqrt(2 * Math.PI * ouVar(T)))).toBeLessThan(0.03);
    const r = Math.sqrt(5000);
    for (const [k, v] of heights(5000, T)) expect(Math.abs(v - p((k - 2500) / r, T))).toBeLessThan(0.01);
  });
  it('moves one bar by in − out = pull + halves, exactly, for every N', () => {
    for (const n of [50, 200, 1000]) {
      const h = heights(n, T), a = heights(n, T - 1e-4), b = heights(n, T + 1e-4), r = Math.sqrt(n), x = (k: number) => (k - n / 2) / r;
      for (const at of [-0.5, 0, 0.57, 1.2]) {
        const k = countAt(n, at), [l, c, g] = [k - 1, k, k + 1].map(j => h.get(j)!);
        const flow = l * (n - k + 1) + g * (k + 1) - n * c, pull = (x(k + 1) * g - x(k - 1) * l) * r, half = 0.5 * (g - 2 * c + l) * n;
        expect(pull + half).toBeCloseTo(flow, 6);
        expect(flow).toBeCloseTo((b.get(k)! - a.get(k)!) / 2e-4, 3);
      }
    }
  });
  it('solves the equation of the curve, and each term alone does what the screen says', () => {
    const h = 1e-3, e = (t: number) => Math.exp(-2 * t), M = 1, V = 0.06;
    const cases: [number, number, (x: number, t: number) => number][] = [
      [1, 1, p],
      [1, 0, (x, t) => normal(x, M * e(t), V * e(t) ** 2)],
      [0, 1, (x, t) => normal(x, M, V + t)],
      [1, 1, (x, t) => normal(x, M * e(t), V * e(t) ** 2 + (1 - e(t) ** 2) / 4)]];
    for (const [a, b, f] of cases) for (const x of [-0.3, 0.2, 0.5, 1, 1.4]) {
      const t = 0.3, dt = (f(x, t + 1e-4) - f(x, t - 1e-4)) / 2e-4;
      const pull = ((x + h) * f(x + h, t) - (x - h) * f(x - h, t)) / h, half = 0.5 * (f(x + h, t) - 2 * f(x, t) + f(x - h, t)) / h ** 2;
      expect(Math.abs(dt - a * pull - b * half)).toBeLessThan(0.01);
    }
  });
});

describe('exactly', () => {
  const T = 0.3, stats = (l: [number, number][]) => { const m = l.reduce((a, [k, v]) => a + k * v, 0); return [m, l.reduce((a, [k, v]) => a + v * (k - m) ** 2, 0)]; };
  it('adds up two groups of balls to the exact mean and variance, for every N', () => {
    for (const n of [50, 100, 2500, 5000]) for (const t of [0.05, T, 1.5]) {
      const r = Math.sqrt(n), k = countAt(n, 1), x0 = (k - n / 2) / r;
      const a = binomial(k, stay(t)), b = binomial(n - k, came(t)), sum = new Map<number, number>();
      a.p.forEach((u, i) => b.p.forEach((v, j) => sum.set(a.lo + i + b.lo + j, (sum.get(a.lo + i + b.lo + j) ?? 0) + u * v)));
      const [m, v] = stats([...sum]);
      expect((m - n / 2) / r).toBeCloseTo(x0 * Math.exp(-2 * t), 6);
      expect(v / n).toBeCloseTo((1 - Math.exp(-4 * t)) / 4, 6);
      for (const [d, p] of changeLaw(n, 1, t)) if (p > 1e-6) expect(sum.get(k + d)).toBeCloseTo(p, 8);
    }
    for (const n of [100, 2500]) expect((countAt(n, 1) - n / 2) / Math.sqrt(n)).toBe(1);
  });
  it('gives Chapter 2 when every ball begins on the right', () => {
    lawAt(T).forEach((p, k) => expect(binomP(50, came(T), k)).toBeCloseTo(p, 10));
  });
  it('has a mean and a variance that solve the two equations, and give dX for a short time', () => {
    const h = 1e-5, d = (f: (t: number) => number, t: number) => (f(t + h) - f(t - h)) / (2 * h), m = (t: number) => ouMean(1.3, t);
    for (const t of [0.1, 0.5, 2]) { expect(d(m, t)).toBeCloseTo(-2 * m(t), 6); expect(d(ouVar, t)).toBeCloseTo(1 - 4 * ouVar(t), 6); }
    expect((m(1e-4) - 1.3) / 1e-4).toBeCloseTo(-2.6, 2);
    expect(ouVar(1e-4) / 1e-4).toBeCloseTo(1, 2);
  });
  it('forgets the start: two starts give nearly the same curve by the end of the animation', () => {
    for (const x of [-1, 0, 0.5]) expect(Math.abs(normal(x, ouMean(1, 3), ouVar(3)) - normal(x, ouMean(-1.5, 3), ouVar(3)))).toBeLessThan(0.01);
  });
  it('has the counts of screen 11: mean and variance of the two binomials, from any k₀', () => {
    for (const k0 of [0, 10, 32, 60]) for (const t of [0.1, T, 1.5]) {
      const n = 100, a = stay(t), b = came(t);
      expect(a + b).toBeCloseTo(1, 12);
      expect(k0 * a + (n - k0) * b).toBeCloseTo(n / 2 + (k0 - n / 2) * Math.exp(-2 * t), 10);
      expect(k0 * a * (1 - a) + (n - k0) * b * (1 - b)).toBeCloseTo(n / 4 * (1 - Math.exp(-4 * t)), 10);
      const h = 1e-5; for (const f of [stay, came]) expect((f(t + h) - f(t - h)) / (2 * h)).toBeCloseTo(1 - 2 * f(t), 6);
    }
    expect([stay(0), came(0)]).toEqual([1, 0]);
  });
  it('splits the position into two groups, each with half its balls taken away', () => {
    for (const n of [50, 5000]) for (const x0 of [-1, 0.5]) {
      const r = Math.sqrt(n), k0 = n / 2 + x0 * r, a = stay(T), b = came(T), e = Math.exp(-2 * T), e4 = Math.exp(-4 * T);
      const one = [(k0 * a - k0 / 2) / r, k0 * a * b / n], two = [((n - k0) * b - (n - k0) / 2) / r, (n - k0) * a * b / n];
      expect(one[0]).toBeCloseTo(k0 / (2 * r) * e, 10); expect(one[1]).toBeCloseTo(k0 / (4 * n) * (1 - e4), 10);
      expect(two[0]).toBeCloseTo(-(n - k0) / (2 * r) * e, 10); expect(two[1]).toBeCloseTo((n - k0) / (4 * n) * (1 - e4), 10);
      expect(one[0] + two[0]).toBeCloseTo(x0 * e, 10); expect(one[1] + two[1]).toBeCloseTo((1 - e4) / 4, 10);
    }
  });
  it('is at rest where the equation says: the terms cancel, and the slope is −4x p', () => {
    const f = (v: number) => Math.sqrt(2 / Math.PI) * Math.exp(-2 * v * v), h = 1e-3;
    for (const v of [-1.3, -0.4, 0, 0.4, 1.2]) {
      expect(f(v)).toBeCloseTo(normal(v, 0, 0.25), 10);
      expect((f(v + h) - f(v - h)) / (2 * h)).toBeCloseTo(-4 * v * f(v), 4);
      expect(((v + h) * f(v + h) - (v - h) * f(v - h)) / h + 0.5 * (f(v + h) - 2 * f(v) + f(v - h)) / h ** 2).toBeCloseTo(0, 4);
    }
  });
});
