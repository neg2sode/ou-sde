# The walk: from a Markov chain to Fokker–Planck

An interactive walk, built screen by screen. Vite + TypeScript, no framework.

```sh
npm install
npm run dev        # http://localhost:5173
npm test           # the numbers the screens show, against the exact π_t = π₀Pᵗ
npm run build      # static site in dist/
```

Deployed by GitHub Actions to <https://neg2sode.github.io/ou-sde/> on every push to `main`.

## Layout

```
index.html         the page: colour-scheme metas, pre-paint background, conditional Dark Reader lock
src/
  main.ts          boot: a phone-sized screen gets one card asking for a desktop or an iPad; otherwise it loads walk.ts
  walk.ts          the frame: 1280 × 800 scaled with CSS zoom, progress, sound, whiteboard drawer, Back/Next, tap anywhere
  scene.ts         the balls and the line; the world that carries from screen to screen
  ui.ts            the exact maths (π_t, P, one step), the page template, small helpers
  screens.ts       1–4: the model, one step, the pick is chance, let it run
  screens2.ts      5–9: K_t, its distribution, π_t as a row vector, one step, the matrix P
  screens3.ts      10–13: π₀Pᵗ, moments, 𝔼[F(K_t)], F as a column vector f
  screens4.ts      14–16: the mean, the variance, the binomial limit
  styles.css       palette tokens and shared pieces
  rewrite.css      the screens' own styles
  sound.ts         WebAudio ticks; mute is remembered
test/model.test.ts the claims on screen, checked exactly
vendor/ink-board/  the owner's ink module (MIT), used by the whiteboard
legacy/            the original walk, kept as reference only (see legacy/README.md)
```

A screen is `{ title, run(ctx) }`. It renders into `ctx.el`, uses `ctx.after / wait / frame` for time (all stopped when the reader leaves), `ctx.tap(fn, hint)` to make the whole screen tappable, and `ctx.nextPrimary(true)` once its point has landed. Next always works.

## Private notes

`private/`, `handoff/` and `ink-board/` at the project root are gitignored. `private/` holds the owner's private docs: `DARK-MODE.md` (rules every page follows for light and dark) and `DESIGN-NOTES.md` (the guidelines the narrative follows). New private documents go there too.
