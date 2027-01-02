# Changelog

Times are UTC+8; most recent first. New entries go at the top.

## 2027-01-02

### 22:15 · Chapter 4: one question, every start
- **A new chapter of 12 screens** at `/ou-sde/4/`, now on the contents page and in the chapter menu.
- **In steps** (1–5): any start instead of one; one question about the end, answered from every start at once, fₛ = Pˢf; one step by hand, fₛ₊₁ = Pfₛ; and the same answer multiplied from either end, where each step π gives back is a step f takes.
- **In continuous time** (6–7): τ is the time back from the end, and df_τ/dτ = Qf_τ; the same Q read by column for π and by row for f, and its transpose.
- **In position** (8–11): with more and more balls Q becomes L = −2x ∂/∂x + ½ ∂²/∂x², so ∂f/∂τ = Lf, the Kolmogorov backward equation; Fokker–Planck is the equation of its partner L*; what each term does to f; and the two meet anywhere, by integrating by parts.
- **Side by side** (12): forward and backward, for Chapters 1, 2 and 3.
- Four formulae join the shelf; three of them are looped.
- New tests check the chapter's claims against exact computation.

### 22:15 · Notation in Chapters 1 and 2
- The entries of a vector of values are written f(k), no longer with k as a subscript; a subscript on a vector is now always a step or a time.
- On the shelf, dX = −2X dt + dW now says what dX is: X at t + dt minus X at t.

## 2026-12-31

### 21:45 · Chapter 3: more and more balls
- **A new chapter of 13 screens** at `/ou-sde/3/`, now on the contents page and in the chapter menu.
- **The scale** (1–4): a recap; the share of balls on the left settles down as N grows, but the spread in balls does not; subtract N/2 and divide by √N, and the spread stays ½ for every N. This is the position Xₜ = (Kₜ − N/2)/√N.
- **One run** (5–6): counting the balls that cross in a short time dt gives the average change −2x dt and the variance dt; with the central limit theorem, dX = −2X dt + dW, the Ornstein–Uhlenbeck process.
- **All runs** (7–10): the bars become a density p(x, t); Chapter 2's in − out for one bar, regrouped, becomes ∂p/∂t = ∂/∂x (2x p) + ½ ∂²p/∂x², the Fokker–Planck equation; what each of its two terms does alone, and both together.
- **Exactly** (11–13): the count is two binomials added up, so the position tends to Normal(x₀e^(−2t), ¼(1 − e^(−4t))); the curve at rest, Normal(0, ¼), from the equation alone; Chapters 2 and 3 side by side.
- Limits that are argued but not proved are named as such on the screens.
- Six formulae join the shelf; three of them are looped.
- New tests check the chapter's claims against exact computation, for up to 5,000 balls.

### 21:45 · Chapter 2: a refresher at the start
- Screen 1 opens on Chapter 1's distribution moving step by step, with its mean marked; then that mean alone, as a curve, before more balls are added. Screen numbers and links are unchanged.

## 2026-12-28

### 00:30 · Chapter 2: from steps to continuous time
- **A new chapter of 16 screens** at `/ou-sde/2/`, now on the contents page and in the chapter menu.
- **Picks at any moment**: why the clock should be t = s/N; time cut into slots, each with a pick or none; the number of picks becomes Poisson, the wait for the next one exponential, and each ball gets its own clock.
- **The equation**: the matrix of rates Q = N(P − I), dπₜ/dt = πₜQ, and one bar as what comes in minus what goes out. Its solution πₜ = π₀e^(tQ) through the Taylor series, then through the slots, and the same answer from averaging Chapter 1 over the number of picks.
- **Exactly**: the mean, the variance, and Kₜ ~ Binomial(N, ½(1 − e^(−2t))) at every time; why it stays at Binomial(N, ½); the two chapters side by side.
- New tests check each of these results against exact computation.

### 00:30 · Back through snapshots, chapter menu, formulae by chapter
- **Back returns to the previous snapshot** on the step-by-step screens of every chapter, and from a screen's first snapshot to the end of the screen before. The left and right arrow keys step the same way.
- **Notation**: s now counts steps (Chapter 1) and t is time (Chapters 0 and 2), with t = s/N.
- **Chapter menu**: "Chapter n" in the top left corner opens the list of chapters.
- **Formulae** are shown one chapter at a time, and some open with a related formula underneath.
- A drag never counts as a tap, and hidden parts of a screen no longer catch the mouse.
- The README covers the formula shelf, snapshots and the tests.

## 2026-12-26

