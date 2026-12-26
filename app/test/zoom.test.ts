// Chapter 0's claims: in the zoomed units x = (k − N/2)/√N, s = t/N, one urn has drift −2x and
// noise of size 1 per unit time (so dX = −2X ds + dW), and the density from x0 is normal with
// mean x0·e^(−2s) and variance (1 − e^(−4s))/4, which tends to 1/4.
import { describe, it, expect } from 'vitest';
import { ouMean, ouVar } from '../src/screens0';

describe('the urn, zoomed out', () => {
  it('has drift −2x and unit noise per unit time', () => {
    for (const N of [50, 500, 5000]) {
      for (const k of [Math.round(N / 4), N / 2, Math.round(0.7 * N)]) {
        const x = (k - N / 2) / Math.sqrt(N);
        const up = (N - k) / N, dx = 1 / Math.sqrt(N);
        const mean = (up - (1 - up)) * dx;   // E[Δx] in one pick
        const second = dx * dx;              // E[Δx²] in one pick
        // N picks per unit time
        expect(mean * N).toBeCloseTo(-2 * x, 10);
        expect(second * N).toBeCloseTo(1, 10);
      }
    }
  });
  it('spreads like Ornstein–Uhlenbeck', () => {
    expect(ouMean(-1.6, 0)).toBe(-1.6);
    expect(ouVar(0)).toBe(0);
    expect(ouVar(50)).toBeCloseTo(0.25, 10);
    // the moment equations of dX = −2X ds + dW: m' = −2m, v' = −4v + 1
    const h = 1e-6, s = 0.7;
    expect((ouMean(1, s + h) - ouMean(1, s)) / h).toBeCloseTo(-2 * ouMean(1, s), 4);
    expect((ouVar(s + h) - ouVar(s)) / h).toBeCloseTo(-4 * ouVar(s) + 1, 4);
  });
});
