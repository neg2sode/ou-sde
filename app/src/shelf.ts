// The formula shelf: the definitions and formulae that come back again and again, collected
// beside the whiteboard. We choose them; readers write their own notes on the board.
// What is kept and what is highlighted are separate. Keep the definitions that come back later
// (not every formula: of the expectation formulae, only the central 𝔼[F(K_t)] = π_0 P^t f). Highlight rarely (MARKS).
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
  /** The highlighted card (a Mark id on the same screen) its copy flies from. Without it, the formula just joins the shelf. */
  from?: string;
}

const sup = (s: string | number) => `<sup>${s}</sup>`;
const Kt = `K${sub('t')}`;
const pit = (s: string | number = 't') => `π${sub(s)}`;
const F = '<span class="ffun">F</span>';
const FV = '<b class="fvec">f</b>';

export const KEEPS: Keep[] = [
  { id: 'odds', ch: 1, screen: 3, from: 'odds',
    eq: `k → k + 1 <span class="muted">·</span> (N − k)/N<br>k → k − 1 <span class="muted">·</span> k/N`,
    means: 'the odds of one step from count k',
    more: 'One ball, picked from all N, crosses the line. It is on the right with chance (N − k)/N, so the count goes up; on the left with chance k/N, so it goes down. The odds depend on k alone, not on how the walk got there.' },
  { id: 'kt', ch: 1, screen: 5,
    eq: Kt, means: 'the count on the left after t steps, a random variable',
    more: `${Kt} is 0 at t = 0 in every run. After that, each run gives its own value.` },
  { id: 'law', ch: 1, screen: 7, from: 'law',
    eq: `${pit()}(k) = P(${Kt} = k)`,
    means: `the chance the count is k at step t; ${pit()} lists all 51, in order of k`,
    more: `One number for each count k = 0, …, 50. They add up to 1: every run is somewhere.` },
  { id: 'row', ch: 1, screen: 7,
    eq: `${pit()} = (${pit()}(0), …, ${pit()}(50))`, means: `the distribution of ${Kt} as a row vector`,
    more: `Its 51 entries in order of k, written in a row; some write ${pit()} = Law(${Kt}). At the start, ${pit(0)} = (1.0, .0, …, .0). Its partner is the column vector ${FV} of a function ${F}.` },
  { id: 'pkj', ch: 1, screen: 9,
    eq: `P${sub('kj')} = P(k → j)`, means: 'the matrix of one-step chances: row k = from, column j = to',
    more: `Each row adds up to 1, because from k the step goes somewhere. In row k only two entries are not 0: (N − k)/N in column k + 1, and k/N in column k − 1.` },
  { id: 'evolve', ch: 1, screen: 10,
    eq: `${pit('t+1')} = ${pit()} P<br>${pit()} = ${pit(0)} P${sup('t')}`, means: 'one step is one multiplication by P; t steps are t of them',
    more: `Entry by entry: ${pit('t+1')}(j) = Σ${sub('k')} ${pit()}(k) P${sub('kj')}. Then ${pit(2)} = ${pit(1)}P = (${pit(0)}P)P = ${pit(0)}P${sup(2)}, and so on: the start and t copies of one matrix decide the whole distribution.` },
  { id: 'fvec', ch: 1, screen: 13,
    eq: `${FV} = (${F}(0), …, ${F}(50))ᵀ`, means: `${F}'s values as a column vector, f${sub('k')} = ${F}(k)`,
    more: `${F} is a function: you apply it to a count. ${FV} is a column vector: you multiply by it. For example, ${F}(k) = k${sup(2)} gives ${FV} = (0, 1, 4, 9, …, 2500)ᵀ. Its partner is the row vector ${pit()}.` },
  { id: 'avg', ch: 1, screen: 13, from: 'avg',
    eq: `𝔼[${F}(${Kt})] = ${pit()} ${FV}<br>${'&nbsp;'.repeat(8)} = ${pit(0)} P${sup('t')} ${FV}`, means: 'the start, t steps, and the question, multiplied in order',
    more: `Row times column: Σ${sub('k')} ${pit()}(k) f${sub('k')}, each chance times the value of ${F} there, added up. The chapter's central result.` },
];

/**
 * The highlights: at most one per screen, and only on important screens. Always an equation or a
 * statement, never a bare object. The card on that screen carries data-mark="<id>".
 */
export interface Mark { id: string; ch: number; screen: number }
export const MARKS: Mark[] = [
  { id: 'odds', ch: 1, screen: 3 },   // k → k ± 1 and its odds
  { id: 'law', ch: 1, screen: 7 },    // π_t(k) = P(K_t = k)
  { id: 'step', ch: 1, screen: 9 },   // π_{t+1} = π_t P
  { id: 'avg', ch: 1, screen: 13 },   // 𝔼[F(K_t)] = π_t f = π_0 P^t f, the chapter's central result
];
export const markAt = (ch: number, at: number) => MARKS.find(m => m.ch === ch && m.screen === at + 1);

/** What the shelf holds on chapter `ch`: every earlier chapter's keeps, and this chapter's finished screens. */
export const shelfFor = (ch: number, done: Set<number>) =>
  KEEPS.filter(k => k.ch < ch || (k.ch === ch && done.has(k.screen - 1)));

/** The keeps a screen collects (screen index is 0-based, as in walk.ts). */
export const keepsAt = (ch: number, at: number) => KEEPS.filter(k => k.ch === ch && k.screen === at + 1);
