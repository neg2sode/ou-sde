// The formula shelf: the definitions and formulae that come back again and again, collected
// beside the whiteboard. We choose them; readers write their own notes on the board.
// What is kept and what is highlighted are separate. Keep the definitions that come back later
// (not every formula: of the expectation formulae, only the central 𝔼[F(K_s)] = π_0 P^s f). Highlight rarely (MARKS).
import { sub } from './ui';

export interface Keep {
  id: string;
  ch: number;
  /** The screen (1-based) that collects it. */
  screen: number;
  eq: string;
  means: string;
  /** Shown when the formula is opened on the shelf. */
  more: string;
  /** Related formulae, shown under "more" when it is opened. `after`: only once that screen of the chapter is finished. */
  extra?: { eq: string; note: string; after?: number }[];
  /** The highlighted card (a Mark id on the same screen) its copy flies from. Without it, the formula just joins the shelf. */
  from?: string;
}

const sup = (s: string | number) => `<sup>${s}</sup>`;
const Kt = `K${sub('s')}`;
const pit = (s: string | number = 's') => `π${sub(s)}`;
const F = '<span class="ffun">F</span>';
const FV = '<b class="fvec">f</b>';
const slotQ = `${pit('t+h')} = ${pit('t')} (I + hQ)`;

export const KEEPS: Keep[] = [
  { id: 'odds', ch: 1, screen: 3, from: 'odds',
    eq: `k → k + 1 <span class="muted">·</span> (N − k)/N<br>k → k − 1 <span class="muted">·</span> k/N`,
    means: 'the odds of one step from count k',
    more: 'One ball, picked from all N, crosses the line. It is on the right with chance (N − k)/N, so the count goes up; on the left with chance k/N, so it goes down. The odds depend on k alone, not on how the walk got there.' },
  { id: 'kt', ch: 1, screen: 5,
    eq: Kt, means: 'the count on the left after s steps, a random variable',
    more: `${Kt} is 0 at s = 0 in every run. After that, each run gives its own value.` },
  { id: 'law', ch: 1, screen: 7, from: 'law',
    eq: `${pit()}(k) = P(${Kt} = k)`,
    means: `the chance the count is k at step s; ${pit()} lists all 51, in order of k`,
    more: `One number for each count k = 0, …, 50. They add up to 1: every run is somewhere.` },
  { id: 'row', ch: 1, screen: 7,
    eq: `${pit()} = (${pit()}(0), …, ${pit()}(50))`, means: `the distribution of ${Kt} as a row vector`,
    more: `Its 51 entries in order of k, written in a row; some write ${pit()} = Law(${Kt}). At the start, ${pit(0)} = (1.0, .0, …, .0). Its partner is the column vector ${FV} of a function ${F}.` },
  { id: 'pkj', ch: 1, screen: 9,
    eq: `P${sub('kj')} = P(k → j)`, means: 'the matrix of one-step chances: row k = from, column j = to',
    more: `Each row adds up to 1, because from k the step goes somewhere. In row k only two entries are not 0: (N − k)/N in column k + 1, and k/N in column k − 1.` },
  { id: 'evolve', ch: 1, screen: 10,
    eq: `${pit('s+1')} = ${pit()} P<br>${pit()} = ${pit(0)} P${sup('s')}`, means: 'one step is one multiplication by P; s steps are s of them',
    more: `Entry by entry: ${pit('s+1')}(j) = Σ${sub('k')} ${pit()}(k) P${sub('kj')}. Then ${pit(2)} = ${pit(1)}P = (${pit(0)}P)P = ${pit(0)}P${sup(2)}, and so on: the start and s copies of one matrix decide the whole distribution.` },
  { id: 'fvec', ch: 1, screen: 13,
    eq: `${FV} = (${F}(0), …, ${F}(50))ᵀ`, means: `${F}'s values as a column vector, f(k) = ${F}(k)`,
    more: `${F} is a function: you apply it to a count. ${FV} is a column vector: you multiply by it. For example, ${F}(k) = k${sup(2)} gives ${FV} = (0, 1, 4, 9, …, 2500)ᵀ. Its partner is the row vector ${pit()}.` },
  { id: 'avg', ch: 1, screen: 13, from: 'avg',
    eq: `𝔼[${F}(${Kt})] = ${pit()} ${FV}<br>${'&nbsp;'.repeat(8)} = ${pit(0)} P${sup('s')} ${FV}`, means: 'the start, s steps, and the question, multiplied in order',
    more: `Row times column: Σ${sub('k')} ${pit()}(k) f(k), each chance times the value of ${F} there, added up. The chapter's central result.` },
  { id: 'clock', ch: 2, screen: 1,
    eq: 't = s/N', means: 'time: in one unit of t, each ball is picked once on average',
    more: `One unit of t is N steps. A real change takes of order N steps, so on this clock every N changes at the same pace: by time t the gap N/2 − 𝔼[K] is multiplied by about e${sup('−2t')}.` },
  { id: 'slot', ch: 2, screen: 3,
    eq: `${pit('t+h')} =<br>${pit('t')} [(1 − Nh) I + Nh P]`, means: 'one slot of length h: multiply by the expected matrix',
    more: 'With chance 1 − Nh there is no pick, and I changes nothing; with chance Nh there is one, and P is one step. The matrix is the average of the two. At h = 1/N it is P.',
    extra: [{ eq: slotQ, note: 'the same slot, written with Q = N (P − I)', after: 7 }] },
  { id: 'picks', ch: 2, screen: 4,
    eq: `(#picks)${sub('t')}<br>~ Poisson(Nt)`, means: 'the number of picks by time t, once h → 0',
    more: `P((#picks)${sub('t')} = n) = e${sup('−Nt')} (Nt)${sup('n')} / n!. Its mean is Nt: N picks per unit of time, one per ball.` },
  { id: 'rates', ch: 2, screen: 7, from: 'rates',
    eq: 'Q = N (P − I)', means: 'the matrix of rates: row k = from, column j = to',
    more: `In row k: Q${sub('k,k−1')} = k to go down, Q${sub('k,k')} = −N on the diagonal, Q${sub('k,k+1')} = N − k to go up, 0 elsewhere. Every ball crosses at rate 1. Each row adds up to 0: what leaves k arrives next door.`,
    extra: [{ eq: slotQ, note: 'one slot of length h' }] },
  { id: 'ode', ch: 2, screen: 8, from: 'ode',
    eq: `d${pit('t')}/dt = ${pit('t')} Q`, means: 'the speed of the distribution = the distribution × the rates',
    more: `Entry k is what comes in minus what goes out: ${pit('t')}(k−1)·(N−k+1) + ${pit('t')}(k+1)·(k+1) − ${pit('t')}(k)·N. It is the continuous-time form of ${pit('s+1')} = ${pit()}P.` },
  { id: 'bar', ch: 2, screen: 9,
    eq: `d${pit('t')}(k)/dt = in − out`, means: 'one bar: what comes in minus what goes out',
    more: `In: ${pit('t')}(k−1)·(N−k+1), coming up from k − 1, and ${pit('t')}(k+1)·(k+1), coming down from k + 1. Out: ${pit('t')}(k)·N. When in = out the bar is still.` },
  { id: 'solution', ch: 2, screen: 10,
    eq: `${pit('t')} = ${pit(0)} e${sup('tQ')}`, means: 'the distribution at any time t, from the start',
    more: `e${sup('tQ')} = I + tQ + (tQ)${sup(2)}/2! + …: the Taylor series, since the n-th derivative at t = 0 is ${pit(0)}Q${sup('n')}. Entry k, j is the chance of going from k to j in time t. It is the continuous-time form of ${pit()} = ${pit(0)} P${sup('s')}.`,
    extra: [{ eq: `(I + hQ)${sup('t/h')} → e${sup('tQ')}`, note: 'as h → 0: one factor I + hQ for each of the t/h slots' }] },
  { id: 'agree', ch: 2, screen: 11, from: 'agree',
    eq: `${pit(0)} e${sup('tQ')} =<br>Σ${sub('n')} P((#picks)${sub('t')} = n) ${pit(0)}P${sup('n')}`, means: 'solving the equation = averaging Chapter 1 over the number of picks',
    more: `With Q = N (P − I), e${sup('tQ')} = e${sup('−Nt')} e${sup('NtP')} = Σ${sub('n')} e${sup('−Nt')} (Nt)${sup('n')}/n! · P${sup('n')}: the Poisson chance of n picks, times n steps of Chapter 1.` },
  { id: 'avgrate', ch: 2, screen: 12,
    eq: `d/dt 𝔼[${F}(K${sub('t')})] = ${pit('t')} Q ${FV}`, means: `how fast the average of ${F} changes`,
    more: `(Q${FV})(k) = (N − k)[${F}(k+1) − ${F}(k)] + k[${F}(k−1) − ${F}(k)]: each rate times what that move adds to ${F}. With ${F}(k) = k it is N − 2k.` },
  { id: 'exact', ch: 2, screen: 14, from: 'exact',
    eq: `K${sub('t')} ~<br>Binomial(N, ½ (1 − e${sup('−2t')}))`, means: 'the whole distribution, exact at every time t',
    more: `Each ball has its own clock of rate 1 and is on the left with chance ½ (1 − e${sup('−2t')}), independently of the others. The mean is N/2 · (1 − e${sup('−2t')}) and the variance N/4 · (1 − e${sup('−4t')}).` },
  { id: 'balance', ch: 2, screen: 15,
    eq: 'π Q = 0', means: 'π = Binomial(N, ½) is stationary: start there and you stay there',
    more: `Balls keep crossing, but at every bar in = out, so d${pit('t')}/dt = 0. As t grows, ${pit('t')} tends to π from any start.`,
    extra: [{ eq: 'π(k) (N−k) = π(k+1) (k+1)', note: 'the reason: between neighbours, up and down cancel' }] },
  { id: 'position', ch: 3, screen: 4,
    eq: `X${sub('t')} = (K${sub('t')} − N/2) / √N`, means: 'the position: how far the count is from the middle, in units of √N',
    more: `One pick moves it by 1/√N, and there are N picks per unit of t. A value x of X${sub('t')} is the count k = N/2 + x√N. Dividing by √N keeps the spread the same size for every N.` },
  { id: 'sde', ch: 3, screen: 6, from: 'sde',
    eq: 'dX = −2X dt + dW', means: 'the path as N → ∞: a pull to the middle, and a random part',
    more: `dX = X${sub('t+dt')} − X${sub('t')} is the change over a short time dt. It is −2X dt on average, plus dW: normal, with mean 0 and variance dt, independent of everything before. It is called the Ornstein–Uhlenbeck process.`,
    extra: [{ eq: 'dX ≈ Normal(−2x dt, dt)', note: 'the change over dt: a sum over many independent balls' }] },
  { id: 'density', ch: 3, screen: 7,
    eq: `p(x, t) ≈ √N ${pit('t')}(k)`, means: 'the density of the position at time t',
    more: 'A bar is 1/√N wide, and its area is its chance, so its height is √N times the chance. As N → ∞ the tops of the bars run along the curve p. The area under it between two positions is the chance of being between them.' },
  { id: 'fp', ch: 3, screen: 9, from: 'fp',
    eq: '∂p/∂t =<br>∂/∂x (2x p) + ½ ∂²p/∂x²', means: 'the curve as N → ∞: squeezed by the pull, spread by the random part',
    more: 'It is Chapter 2’s in − out for one bar, as the bars become a curve. The first term belongs to −2X dt, the second to dW. It is called the Fokker–Planck equation.' },
  { id: 'normal', ch: 3, screen: 11, from: 'normal',
    eq: `X${sub('t')} ~ Normal(x${sub(0)} e${sup('−2t')},<br>¼ (1 − e${sup('−4t')}))`, means: 'the position at time t from the start x₀, as N → ∞',
    more: 'It is Chapter 2’s binomial as N → ∞. The mean and the variance are the same for every N; the normal shape comes from adding up many independent balls.' },
  { id: 'rest', ch: 3, screen: 12,
    eq: `p(x) = √(2/π) e${sup('−2x²')}`, means: 'the curve at rest: Normal(0, ¼)',
    more: 'Every start leads here. It is what the equation of the curve gives when nothing changes, ∂p/∂t = 0. The curve is still while the paths keep moving.',
    extra: [{ eq: 'dp/dx = −4x p', note: 'its slope, from ∂p/∂t = 0' }] },
  { id: 'ahead', ch: 4, screen: 3, from: 'ahead',
    eq: `${FV}${sub('s')} = P${sup('s')} ${FV}`, means: 'Chapter 1’s steps: one question about the end, answered from every start',
    more: `Entry k is f${sub('s')}(k) = 𝔼[${F}(${Kt}) | K${sub(0)} = k]: the average of ${F} after s steps, from the start k. Row k of P${sup('s')} is the distribution from k, and ${FV} is the question. No start is in it: choose one afterwards, and ${pit(0)}${FV}${sub('s')} is its answer. The same holds in Chapter 2, with e${sup('tQ')} in place of P${sup('s')}.`,
    extra: [{ eq: `${FV}${sub('s+1')} = P ${FV}${sub('s')}`, note: `one step further back, beginning with ${FV}${sub(0)} = ${FV}`, after: 4 }] },
  { id: 'ends', ch: 4, screen: 5,
    eq: `(${pit(0)} P${sup('s')}) ${FV} = ${pit(0)} (P${sup('s')} ${FV})`, means: 'Chapter 1’s steps: push the start forward, or pull the question back',
    more: `The P’s between ${pit(0)} and ${FV} can be shared out in any way. Every step π gives back is a step ${FV} takes, so the two always meet with the same answer: ${pit('s')} P = ${pit('s+1')} on one side, P ${FV}${sub('s')} = ${FV}${sub('s+1')} on the other.` },
  { id: 'backode', ch: 4, screen: 6, from: 'backode',
    eq: `d${FV}${sub('τ')}/dτ = Q ${FV}${sub('τ')}`, means: 'Chapter 2’s continuous time: how the answers change, going back from the end',
    more: `τ is the time back from the end, and ${FV}${sub('τ')}(k) = 𝔼[${F}(K${sub('τ')}) | K${sub(0)} = k] is the average of ${F} after a time τ, from the start k. It begins with ${FV}${sub(0)} = ${FV}. The forward partner is d${pit('t')}/dt = ${pit('t')} Q: the same Q, from the other side.`,
    extra: [{ eq: `${FV}${sub('τ')} = e${sup('τQ')} ${FV}`, note: 'its solution' }, { eq: `${pit('t−τ')} ${FV}${sub('τ')} = ${pit('t')} ${FV}`, note: 't is the whole time: wherever the two meet, the answer is the same' },
      { eq: `(Q${FV})(k) = k ${FV}(k−1)<br>− N ${FV}(k) + (N−k) ${FV}(k+1)`, note: 'row k of Q, times the answers', after: 7 }] },
  { id: 'backx', ch: 4, screen: 8, from: 'backx',
    eq: '∂f/∂τ = L f', means: 'Chapter 3’s position x: how the answers change, going back from the end',
    more: 'f(x, τ) = 𝔼[F(X' + sub('τ') + ') | X' + sub(0) + ' = x] is the average of F after a time τ, from the start x. L is what Chapter 2’s Q becomes on the ruler of x, as N → ∞. It is called the Kolmogorov backward equation.',
    extra: [{ eq: 'L = −2x ∂/∂x + ½ ∂²/∂x²', note: 'the pull, then the random part' },
      { eq: '∂p/∂t = L* p<br>L* p = ∂/∂x (2x p) + ½ ∂²p/∂x²', note: 'its partner, the Fokker–Planck equation: Q becomes L, and Qᵀ becomes L*', after: 9 },
      { eq: '∫ p(x, t−τ) f(x, τ) dx', note: 'the same for every τ, because ∫ (L*p) f dx = ∫ p (Lf) dx', after: 11 }] },
];

