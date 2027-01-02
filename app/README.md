# The walk: from a Markov chain to Fokker–Planck

An interactive walk, built screen by screen. Vite + TypeScript, no framework.

```sh
npm install
npm run dev        # http://localhost:5173
npm test           # the numbers the screens show, against exact computation
npm run build      # static site in dist/
```

Deployed by GitHub Actions to <https://neg2sode.github.io/ou-sde/> on every push to `main`.

## Chapters and links

Each chapter has its own page, so chapters can be shared one at a time:

- `https://neg2sode.github.io/ou-sde/` is the contents page, one card per published chapter.
- `https://neg2sode.github.io/ou-sde/1/` opens Chapter 1 at its first screen.
- `…/1/#7` opens screen 7. The address follows the reader, so a reload keeps the place and any screen can be linked.
- The last screen's button goes to the next chapter if it's published, otherwise back to the contents.

To publish a new chapter: add its screens to `CHAPTER_SCREENS` in `src/screens.ts`, its title to `src/chapters.ts`, and a page `app/<n>/index.html` (copy `app/1/index.html`, change `data-chapter` and the title). Until it is in `chapters.ts` the page works but nothing links to it. The build picks up every numbered folder.

## Layout

```
index.html         the contents page (colour-scheme metas, pre-paint background, conditional Dark Reader lock)
1/index.html       Chapter 1's page (data-chapter="1"); one folder per chapter
src/
  contents.ts      the contents page: a card per chapter
  chapters.ts      chapter titles and summaries (no screens)
  main.ts          a chapter page's boot: a phone-sized screen gets one card asking for a desktop or an iPad; otherwise it loads walk.ts
  walk.ts          the frame: 1280 × 800 scaled with CSS zoom, chapter menu, progress, sound, whiteboard drawer, Back/Next, snapshots, tap anywhere
  shelf.ts         the formula shelf beside the whiteboard: what is kept (KEEPS), what is highlighted (MARKS), and on which screen
  scene.ts         the balls and the line; the world that carries from screen to screen
  ui.ts            the exact maths (π_s, P, one step; slots, Poisson, Q, π_t; for any N: the settled bars, runs in x, the exact law of the change), the page template, small helpers
  screens0.ts      Chapter 0: image generation, fifty balls rewound, more and more balls, discrete to continuous
  assets/noise/    Chapter 0's recorded runs: one sheet of 51 states per picture, and one pixel's path (paths.json)
  screens.ts       1–4: the model, one step, the pick is chance, let it run; CHAPTER_SCREENS
  screens2.ts      5–9: K_s, its distribution, π_s as a row vector, one step, the matrix P
  screens3.ts      10–13: π₀Pˢ, moments, 𝔼[F(K_s)], F as a column vector f
  screens4.ts      14–16: the mean, the variance, the binomial limit
  screens5.ts      Chapter 2, 1–3: the timescale (opening on Chapter 1's distribution), picks by chance, one slot as a matrix
  screens6.ts      Chapter 2, 4–6: how many picks, how long until the next, one clock per ball
  screens7.ts      Chapter 2, 7–9: the matrix of rates Q, dπ/dt = πQ, one bar as inflow minus outflow
  screens8.ts      Chapter 2, 10–12: e^(tQ), the average over Chapter 1's steps, the mean
  screens9.ts      Chapter 2, 13–16: the variance, the exact binomial, why it stays, side by side
  screens10.ts     Chapter 3, 1–4: the recap, more balls, subtract then rescale, the position x
  screens11.ts     Chapter 3, 5–6: counting the balls, the equation of a path
  screens12.ts     Chapter 3, 7–10: from bars to a curve, one bar again, the equation of the curve, what each term does
  screens13.ts     Chapter 3, 11–13: the whole curve, the curve at rest, side by side
  screens14.ts     Chapter 4, 1–5: the start, Chapter 1 from any start, one question for every start, one step by hand, multiply from either end
  screens15.ts     Chapter 4, 6–12: the equation for the answers, row or column, from Q to L, two equations from one Q, what each term does, they meet anywhere, side by side
  fonts.css, .ts   the fonts, served with the site (assets/fonts/, SIL OFL) and loaded before the first screen
  styles.css       palette tokens and shared pieces
  rewrite.css      the screens' own styles
  sound.ts         WebAudio ticks; mute is remembered
test/              the claims on screen, checked exactly: model (Chapter 1), chapter2, chapter3, generate, rewind and zoom (Chapter 0), shelf
vendor/ink-board/  the owner's ink module (MIT), used by the whiteboard
legacy/            the original walk, kept as reference only (see legacy/README.md)
```

A screen is `{ title, run(ctx) }`. It renders into `ctx.el`, uses `ctx.after / wait / frame` for time (all stopped when the reader leaves), `ctx.tap(fn, hint)` to make the whole screen tappable, and `ctx.nextPrimary(true)` once its point has landed. Next stays hidden until then; the progress dots go anywhere.

A screen told in snapshots calls `ctx.snap(i, total)` first thing in each one (`stages` in `screens4.ts` does it for you). Back, or the left arrow, then returns to the snapshot before: the frame builds the screen again and taps it forward before the next paint, with timers run at once and no motion or sound. So all timing must go through `ctx.after / wait / frame`. Screens where a tap runs a simulation don't call it, and Back leaves them.

## Private notes

`private/`, `handoff/` and `ink-board/` at the project root are gitignored. `private/` holds the owner's private docs: `DARK-MODE.md` (rules every page follows for light and dark) and `DESIGN-NOTES.md` (the guidelines the narrative follows). A chapter in progress has its working plan there too (`CHAPTER-<n>.md`). `checks/` has the browser checks (going back, dragging, screenshots). New private documents go there too.
