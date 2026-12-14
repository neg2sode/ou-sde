// handoff/04-walk-map.md as data: 8 anchors, 79 sub-screens.

export type Side = 'none' | 'F' | 'B' | 'P' | 'both';
export type Kind =
  | 'watch' | 'instrument' | 'maths · forward' | 'maths · backward' | 'ask · think · reveal'
  | 'zoom out' | 'story' | 'level map' | 'aside';

export interface Sub { id: string; kind: Kind; title: string; what: string; min: number; side?: Side }
export interface Anchor { key: string; name: string; chapter: number; where: string; subs: Sub[] }

const s = (id: string, kind: Kind, title: string, what: string, min: number, side?: Side): Sub => ({ id, kind, title, what, min, side });

export const ANCHORS: Anchor[] = [
  { key: 'A', name: 'The problem', chapter: 1, where: 'The problem · one pick at a time', subs: [
    s('A1', 'watch', 'Balls switch urns', 'the opening; the question fades in', 1, 'none'),
    s('A2', 'watch', 'Why k is enough', '32 arrangements fold into 6 counts', 2, 'none'),
    s('A3', 'instrument', 'One pick, as numbers', 'tap a ball: P(k → k±1) = (N − k)/N, k/N', 2, 'P'),
    s('A4', 'maths · forward', 'The whole of P', 'an 11 × 11 table, nonzero only next to the diagonal; rows sum to 1', 2, 'P'),
    s('A5', 'watch', 'One urn, 200 picks', 'k wanders, and keeps being pulled back to the middle', 1, 'none'),
  ] },
  { key: 'B', name: 'The framework', chapter: 1, where: 'The framework · on three coins', subs: [
    s('B1', 'watch', 'One night', 'coins step to neighbouring metals; π₀ → π₀P', 2, 'F'),
    s('B2', 'maths · forward', 'The table P', 'rows are from, columns are to; a row sums to 1', 2, 'P'),
    s('B3', 'instrument', 'Two brackets, one number', 'forward, then backward: 65 both ways', 3, 'both'),
    s('B4', 'maths · forward', 'Why the brackets can move', 'Σᵢ Σⱼ πᵢ Pᵢⱼ fⱼ, summed in either order', 3, 'both'),
    s('B5', 'watch', 'Many nights, forward', 'π₀Pⁿ: the coins move night by night', 2, 'F'),
    s('B6', 'maths · backward', 'Many nights, backward', 'u₃ = f, u₂ = Pu₃, …: prices walk back from the last night', 3, 'B'),
    s('B7', 'maths · forward', 'Backward, though it looks forward', 'in Pⁿf the thing that grows is time remaining', 2, 'B'),
    s('B8', 'watch', 'Shift everything right', 'the mass moves right; worth-from-here moves left', 2, 'both'),
    s('B9', 'maths · forward', 'Rows and columns', 'a row is one coin’s future, a column a price list: the transpose', 2, 'both'),
    s('B10', 'ask · think · reveal', 'Which one sums to 1?', 'a row of P or a column? and what does the other one mean?', 2, 'P'),
    s('B11', 'zoom out', 'Zoom out: the framework', 'the night, the table, both routes, many nights, the shift, rows vs columns: all at once', 2, 'both'),
  ] },
  { key: 'C', name: 'Why it works', chapter: 1, where: 'Why it works · a story', subs: [
    s('C1', 'story', 'Plant, grow, sell, appraise', 'five pages; the seed is priced 4.7', 3, 'both'),
    s('C2', 'maths · forward', 'The story, mapped', 'seed → π₀, season → P, price → f, appraiser → Pf', 1, 'both'),
    s('C3', 'watch', 'Same income every season', 'crowd × worth-from-here, summed, never changes', 2, 'both'),
  ] },
  { key: 'D', name: 'Level 1', chapter: 2, where: 'The urn · discrete time, discrete space', subs: [
    s('D1', 'level map', 'Where we are', 'steps × counts', 1, 'P'),
    s('D2', 'watch', 'The crowd of urns', 'π₀Pⁿ with N = 10', 2, 'F'),
    s('D3', 'maths · forward', 'Inflow − outflow, per pick', 'πₙ₊₁ − πₙ = πₙ(P − I)', 3, 'F'),
    s('D4', 'maths · forward', 'The generator, P − I', 'rows sum to 0, not 1', 2, 'P'),
    s('D5', 'maths · backward', 'Expected change in one pick', '(P − I)f, read row by row', 2, 'B'),
    s('D6', 'maths · backward', 'The mean, pick by pick', 'mₙ₊₁ − N/2 = (1 − 2/N)(mₙ − N/2)', 3, 'B'),
    s('D7', 'instrument', 'The mean crawls', 'grow N: ~N/2 picks to get anywhere', 3, 'B'),
    s('D8', 'aside', 'Odd and even', 'each pick moves k by one, so parity alternates', 1, 'F'),
    s('D9', 'maths · forward', 'The wrong unit of time', 'the crawl grows with N: one pick is too small a tick', 2, 'P'),
    s('D10', 'zoom out', 'Zoom out: Level 1', 'the crowd, inflow − outflow, P − I, the crawling mean, side by side', 2, 'both'),
  ] },
  { key: 'E', name: 'Level 2', chapter: 3, where: 'The urn · a clock per ball', subs: [
    s('E1', 'level map', 'What changes', 'steps → flowing time, same counts', 1, 'P'),
    s('E2', 'instrument', 'Metronome, then rain', 'sound; one settles, one doesn’t', 3, 'F'),
    s('E3', 'maths · forward', 'The memoryless clock', 'G(s + t) = G(s)G(t) ⇒ e^{−λt}; a constant hazard', 4, 'P'),
    s('E4', 'watch', 'What a ticking clock needs', 'a metronome needs the time since the last tick; rain doesn’t', 2, 'P'),
    s('E5', 'maths · forward', 'N clocks, one clock', 'N rate-1 clocks = one rate-N clock; the ringer is a random ball', 3, 'P'),
    s('E6', 'maths · forward', 'From P to Q', 'P(dt) ≈ I + λ(P − I)dt ⇒ Q = λ(P − I) = P′(0)', 4, 'P'),
    s('E7', 'maths · forward', 'The urn’s Q', 'aₖ = N − k, bₖ = k, Qₖₖ = −N', 2, 'P'),
    s('E8', 'ask · think · reveal', 'λ = 1 or λ = N?', 'which one is “each ball at rate 1”?', 3, 'P'),
    s('E9', 'maths · forward', 'Rates compound', 'P(t) = e^{tQ}, like (1 + r dt)^{t/dt} → e^{rt}', 2, 'P'),
    s('E10', 'watch', 'e^{tQ} as a mix of steps', 'Poisson-weighted Pⁿ: the staircase becomes smooth', 3, 'F'),
    s('E11', 'maths · forward', 'dP/dt = PQ = QP', 'split t + dt as “t, then dt” or “dt, then t”', 3, 'P'),
    s('E12', 'watch', 'Inflow − outflow, with a crowd', 'dp/dt = pQ, slot by slot', 3, 'F'),
    s('E13', 'maths · forward', 'The sign of the outflow', 'Qₖₖ is already negative', 2, 'F'),
    s('E14', 'watch', 'The walls go quiet', 'flux across each wall shrinks to zero', 2, 'F'),
    s('E15', 'maths · forward', 'Zero flux → binomial', 'πₖ₊₁/πₖ = (N − k)/(k + 1)', 3, 'F'),
    s('E16', 'maths · forward', 'Why binomial', 'each ball alone is a fair coin', 2, 'F'),
    s('E17', 'zoom out', 'Zoom out: the forward side', 'the 8 screens just seen, laid out as one chain', 2, 'F'),
    s('E18', 'maths · backward', 'Backward: du/dt = Qu', 'worth-from-here, now in continuous time', 2, 'B'),
    s('E19', 'maths · backward', 'The mean, rate 2', 'Qf for f = k: dm/dt = N − 2m', 3, 'B'),
    s('E20', 'maths · backward', 'The variance, N/4', 'Qh for h = k²: dV/dt = −4V + N', 4, 'B'),
    s('E21', 'maths · forward', 'Why the moments close', 'Q maps degree n to ≤ n; the nth relaxes at rate 2n', 3, 'B'),
    s('E22', 'zoom out', 'Zoom out: Level 2', 'the forward chain above, the backward screens below, Q between them', 2, 'both'),
  ] },
  { key: 'F', name: 'More balls', chapter: 4, where: 'The urn · more balls', subs: [
    s('F1', 'instrument', 'Add balls', '10 → 50 → 100 → 400', 3, 'F'),
    s('F2', 'maths · forward', 'What grows, what shrinks', 'variance N/4, width √N/2; steps 1/N', 2, 'F'),
    s('F3', 'ask · think · reveal', 'Divide by what?', '1, √N or N: guess before zooming', 3, 'F'),
  ] },
  { key: 'G', name: 'Level 3', chapter: 4, where: 'The urn · continuous time, continuous space', subs: [
    s('G1', 'level map', 'What changes', 'counts → a line', 1, 'P'),
    s('G2', 'maths · forward', 'Centre and zoom', 'x = (k − N/2)/√N, step h = 1/√N', 2, 'F'),
    s('G3', 'maths · forward', 'Only two numbers survive', 'E[Δk]/dt = a − b, E[(Δk)²]/dt = a + b', 3, 'P'),
    s('G4', 'maths · forward', 'μ and σ²', 'μ = (a − b)h = −2x, σ² = (a + b)h² = 1', 3, 'P'),
    s('G5', 'instrument', 'Why √N', 'pull against jiggle', 3, 'both'),
    s('G6', 'maths · forward', 'Why time needs no rescaling', 'per-ball time already gives N = 1/h² jumps', 2, 'P'),
    s('G7', 'maths · forward', 'An SDE comes out', 'higher moments vanish, so increments are Gaussian: dX = −2X dt + dW', 3, 'P'),
    s('G8', 'watch', 'Many paths', 'one jiggling path, then a cloud of them', 2, 'F'),
    s('G9', 'maths · forward', 'Slope and curvature', 'drift sees f′, jiggle sees f″: the stencil split', 3, 'B'),
    s('G10', 'maths · backward', 'Q → L', 'look ahead with your own rates: coefficients outside', 3, 'B'),
    s('G11', 'maths · forward', 'Qᵀ → L*', 'collect arrivals at their rates: coefficients inside', 4, 'F'),
    s('G12', 'maths · forward', 'Signs', '(−1)^order: drift flips, diffusion keeps its plus', 2, 'both'),
    s('G13', 'watch', 'Flux, in the continuum', 'J = μρ − ½∂ₓ(σ²ρ), ∂ₜρ = −∂ₓJ', 2, 'F'),
    s('G14', 'maths · forward', 'Sums by parts → integrals by parts', 'the grid identity, Taylor-expanded', 3, 'both'),
    s('G15', 'ask · think · reveal', 'The adjoint, closed', '∫ ρ Lf = ∫ (L*ρ) f, for every f ⇒ ∂ₜρ = L*ρ', 4, 'both'),
    s('G16', 'zoom out', 'Zoom out: L and L*', 'the stencils, the signs, by parts and the adjoint, together', 2, 'both'),
    s('G17', 'watch', 'The OU solution', 'mean x₀e^{−2t}, variance ¼(1 − e^{−4t})', 2, 'F'),
    s('G18', 'maths · forward', 'Back to the urn', '¼ in x is N/4 in k', 1, 'F'),
    s('G19', 'zoom out', 'Zoom out: Level 3', 'every Level 3 screen in one view', 2, 'both'),
  ] },
  { key: 'H', name: 'Home', chapter: 5, where: 'Home · the same brackets', subs: [
    s('H1', 'watch', 'Two halves trade places', 'ρ forward, u backward, ∫ ρu stays put', 3, 'both'),
    s('H2', 'maths · forward', 'The kernel as a matrix', 'row index = start (L acts), column = end (L* acts)', 3, 'both'),
    s('H3', 'zoom out', 'Zoom all the way out', 'the section zoom-outs themselves, tiled: the whole walk in one crowded view', 3, 'both'),
    s('H4', 'level map', 'All three levels', 'the table, for keeps', 2, 'both'),
    s('H5', 'story', 'The farmer, one last page', 'the appraiser was doing Kolmogorov all along', 1, 'both'),
    s('H6', 'watch', 'Where the brackets go', 'the sentence that ties it together', 1, 'both'),
  ] },
];

export interface Flat { sub: Sub; anchor: Anchor; ai: number; si: number; index: number }

export const FLAT: Flat[] = ANCHORS.flatMap((anchor, ai) => anchor.subs.map((sub, si) => ({ sub, anchor, ai, si, index: 0 })));
FLAT.forEach((f, i) => { f.index = i; });

export const indexOf = (id: string) => FLAT.findIndex(f => f.sub.id === id);
