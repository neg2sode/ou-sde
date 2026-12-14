// The urn and the coins, as numbers. Every figure the walk shows comes from here,
// and test/math.test.ts checks them against handoff/07-verification.md.

export type Vec = number[];
export type Mat = number[][];

/** Binomial(n, q) probabilities, k = 0..n. */
export function binom(n: number, q: number): Vec {
  let r = [1];
  for (let i = 0; i < n; i++) {
    const s = new Array(r.length + 1).fill(0);
    r.forEach((v, j) => { s[j] += v * (1 - q); s[j + 1] += v * q; });
    r = s;
  }
  return r;
}

/** Binomial(N, ½) for large N, via log-factorials (stable to N in the thousands). */
export function binomHalf(N: number): Vec {
  const lg = logFactorials(N);
  const out: Vec = [];
  for (let k = 0; k <= N; k++) out.push(Math.exp(lg[N] - lg[k] - lg[N - k] - N * Math.log(2)));
  return out;
}

export function logFactorials(N: number): Vec {
  const lg = [0];
  for (let j = 1; j <= N; j++) lg.push(lg[j - 1] + Math.log(j));
  return lg;
}

export function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

/** One-pick transition matrix of the Ehrenfest urn. */
export function urnP(N: number): Mat {
  return Array.from({ length: N + 1 }, (_, k) =>
    Array.from({ length: N + 1 }, (_, j) => (j === k + 1 ? (N - k) / N : j === k - 1 ? k / N : 0)));
}

/** Rate matrix Q = N(P − I): a_k = N − k up, b_k = k down, Q_kk = −N. */
export function urnQ(N: number): Mat {
  return Array.from({ length: N + 1 }, (_, k) =>
    Array.from({ length: N + 1 }, (_, j) => (j === k + 1 ? N - k : j === k - 1 ? k : j === k ? -N : 0)));
}

/** Distribution after n one-pick steps from π₀ (default: every ball in B, k = 0). */
export function picks(N: number, n: number, p0?: Vec): Vec {
  let p = p0 ? p0.slice() : delta(N + 1, 0);
  for (let s = 0; s < n; s++) p = rowTimes(p, urnP(N));
  return p;
}

export function delta(len: number, at: number): Vec {
  const v = new Array(len).fill(0);
  v[at] = 1;
  return v;
}

export function rowTimes(p: Vec, M: Mat): Vec {
  return M[0].map((_, j) => p.reduce((a, x, i) => a + x * M[i][j], 0));
}

export function matTimesCol(M: Mat, f: Vec): Vec {
  return M.map(r => r.reduce((a, x, j) => a + x * f[j], 0));
}

export function dot(a: Vec, b: Vec): number {
  return a.reduce((s, x, i) => s + x * b[i], 0);
}

/** Chance a ball that starts in A is in A at time t (per-ball rate 1). */
export const qStay = (t: number) => 0.5 * (1 + Math.exp(-2 * t));

/**
 * Exact law of K_t from k₀ under the Poisson clock:
 * K_t = Bin(k₀, q) + Bin(N − k₀, 1 − q), q = ½(1 + e^{−2t}).
 */
export function rainLaw(N: number, k0: number, t: number): Vec {
  const q = qStay(t);
  const a = binom(k0, q), b = binom(N - k0, 1 - q);
  const out = new Array(N + 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y; }));
  return out;
}

/** Worth-from-here u(t) = e^{tQ} f, row by row (u_k = E[f(K_t) | K_0 = k]). */
export function priceBack(N: number, f: Vec, t: number): Vec {
  return Array.from({ length: N + 1 }, (_, k) => dot(rainLaw(N, k, t), f));
}

export const mean = (p: Vec) => p.reduce((a, x, k) => a + x * k, 0);
export const variance = (p: Vec) => { const m = mean(p); return p.reduce((a, x, k) => a + x * (k - m) ** 2, 0); };

/** Mean under the Poisson clock from k₀: N/2 + (k₀ − N/2)e^{−2t}. */
export const meanRain = (N: number, k0: number, t: number) => N / 2 + (k0 - N / 2) * Math.exp(-2 * t);
/** Variance under the Poisson clock from a fixed k₀ = 0: N/4 (1 − e^{−4t}). */
export const varRain = (N: number, t: number) => (N / 4) * (1 - Math.exp(-4 * t));

/** Poisson(μ) weights for n = 0..nMax. */
export function poisson(mu: number, nMax: number): Vec {
  const w: Vec = [];
  let p = Math.exp(-mu);
  for (let n = 0; n <= nMax; n++) { w.push(p); p = (p * mu) / (n + 1); }
  return w;
}

/** e^{tQ} as a Poisson-weighted mix of one-pick powers (uniformization), applied to π₀. */
export function uniformized(N: number, t: number, p0?: Vec, nMax = 200): Vec {
  const w = poisson(N * t, nMax);
  let p = p0 ? p0.slice() : delta(N + 1, 0);
  const out = new Array(N + 1).fill(0);
  const P = urnP(N);
  for (let n = 0; n <= nMax; n++) {
    p.forEach((x, k) => { out[k] += w[n] * x; });
    p = rowTimes(p, P);
  }
  return out;
}

/** Net flux across the wall between k and k + 1: J = p_k (N − k) − p_{k+1} (k + 1). */
export function wallFlux(p: Vec): Vec {
  const N = p.length - 1;
  const J: Vec = [];
  for (let k = 0; k < N; k++) J.push(p[k] * (N - k) - p[k + 1] * (k + 1));
  return J;
}

/**
 * Q acting on the monomial kⁿ, as coefficients of 1, k, k², … (degree ≤ n).
 * (Q kⁿ)(k) = (N − k)((k + 1)ⁿ − kⁿ) + k((k − 1)ⁿ − kⁿ).
 */
export function qOnMonomial(N: number, n: number): Vec {
  // Work with polynomials as coefficient arrays.
  const pow = (shift: number) => { // (k + shift)^n
    const c = new Array(n + 1).fill(0);
    for (let i = 0; i <= n; i++) c[i] = choose(n, i) * shift ** (n - i);
    return c;
  };
  const up = pow(1), down = pow(-1);
  up[n] -= 1; down[n] -= 1; // subtract kⁿ
  const out = new Array(n + 2).fill(0);
  up.forEach((c, i) => { out[i] += N * c; out[i + 1] -= c; }); // (N − k)·up
  down.forEach((c, i) => { out[i + 1] += c; }); //                  k·down
  return out.slice(0, n + 1).map(x => (Object.is(x, -0) ? 0 : x));
}

// ---------- the three coins ----------
export const COIN_P: Mat = [[0.6, 0.4, 0], [0.2, 0.5, 0.3], [0, 0.3, 0.7]];
export const COIN_F: Vec = [1, 3, 10];
export const COIN_PI0: Vec = [0.5, 0.5, 0];

/** Round for display, dropping float noise (0.30000000000000004 → 0.3). */
export const tidy = (x: number, d = 4) => Math.round(x * 10 ** d) / 10 ** d;