### 16:00 · Smooth text, unhurried taps, loading progress
- **Text changes in order**, in every chapter: the old fades out completely, the words change unseen, the new fades in, and the height glides. Before, the words changed while still more than half visible.
- **Fonts are served with the site** and loaded before the first screen shows, so text no longer jumps from a fallback font. A page whose fonts cannot load still appears, after 2.5 s at most.
- **Quick tapping no longer skips ahead**: a tap counts once the last one's text and motion have landed, a held key counts once, and Chapter 0's animations play to their end before the tap hint appears.
- Chapter 0, screen 1 shows how much of a picture has loaded, on the noise.

### 15:38 · Smoother round buttons
- The ring around the sound, pen and close buttons is drawn as a vector circle. As a thin border it was forced onto whole pixels at the frame's scale, and its top and bottom looked rough.

### 15:36 · Chapter 0: the noise shows at once
- Screen 1 shows each run's recorded starting noise (60 KB) while the full recording (2.5 MB) loads, instead of an empty box. The first picture starts loading before the scripts do, except on phones.
- If a recording fails to load, a tap tries the same one again.

### 15:24 · Chapter 0: where the walk is going
- A new four-screen introduction at `/ou-sde/0/`, meant to be skimmed.
- **How AI generates an image**: four recorded runs of a real model (OpenAI's guided-diffusion, 256 × 256 pixels, 50 steps), from noise to a landscape. The reader drags through the steps; a line follows the brightness of one pixel. A tap starts from different noise.
- **Fifty balls**: 2,000 simulated urns in two clumps melt into one bell; new urns drawn from the bell are run backwards, step by step with the exact chances, and the two clumps come back.
- **More and more balls**: 50, 200, 1,000, 5,000 balls in the same frame, until the path and the bars are continuous; the Ornstein–Uhlenbeck and Fokker–Planck equations appear beside what they describe, and the reader drags through time.
- **From discrete to continuous**: first time, then position; a matrix product, an ordinary and a partial differential equation.
- **Tap anywhere** now includes the top bar, the footer with its hint, and the margins around the frame, in every chapter.
- New tests: the recorded runs, the rewind returning to the two clumps, the bars approaching the Fokker–Planck density, and the density solving the equation.

## 2026-12-16

### 12:06 · Keep the central formula
- 𝔼[F(Kₜ)] = πₜf = π₀Pᵗf (screen 13), the chapter's central result, is now kept on the formula shelf as well as looped; its copy flies to the shelf when the screen is finished.

### 11:57 · Formula shelf, one board per chapter, smoother screen changes
- **One whiteboard per chapter**, scrolled, instead of one per screen: workings stay as the reader moves on. Ink from the old per-screen boards is copied once into the chapter board, in screen order; the old boards are kept.
- **Formula shelf**, beside the board and opened by the same button, headed "Formulae". It keeps the definitions that come back later: the odds, Kₜ, πₜ(k) = P(Kₜ = k), the row πₜ = (πₜ(0), …, πₜ(50)), Pₖⱼ = P(k → j), πₜ₊₁ = πₜP with πₜ = π₀Pᵗ, and the column f. Symbols are plain on the shelf; tapping one opens it with a short explanation and a button to its screen.
- **Highlights**: on a few important screens (3, 7, 9, 13) the key equation gets a hand-drawn loop over a soft band the first time the screen is finished, and keeps it. Keeping and highlighting are separate; at most one loop per screen. When a formula is kept the whiteboard button pulses three times; no badge or count.
- **Screens 7 and 8** are built on πₜ(k) = P(Kₜ = k): both charts have a vertical axis P(Kₜ = k); screen 7 ("A name for the chances") lines the symbolic row up over the numbers, says plainly that πₜ is a row vector, and keeps πₜ = Law(Kₜ) as a small side card.
- **Screen changes rewritten**: the old screen fades out and is removed before the new one is built and slides in, so heavy screens no longer stutter the animation; fast clicks land cleanly.
- A short window (DevTools docked) no longer shows the phone card on a desktop; only narrow screens, or short touch screens, do.
- `resetWalk()` in the browser console forgets progress (finished screens, kept formulae); `resetWalk({ ink: true })` also wipes the boards.
- Tests for the shelf rules (one loop per screen, every loop has its card).

## 2026-12-15

### 04:52 · Whiteboard pens
- Exactly three pens with fixed colours: white, green and amber, the walk's two accents. The colour picker is gone; all three start at the same width (4.5). On light paper each shows as its light-mode twin (near-black, #0B7A6E, #9A6200).
- Every width option is one level thicker: 2.2, 4.5, 9, 16.
- Pen settings are saved under a new key, so the new defaults aren't hidden by settings saved before.

### 04:47 · Next waits; smoother screen changes
- Next is hidden until a screen has shown everything that matters, then appears filled. Screens finished once show it straight away on return. The progress dots still allow skipping.
- Moving between screens: the old screen slips out, then the new one slides in from the direction of travel; the two never overlap.

### 04:32 · One page per chapter
- Each chapter has its own address: `/ou-sde/1/` opens Chapter 1 at its first screen, for sharing chapters one at a time.
- The address names the screen (`/1/#7`), so a reload keeps the place and any screen can be linked.
- The site root is now a contents page with one card per published chapter. The last screen of a chapter leads to the next one, or back to the contents.
- Whiteboards are saved per chapter and screen.

### 04:27 · Phone card
- On a phone-sized screen the walk shows one card asking for a desktop or an iPad. The walk itself loads only on larger screens, and resizing across the threshold switches between the two.

### 04:20 · Chapter one complete; repository and deployment
- The rewrite becomes the main app (`app/index.html`). The original walk is moved to `app/legacy/` as reference only: not built, deployed or tested.
- Old-only styles removed (ink overlay, bracket bar, crowd bars, price tags, zoom tiles, placeholder and phone cards).
- New test suite (`app/test/model.test.ts`): P's rows, π_t = π₀Pᵗ, the worked entries, parity, the mean and variance formulas, the binomial limit.
- Git repository, GitHub Actions build and test, deployment to GitHub Pages.

### 04:10 · Smooth stage swaps
- Tap-to-continue on the mean, variance and binomial screens now crossfades, with heights gliding instead of jumping. Fixes a class-name clash that briefly restyled the text mid-swap.

### 04:05 · Mean, variance, binomial: refinements
- The mean is written 𝔼[Kₜ] throughout (no extra symbol).
- The binomial screen says plainly that higher moments are skipped (the same method works, P keeps (k − N/2)ᵐ within degree m), argues for the binomial from symmetric moves between arrangements, and states that all arrangements equally likely means independent fair coins.

### 03:55 · Screens 14–16: the mean, the variance, the binomial
- 𝔼[K_{t+1}] = (π_t P)f = π_t(Pf), with Pf = (1 − 2/N)f + 𝟏, giving 𝔼[Kₜ] = N/2 (1 − (1 − 2/N)ᵗ).
- Var(Kₜ) = N/4 + (1 − 4/N)ᵗ N(N − 1)/4 − (1 − 2/N)²ᵗ N²/4, from G(k) = (k − N/2)².
- The limits N/2 and N/4 match Binomial(N, ½); a heuristic for why.

### 03:40 · F and f
- The function is a capital F, its column vector a bold lower-case f (f_k = F(k)), defined with an example before any equation uses it.
- Moments are used directly. The "any average" screen gets a prominent panel and seven example functions. The moments screen steps t from 0 to 200 to show the mean approaching 25.

### 03:25 · Screens 10–13: many steps, moments, 𝔼[F(Kₜ)], the column vector
- π_t = π₀Pᵗ; why moments; 𝔼[F(Kₜ)] = Σₖ F(k) π_t(k); 𝔼[F(Kₜ)] = π_t f = π₀Pᵗ f.
- Matrix tables separate indices (labels) from entries (values).

### 03:05 · The matrix P, explained before it is used
- Each step is a matrix multiplication: why (weighted sums with fixed weights), building P row by row, P_kj = P(k → j) with direction shown on the matrix, a worked check of one entry, and the direction of time from π_t to π_{t+1}.

### 02:55 · Notation and definitions
- Kₜ for the count at step t; π_t = Law(Kₜ), called a row vector; π_t(k) = P(Kₜ = k). Probabilities printed as 1.0, .0, .181. Each new symbol arrives in a definition card.

### 02:50 · Screens 5–9: from one run to the distribution
- Kₜ as a random variable; its distribution at a fixed step (discrete, with the even/odd gaps); the distribution as a row vector; one step for the whole row; the matrix P.
- Pages follow the owner's dark-mode rules: colour-scheme metas, pre-paint background, conditional Dark Reader lock, no hard-coded colours outside the palette.

### 02:20 · Opening refined
- Title "Let's consider this model:"; k, N − k and N named prominently; each pick chooses a side, by chance.
- Plain language throughout; no narration of what the picture already shows.

### 01:45 · Tap anywhere, whiteboard, meaning over narration
- Tap anywhere (or Space) advances the animation; no labelled step buttons.
- Writing moves to a whiteboard drawer beside the presentation, one per screen.
- The page is scaled with CSS zoom instead of a transform.

### 01:05 · The rewrite begins
- A new opening, four screens: the model (50 balls, a line, one random pick per step), tapping through single steps, why a step is chance, then letting it run to see the count settle near 25.

## 2026-12-14

### The original walk
- The first build from the design handoff: the shell, the ten anchor screens, and Chapter 3 (continuous time) in full. Later judged to tell the story the wrong way and archived in `app/legacy/`.
