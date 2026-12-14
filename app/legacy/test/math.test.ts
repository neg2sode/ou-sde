// The numbers in handoff/07-verification.md, recomputed from src/lib/math.ts.
import { describe, expect, it } from 'vitest';
import * as M from '../src/lib/math';

const close = (a: number, b: number, d = 3) => expect(a).toBeCloseTo(b, d);

describe('coins', () => {
  it('pushes forward and prices back to the same 65', () => {
    const fwd = M.rowTimes(M.COIN_PI0, M.COIN_P);
    [0.4, 0.45, 0.15].forEach((x, i) => close(fwd[i], x));
    const Pf = M.matTimesCol(M.COIN_P, M.COIN_F);
    [1.8, 4.7, 7.9].forEach((x, i) => close(Pf[i], x));
    close(M.dot(fwd, M.COIN_F), 3.25);
    close(M.dot(M.COIN_PI0, Pf), 3.25);
    close(M.dot(fwd.map(x => x * 20), M.COIN_F), 65);
    expect(fwd.map(x => Math.round(x * 20))).toEqual([8, 9, 3]);
  });
  it('prices the seed at 4.7', () => close(M.dot([0.2, 0.5, 0.3], M.COIN_F), 4.7));
});

describe('urn, level 1', () => {
  const N = 10, P = M.urnP(N);
  it('has rows that sum to 1 and a zero diagonal', () => {
    P.forEach((r, k) => { close(r.reduce((a, x) => a + x, 0), 1, 12); expect(r[k]).toBe(0); });
    close(P[3][4], 7 / 10); close(P[3][2], 3 / 10);
  });
  it('alternates parity', () => {
    const odd = M.picks(N, 7), even = M.picks(N, 8);
    odd.forEach((x, k) => { if (k % 2 === 0) expect(x).toBe(0); });
    even.forEach((x, k) => { if (k % 2 === 1) expect(x).toBe(0); });
  });
  it('relaxes the mean by (1 − 2/N) per pick', () => {
    for (let n = 0; n < 6; n++) close(M.mean(M.picks(N, n + 1)) - N / 2, (1 - 2 / N) * (M.mean(M.picks(N, n)) - N / 2), 10);
  });
  it('decays to 0.107, 0.133 against e⁻² = 0.135 at t = 1', () => {
    close((1 - 2 / 10) ** 10, 0.107);
    close((1 - 2 / 100) ** 100, 0.133);
    close(Math.exp(-2), 0.135);
  });
});

describe('urn, level 2', () => {
  const N = 10, Q = M.urnQ(N);
  it('has Q = N(P − I) with rows summing to 0', () => {
    const P = M.urnP(N);
    Q.forEach((r, k) => {
      close(r.reduce((a, x) => a + x, 0), 0, 12);
      r.forEach((x, j) => close(x, N * (P[k][j] - (j === k ? 1 : 0)), 12));
      expect(r[k]).toBe(-N);
      if (k < N) expect(r[k + 1]).toBe(N - k);
      if (k > 0) expect(r[k - 1]).toBe(k);
    });
  });
  it('matches the uniformized e^{tQ} with the per-ball closed form', () => {
    for (const t of [0.1, 0.5, 1.3]) {
      const a = M.rainLaw(N, 0, t), b = M.uniformized(N, t);
      a.forEach((x, k) => close(x, b[k], 9));
    }
  });
  it('has mean rate 2 and variance N/4', () => {
    for (const t of [0.2, 0.7, 2]) {
      const p = M.rainLaw(N, 0, t);
      close(M.mean(p), M.meanRain(N, 0, t), 9);
      close(M.variance(p), M.varRain(N, t), 9);
    }
    close(M.variance(M.binomHalf(N)), N / 4, 9);
  });
  it('balances every wall at the binomial', () => {
    const pi = M.binomHalf(N);
    M.wallFlux(pi).forEach(j => close(j, 0, 12));
    pi.forEach((x, k) => close(x, M.choose(N, k) / 2 ** N, 12));
  });
  it('gives the rain odd-pick share (1 − e^{−2Nt})/2', () => {
    // Poisson(Nt) is odd with chance (1 − e^{−2Nt})/2.
    for (const t of [0.05, 0.2]) {
      const w = M.poisson(N * t, 200);
      close(w.reduce((a, x, n) => a + (n % 2 ? x : 0), 0), (1 - Math.exp(-2 * N * t)) / 2, 9);
    }
  });
  it('maps kⁿ to degree ≤ n with diagonal −2n', () => {
    expect(M.qOnMonomial(N, 0)).toEqual([0]);
    expect(M.qOnMonomial(N, 1)).toEqual([N, -2]);
    expect(M.qOnMonomial(N, 2)).toEqual([N, 2 * N, -4]);
    expect(M.qOnMonomial(N, 3)).toEqual([N, 3 * N - 2, 3 * N, -6]);
    // and against Q applied as a matrix
    const k3 = Array.from({ length: N + 1 }, (_, k) => k ** 3);
    const Qk3 = M.matTimesCol(Q, k3), c = M.qOnMonomial(N, 3);
    Qk3.forEach((x, k) => close(x, c.reduce((a, ci, i) => a + ci * k ** i, 0), 9));
  });
  it('prices back: u = e^{tQ} f solves du/dt = Qu', () => {
    const f = Array.from({ length: N + 1 }, (_, k) => (k >= 7 ? 10 : 0));
    const t = 0.4, h = 1e-5;
    const du = M.priceBack(N, f, t + h).map((x, k) => (x - M.priceBack(N, f, t - h)[k]) / (2 * h));
    const Qu = M.matTimesCol(Q, M.priceBack(N, f, t));
    du.forEach((x, k) => close(x, Qu[k], 4));
    // and the brackets: π₀ (e^{tQ} f) = (π₀ e^{tQ}) f
    close(M.priceBack(N, f, t)[0], M.dot(M.rainLaw(N, 0, t), f), 12);
  });
});

describe('urn, level 3', () => {
  it('gives σ² = N/s² for the three zooms at N = 400', () => {
    const N = 400;
    expect(N / 1 ** 2).toBe(400);
    close(N / N ** 2, 0.0025, 6);
    close(N / Math.sqrt(N) ** 2, 1, 12);
  });
});
