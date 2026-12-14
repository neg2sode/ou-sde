# The original walk (reference only)

This is the first build of the walk, made from the design handoff on 2026-12-14. The narrative was later judged to be off and rewritten from the ground up (`../src/`). This copy is kept **only as context** for building what comes next. It is not built, deployed or tested.

What is still worth reading:

- `src/walkmap.ts`: the original flow, 8 anchors and 79 sub-screens, as data. It's the map of what the walk was meant to cover (levels 1–3, the coins, the farmer story, Fokker–Planck and Kolmogorov).
- `src/screens/level2a.ts`, `level2b.ts`: continuous time: the memoryless clock, N clocks as one, Q = N(P − I), e^{tQ}, the crowd forward and the prices backward.
- `src/screens/zoom.ts`: the zoom-out over a finished run of screens.
- `src/screens/anchors.ts`: the coins, the farmer story, metronome against rain.
- `src/lib/math.ts` and `test/math.test.ts`: the exact numbers those screens show (coins, Q, e^{tQ}, the OU limit).
- `src/shell.ts`: the ink-over-the-page layer (since replaced by the whiteboard drawer) and the bracket bar.

`src/styles.css` and `src/sound.ts` are snapshots from the time of archiving, so the folder stays self-contained.