/**
 * The highlights: at most one per screen, and only on important screens. Always an equation or a
 * statement, never a bare object. The card on that screen carries data-mark="<id>".
 */
export interface Mark { id: string; ch: number; screen: number }
export const MARKS: Mark[] = [
  { id: 'odds', ch: 1, screen: 3 },   // k → k ± 1 and its odds
  { id: 'law', ch: 1, screen: 7 },    // π_s(k) = P(K_s = k)
  { id: 'step', ch: 1, screen: 9 },   // π_{s+1} = π_s P
  { id: 'avg', ch: 1, screen: 13 },   // 𝔼[F(K_s)] = π_s f = π_0 P^s f, the chapter's central result
  { id: 'rates', ch: 2, screen: 7 },  // Q = N (P − I)
  { id: 'agree', ch: 2, screen: 11 }, // π₀e^(tQ) = Σ P(#picks = n) π₀Pⁿ
  { id: 'exact', ch: 2, screen: 14 }, // K_t ~ Binomial(N, ½(1 − e^(−2t)))
  { id: 'ode', ch: 2, screen: 8 },    // dπ/dt = πQ, the central result of chapter 2
  { id: 'sde', ch: 3, screen: 6 },    // dX = −2X dt + dW
  { id: 'fp', ch: 3, screen: 9 },     // ∂p/∂t = ∂/∂x (2x p) + ½ ∂²p/∂x²
  { id: 'normal', ch: 3, screen: 11 }, // X_t ~ Normal(x₀e^(−2t), ¼(1 − e^(−4t)))
  { id: 'ahead', ch: 4, screen: 3 },  // f_s = P^s f
  { id: 'backode', ch: 4, screen: 6 }, // df_τ/dτ = Q f_τ
  { id: 'backx', ch: 4, screen: 8 },   // ∂f/∂τ = L f
];
export const markAt = (ch: number, at: number) => MARKS.find(m => m.ch === ch && m.screen === at + 1);

/** What the shelf holds on chapter `ch`: every earlier chapter's keeps, and this chapter's finished screens. */
export const shelfFor = (ch: number, done: Set<number>) =>
  KEEPS.filter(k => k.ch < ch || (k.ch === ch && done.has(k.screen - 1)));

/** The keeps a screen collects (screen index is 0-based, as in walk.ts). */
export const keepsAt = (ch: number, at: number) => KEEPS.filter(k => k.ch === ch && k.screen === at + 1);
