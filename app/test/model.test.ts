// The numbers the walk shows, checked against the exact distribution π_t = π₀Pᵗ.
import { describe, expect, it } from 'vitest';
import { N } from '../src/scene';
import { P, dists, fmtP, start, stepDist } from '../src/ui';

const a = 1 - 2 / N, b = 1 - 4 / N;
const mean = (p: number[]) => p.reduce((s, v, k) => s + v * k, 0);
const variance = (p: number[]) => p.reduce((s, v, k) => s + v * k * k, 0) - mean(p) ** 2;
const binom = (k: number) => { let c = 1; for (let i = 0; i < k; i++) c = c * (N - i) / (i + 1); return c / 2 ** N; };

describe('the one-step matrix P', () => {
  it('has rows that add up to 1 and reaches only neighbours', () => {
    for (let k = 0; k <= N; k++) {
      let row = 0;
      for (let j = 0; j <= N; j++) {
        row += P(k, j);
        if (Math.abs(j - k) !== 1) expect(P(k, j)).toBe(0);
      }
      expect(row).toBeCloseTo(1, 12);
    }
  });
  it('matches the corner shown on screen', () => {
    expect(P(0, 1)).toBe(1);
    expect(P(1, 0)).toBeCloseTo(1 / 50, 12);
    expect(P(4, 5)).toBeCloseTo(46 / 50, 12);
    expect(P(0, 5)).toBe(0);
  });
});

describe('π_t = π₀Pᵗ', () => {
  const all = dists(300);
  it('starts certain and stays a distribution', () => {
    expect(all[0]).toEqual(start());
    for (const p of all) expect(p.reduce((s, v) => s + v, 0)).toBeCloseTo(1, 10);
  });
  it('gives the rows shown for t = 2 and t = 5', () => {
    expect(all[2][0]).toBeCloseTo(1 / 50, 12);
    expect(all[2][2]).toBeCloseTo(49 / 50, 12);
    expect(fmtP(all[5][3])).toBe('.181');
    expect(fmtP(all[5][5])).toBe('.814');
  });
  it('agrees with the worked entry (π₆P)(5) = .319', () => {
    expect(fmtP(stepDist(all[6])[5])).toBe('.319');
  });
  it('lives on one parity: K_t has the parity of t', () => {
    for (const t of [10, 11, 50, 51]) for (let k = 0; k <= N; k++) if ((k + t) % 2) expect(all[t][k]).toBe(0);
  });
});

describe('the mean and the variance', () => {
  const all = dists(300);
  it('𝔼[K_t] = N/2 (1 − (1 − 2/N)ᵗ)', () => {
    all.forEach((p, t) => expect(mean(p)).toBeCloseTo(N / 2 * (1 - a ** t), 9));
    expect(mean(all[20])).toBeCloseTo(13.95, 2);
  });
  it('Var(K_t) = N/4 + (1 − 4/N)ᵗ N(N − 1)/4 − (1 − 2/N)²ᵗ N²/4', () => {
    all.forEach((p, t) => expect(variance(p)).toBeCloseTo(N / 4 + b ** t * N * (N - 1) / 4 - a ** (2 * t) * N * N / 4, 8));
  });
  it('tends to N/2 and N/4', () => {
    expect(mean(all[300])).toBeCloseTo(25, 3);
    expect(variance(all[300])).toBeCloseTo(12.5, 3);
  });
});

describe('the binomial limit', () => {
  it('two neighbouring steps, averaged, approach Binomial(N, ½)', () => {
    const all = dists(301);
    let gap = 0;
    for (let k = 0; k <= N; k++) gap += Math.abs((all[300][k] + all[301][k]) / 2 - binom(k));
    expect(gap / 2).toBeLessThan(1e-4);
  });
});
