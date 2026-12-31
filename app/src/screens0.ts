// Chapter 0, why this walk: an image generator removes noise in small steps; a crowd of urns mixes and is
// run backwards the same way; with more and more balls it becomes the Ornstein–Uhlenbeck process, and the
// crowd's density follows the Fokker–Planck equation.
// The equations are shown as the destination, not derived. Later chapters earn them.
import type { RScreen, RCtx } from './walk';
import { tpl, say, sub, stepDist, P } from './ui';
import { N } from './scene';
import paths from './assets/noise/paths.json';

const show = (ctx: RCtx, sel: string) => ctx.el.querySelector(sel)?.classList.remove('hide');
const OU = `dX = −2X dt + dW`;
const FP = `∂p/∂t = ∂/∂x (2x p) + ½ ∂²p/∂x²`;

/** Standard normal, Box–Muller. */
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

/** The Ornstein–Uhlenbeck density from x0 at time s: mean x0·e^(−2s), variance (1 − e^(−4s))/4. */
export const ouMean = (x0: number, s: number) => x0 * Math.exp(-2 * s);
export const ouVar = (s: number) => (1 - Math.exp(-4 * s)) / 4;
export const normal = (x: number, m: number, v: number) => Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v);

const svgPath = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');

// ---------- 1 · how AI generates an image ----------
// Four recorded runs of a real model (OpenAI's guided-diffusion, 256 × 256 pixels, 50 steps). Each sheet
// holds the 51 states, 8 to a row: pure noise, then the picture after each step. `path` is one pixel's
// brightness (the mean of its red, green and blue) at every state, from the raw values: −1 black, 1 white.
export const RUNS: { name: string; pixel: number[]; path: number[] }[] = paths;
export const GEN_STEPS = 50;
const SHEETS = [
  new URL('./assets/noise/lakeside.avif', import.meta.url).href,
  new URL('./assets/noise/cliff.avif', import.meta.url).href,
  new URL('./assets/noise/stream.avif', import.meta.url).href,
  new URL('./assets/noise/volcano.avif', import.meta.url).href,
];
// Each run's starting noise on its own: small, so it shows at once while the sheet (2.5 MB) loads.
const STARTS = [
  new URL('./assets/noise/lakeside-start.avif', import.meta.url).href,
  new URL('./assets/noise/cliff-start.avif', import.meta.url).href,
  new URL('./assets/noise/stream-start.avif', import.meta.url).href,
  new URL('./assets/noise/volcano-start.avif', import.meta.url).href,
];
const PX = 256, PER_ROW = 8;
// Little can be seen in the first twenty steps, so they get less of the slider than the rest.
const WARP = 1.6;
export const posOf = (step: number) => (step / GEN_STEPS) ** WARP;
export const stepAt = (pos: number) => Math.round(GEN_STEPS * Math.min(1, Math.max(0, pos)) ** (1 / WARP));

/** Loads each picture once, keeping count of how much has arrived (0 to 1); a failed one is tried again
 *  the next time it is asked for. */
function loader(urls: string[]) {
  const got: (Promise<HTMLImageElement> | undefined)[] = [], part = urls.map(() => 0);
  const load = async (i: number) => {
    part[i] = 0;
    try {
      const res = await fetch(urls[i]);
      if (!res.ok || !res.body) throw new Error(`${res.status} ${urls[i]}`);
      const total = Number(res.headers.get('content-length')), reader = res.body.getReader(), chunks: BlobPart[] = [];
      for (let n = 0; ;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        n += value.length;
        if (total) part[i] = Math.min(1, n / total);
      }
      const im = new Image(), url = URL.createObjectURL(new Blob(chunks, { type: 'image/avif' }));
      im.src = url;
      try { await im.decode(); } finally { URL.revokeObjectURL(url); }
      return im;
    } catch (e) { got[i] = undefined; throw e; }
  };
  return { get: (i: number) => got[i] ??= load(i), part };
}
const sheets = loader(SHEETS), starts = loader(STARTS);

const Z1: RScreen = {
  title: 'How AI generates an image',
  run(ctx) {
    const SIDE = 420, W = 600, H = 372, PL = 64, PR = 16, PT = 16, PB = 46, YM = 1.6;
    const X = (step: number) => PL + (W - PL - PR) * posOf(step);
    const Y = (v: number) => PT + (H - PT - PB) * (YM - v) / (2 * YM);
    ctx.el.innerHTML = tpl('How AI generates an image: it starts from random noise and removes it in small steps.', `
      <div class="col center gen ch0">
        <div class="gen-row">
          <div class="gen-img" style="width:${SIDE}px;height:${SIDE}px">
            <canvas width="${PX}" height="${PX}" role="img" aria-label="The picture at the chosen step"></canvas>
            <svg viewBox="0 0 ${PX} ${PX}" aria-hidden="true"><circle class="halo" r="5"/><circle class="ringed" r="5"/></svg>
            <div class="gen-load fade hide" role="status"><div><span>Loading the steps</span><span class="mono pc"></span></div><i><u></u></i></div>
          </div>
          <div class="gen-side">
            <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart" aria-hidden="true">
              <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${H - PB}"/>
              ${[[1, 'white'], [-1, 'black']].map(([v, t]) => `<line class="mid" x1="${PL}" x2="${W - PR}" y1="${Y(v as number)}" y2="${Y(v as number)}"/><text class="tk" x="${PL - 10}" y="${Y(v as number) + 4}" text-anchor="end">${t}</text>`).join('')}
              ${[0, 20, 30, 40, 50].map(v => `<text class="tk" x="${X(v)}" y="${H - PB + 22}" text-anchor="middle">${v}</text>`).join('')}
              <text class="tk" x="${(PL + W - PR) / 2}" y="${H - 4}" text-anchor="middle">step</text>
              <text class="tk dlab" x="${PL + 10}" y="${PT + 6}">brightness of the ringed pixel</text>
              <path class="path seen"/><path class="path now"/>
              <line class="cursor" y1="${PT}" y2="${H - PB}"/><circle class="here-dot" r="5"/>
            </svg>
            <input class="gen-slider" type="range" min="0" max="1000" value="0" disabled aria-label="Step, from noise to picture" style="margin-left:${PL - 8}px;width:${W - PL - PR + 16}px">
          </div>
        </div>
        <p class="caption gen-say fade"></p>
        <p class="small muted gen-note">Recorded from a real model, OpenAI’s guided-diffusion (2021): 256 × 256 pixels, 50 steps.</p>
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    const g2 = q<HTMLCanvasElement>('canvas').getContext('2d')!, slider = q<HTMLInputElement>('.gen-slider');
    const now = q('.path.now'), seen = q('.path.seen'), cursor = q('.cursor'), dot = q('.here-dot');
    let run = 0, img: HTMLImageElement | null = null, step = -1, far = 0, playing = 0, dragged = false;

    const line = (n: number) => svgPath(RUNS[run].path.slice(0, n + 1).map((v, i) => [X(i), Y(v)] as [number, number]));
    function at(n: number, moveSlider = true) {
      if (moveSlider) slider.value = String(Math.round(1000 * posOf(n)));
      if (n === step || !img) return;
      step = n;
      far = Math.max(far, n);
      g2.drawImage(img, (n % PER_ROW) * PX, Math.floor(n / PER_ROW) * PX, PX, PX, 0, 0, PX, PX);
      mark(n);
    }
    function mark(n: number) {
      now.setAttribute('d', line(n));
      seen.setAttribute('d', line(far));
      cursor.setAttribute('x1', String(X(n))); cursor.setAttribute('x2', String(X(n)));
      dot.setAttribute('cx', String(X(n))); dot.setAttribute('cy', String(Y(RUNS[run].path[n])));
      slider.setAttribute('aria-valuetext', `step ${n} of ${GEN_STEPS}`);
      if (n === GEN_STEPS) ctx.nextPrimary(true);
    }
    /** Taps count only once the run has been seen, or the reader has taken hold of the slider. */
    let armed = false;
    function arm(hint: string) { if (!armed) { armed = true; ctx.tap(onTap, hint); } }
    function disarm() { armed = false; ctx.tap(null); }
    const AGAIN = 'Tap anywhere to start from different noise';
    function play() {
      const id = ++playing, t0 = performance.now(), hold = 700, dur = 5200;
      ctx.frame(t => {
        if (id !== playing) return false;
        const f = Math.min(1, Math.max(0, (t - t0 - hold) / dur));
        at(stepAt(f), false);
        slider.value = String(Math.round(1000 * f));
        if (f >= 1) arm(AGAIN);
        return f < 1;
      });
    }
    /** Turn to run i, at its starting noise. */
    function reset(i: number) {
      run = i; img = null; step = -1; far = 0;
      ctx.el.querySelectorAll('.gen-img circle').forEach(c => { c.setAttribute('cx', String(RUNS[i].pixel[0] + 0.5)); c.setAttribute('cy', String(RUNS[i].pixel[1] + 0.5)); });
      slider.value = '0';
      slider.disabled = true;
      mark(0);
    }
    const loadEl = q<HTMLElement>('.gen-load'), DRAG = 'Drag to see the steps. The line follows one pixel.';
    /** While the steps of run i are on their way, show how much has arrived (not for a wait too short to notice). */
    function loading(i: number, id: number) {
      const t0 = performance.now();
      ctx.frame(now => {
        if (id !== playing || img) { loadEl.classList.add('hide'); return false; }
        const f = sheets.part[i];
        loadEl.querySelector('.pc')!.textContent = f ? `${Math.floor(100 * f)}%` : '';
        loadEl.querySelector('u')!.style.transform = `scaleX(${f})`;
        if (now - t0 > 250) loadEl.classList.remove('hide');
      });
    }
    async function open(i: number) {
      const id = ++playing;
      let next: HTMLImageElement | undefined;
      disarm();
      slider.disabled = true;
      void starts.get(i).then(im => {
        if (next || !ctx.alive() || id !== playing) return;
        reset(i);
        g2.drawImage(im, 0, 0);
        loading(i, id);
      }).catch(() => {});
      try { next = await sheets.get(i); } catch {
        if (!ctx.alive() || id !== playing) return;
        playing++;                       // the indicator goes
        run = i; img = null;             // a tap tries this one again
        say(ctx, q<HTMLElement>('.gen-say'), 'The steps did not load. Check the connection, then tap to try again.');
        ctx.nextPrimary(true);
        arm('Tap anywhere to try again');
        return;
      }
      if (!ctx.alive() || id !== playing) return;
      say(ctx, q<HTMLElement>('.gen-say'), DRAG);
      reset(i);
      img = next;
      slider.disabled = false;
      at(0);
      if (ctx.reduced) { ctx.nextPrimary(true); arm(AGAIN); } else play();
      const after = (i + 1) % SHEETS.length;   // so the next tap answers at once
      void starts.get(after).catch(() => {});
      void sheets.get(after).catch(() => {});
    }
    function onTap() { if (!dragged) void open(img ? (run + 1) % SHEETS.length : run); }
    // Dragging takes over from the playback. A drag that ends off the slider must not count as a tap.
    slider.addEventListener('pointerdown', () => { playing++; dragged = true; arm(AGAIN); });
    const release = () => setTimeout(() => { dragged = false; }, 0);
    addEventListener('pointerup', release); addEventListener('pointercancel', release);
    ctx.onLeave(() => { playing++; removeEventListener('pointerup', release); removeEventListener('pointercancel', release); });
    slider.addEventListener('input', () => { playing++; at(stepAt(Number(slider.value) / 1000), false); });
    // On the slider the arrows move by one step, not to another screen.
    slider.addEventListener('keydown', e => {
      const to = { ArrowRight: step + 1, ArrowUp: step + 1, ArrowLeft: step - 1, ArrowDown: step - 1, Home: 0, End: GEN_STEPS }[e.key];
      if (to === undefined) return;
      e.preventDefault(); e.stopPropagation();
      playing++;
      arm(AGAIN);
      at(Math.min(GEN_STEPS, Math.max(0, to)));
    });
    say(ctx, q<HTMLElement>('.gen-say'), DRAG);
    void open(0);
  },
};

// ---------- 2 · fifty balls, mixed and rewound ----------
export const MIX_STEPS = 100;
/** The urns start in two clumps, around 10 and around 40 balls on the left. */
export function twoClumps(): number[] {
  const p = new Array<number>(N + 1).fill(0);
  for (const c of [10, 40]) [1, 4, 6, 4, 1].forEach((w, i) => { p[c - 2 + i] += w / 32; });
  return p;
}
export function mixDists(): number[][] {
  const out = [twoClumps()];
  for (let t = 1; t <= MIX_STEPS; t++) out.push(stepDist(out[t - 1]));
  return out;
}
/** Bayes: the chance that an urn with j on the left now had j − 1 one step before, when the urns were spread as `before`. */
export function cameFromBelow(before: number[], j: number): number {
  const lo = j > 0 ? before[j - 1] * P(j - 1, j) : 0, hi = j < N ? before[j + 1] * P(j + 1, j) : 0;
  return lo + hi ? lo / (lo + hi) : j > 0 ? 1 : 0;
}
const draw = (p: number[]) => { let u = Math.random(), k = 0; while (k < p.length - 1 && (u -= p[k]) > 0) k++; return k; };

const Z2: RScreen = {
  title: 'Fifty balls',
  run(ctx) {
    const URNS = 2000, W = 640, H = 390, PL = 20, PR = 12, PT = 30, PB = 52, PMAX = 0.2;
    const UW = 320, UH = 128;
    const pis = mixDists();
    const X = (k: number) => PL + (W - PL - PR) * (k + 0.5) / (N + 1);
    const BW = (W - PL - PR) / (N + 1);
    // Runs are stored by step, so a run made backwards reads the same way: r[t] is the count at step t.
    const forward = () => Array.from({ length: URNS }, () => {
      const r = [draw(pis[0])];
      for (let t = 0; t < MIX_STEPS; t++) r.push(r[t] + (Math.random() < (N - r[t]) / N ? 1 : -1));
      return r;
    });
    // New urns, each drawn from the bell and run backwards.
    const backward = () => Array.from({ length: URNS }, () => {
      const r = new Array<number>(MIX_STEPS + 1);
      r[MIX_STEPS] = draw(pis[MIX_STEPS]);
      for (let t = MIX_STEPS; t > 0; t--) r[t - 1] = r[t] + (Math.random() < cameFromBelow(pis[t - 1], r[t]) ? -1 : 1);
      return r;
    });
    // A ball has one place on each side; crossing moves it from one to the other.
    const place = (i: number, left: boolean): [number, number] => {
      const x = 14 + (i % 10) * 14.4 + (Math.floor(i / 10) % 2) * 5, y = 16 + Math.floor(i / 10) * 24;
      return [left ? x : UW - x, y];
    };
    const urnSvg = (u: number) => `
      <div class="mix-urn"><svg width="${UW}" height="${UH}" viewBox="0 0 ${UW} ${UH}" aria-hidden="true">
        <line class="divider" x1="${UW / 2}" x2="${UW / 2}" y1="4" y2="${UH - 4}"/>
        ${Array.from({ length: N }, () => '<circle class="ball" r="5.5"/>').join('')}</svg>
        <div class="small muted"><b class="mono mix-k"></b> on the left<span class="mix-key k${u}"></span></div></div>`;
    ctx.el.innerHTML = tpl('The same idea with fifty balls: random moves mix them up, and the mixing can be run backwards.', `
      <div class="col center mix balanced ch0">
        <div class="mix-row">
          <div class="mix-urns">${urnSvg(0)}${urnSvg(1)}</div>
          <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart" aria-hidden="true">
            <g class="bars"></g>
            <line class="ax" x1="${PL}" x2="${W - PR}" y1="${H - PB}" y2="${H - PB}"/>
            ${[0, 10, 25, 40, 50].map(k => `<text class="tk" x="${X(k)}" y="${H - PB + 30}" text-anchor="middle">${k}</text>`).join('')}
            <text class="tk" x="${(PL + W - PR) / 2}" y="${H - 4}" text-anchor="middle">balls on the left</text>
            <text class="tk dlab" x="${PL}" y="14">${URNS.toLocaleString('en')} urns like these</text>
            <text class="tk" x="${W - PR}" y="14" text-anchor="end">step <tspan class="mix-t">0</tspan></text>
            <path class="mix-mark k0" d="M0,3l6,10h-12z"/><path class="mix-mark k1" d="M0,3l6,10h-12z"/>
          </svg>
        </div>
        <p class="caption say fade"></p>
        <p class="small muted gen-note mix-note fade hide">Each step back is chosen by looking at how the urns were spread one step earlier. For pictures, that is what the AI has to learn.</p>
      </div>`);
    const sayEl = ctx.el.querySelector<HTMLElement>('.say')!, tEl = ctx.el.querySelector('.mix-t')!;
    const bars = ctx.el.querySelector('.bars')!;
    bars.innerHTML = Array.from({ length: N + 1 }, (_, k) => `<rect class="hbar" x="${X(k) - BW / 2 + 0.75}" width="${BW - 1.5}" y="${H - PB}" height="0"/>`).join('');
    const rects = Array.from(bars.children), marks = Array.from(ctx.el.querySelectorAll('.mix-mark'));
    const urns = Array.from(ctx.el.querySelectorAll('.mix-urn')).map(el => ({
      balls: Array.from(el.querySelectorAll<SVGCircleElement>('.ball')), left: new Array<boolean>(N).fill(false), k: 0, label: el.querySelector('.mix-k')!,
    }));
    function setBall(u: number, i: number, left: boolean) {
      const [x, y] = place(i, left);
      urns[u].left[i] = left;
      urns[u].balls[i].style.transform = `translate(${x}px, ${y}px)`;
    }
    function setUrn(u: number, k: number) {
      const urn = urns[u];
      while (urn.k !== k) {
        const from = urn.k > k, can = urn.left.flatMap((l, i) => (l === from ? [i] : []));
        setBall(u, can[Math.floor(Math.random() * can.length)], !from);
        urn.k += from ? -1 : 1;
      }
      urn.label.textContent = String(k);
      marks[u].setAttribute('transform', `translate(${X(k)}, ${H - PB})`);
    }
    urns.forEach((_, u) => { for (let i = 0; i < N; i++) setBall(u, i, false); });

    let runs = forward(), shown: number[][] = [], t = -1;
    /** The two urns drawn: one for each clump, keeping the counts on screen where that is possible. */
    function choose(at: number) {
      shown = [0, 1].map(u => {
        const side = runs.filter(r => (r[0] < N / 2) === (u === 0));
        return side.find(r => r[at] === urns[u].k) ?? side[0] ?? runs[u];
      });
    }
    function show_(n: number) {
      if (n === t) return;
      t = n;
      const c = new Array<number>(N + 1).fill(0);
      for (const r of runs) c[r[n]]++;
      rects.forEach((r, k) => { const h = (H - PT - PB) * Math.min(1, c[k] / URNS / PMAX); r.setAttribute('y', String(H - PB - h)); r.setAttribute('height', String(h)); });
      shown.forEach((r, u) => setUrn(u, r[n]));
      tEl.textContent = String(n);
    }
    let playing = 0;
    function play(back: boolean, done: () => void) {
      const id = ++playing, t0 = performance.now(), dur = ctx.reduced ? 0 : 4600;
      ctx.frame(now => {
        if (id !== playing) return false;
        // slow near the clumps, where single moves can be followed
        const f = dur ? Math.min(1, Math.max(0, now - t0) / dur) : 1, u = back ? 1 - f : f;
        if (f >= 1) { show_(back ? 0 : MIX_STEPS); done(); return false; }
        show_(Math.round(MIX_STEPS * u ** 1.7));
      });
    }
    function melt(wait: number) {
      runs = forward(); choose(0); t = -1; show_(0);
      ctx.el.querySelector('.mix-note')!.classList.add('hide');
      say(ctx, sayEl, 'At every step, one ball picked at random crosses to the other side. The two clumps of urns melt into one.');
      ctx.after(wait, () => play(false, () => ctx.tap(tap, 'Tap anywhere to run it backwards')));
    }
    function rewind() {
      runs = backward(); choose(MIX_STEPS); t = -1; show_(MIX_STEPS);
      say(ctx, sayEl, 'New urns, taken from the single clump and run backwards: the two clumps come back.');
      show(ctx, '.mix-note');
      play(true, () => { ctx.nextPrimary(true); ctx.tap(tap, 'Tap anywhere to see it again'); });
    }
    let mixed = false;
    function tap() {
      ctx.tap(null);       // a run always plays to its end
      mixed = !mixed;
      if (mixed) rewind(); else melt(500);
    }
    melt(ctx.reduced ? 0 : 1100);
  },
};

// ---------- 3 · more and more balls ----------
// Position x = (k − N/2)/√N and time t = s/N, so the picture keeps its size as N grows. The two clumps
// of screen 2 (10 and 40 of 50 balls, spread by 1 ball) sit at x = ±15/√50 with spread 1/√50.
export const CLUMP = 15 / Math.sqrt(50), CLUMP_SD = 1 / Math.sqrt(50);
/** The limiting density at time s, from the two clumps. */
export function meltDensity(x: number, s: number): number {
  const v = ouVar(s) + CLUMP_SD ** 2 * Math.exp(-4 * s);
  return (normal(x, ouMean(-CLUMP, s), v) + normal(x, ouMean(CLUMP, s), v)) / 2;
}
/** The exact distribution for n balls after `steps` steps, as bars [x, density]. */
export function meltBars(n: number, steps: number): [number, number][] {
  const r = Math.sqrt(n);
  let p = Array.from({ length: n + 1 }, (_, k) => meltDensity((k - n / 2) / r, 0));
  const tot = p.reduce((a, b) => a + b, 0);
  p = p.map(v => v / tot);
  const lo = Math.max(0, Math.floor(n / 2 - 3.6 * r)), hi = Math.min(n, Math.ceil(n / 2 + 3.6 * r));
  for (let t = 0; t < steps; t++) {
    const q = new Array<number>(n + 1).fill(0);
    for (let k = lo; k <= hi; k++) { if (k < n) q[k + 1] += p[k] * (n - k) / n; if (k > 0) q[k - 1] += p[k] * k / n; }
    p = q;
  }
  return p.map((v, k): [number, number] => [(k - n / 2) / r, v * r]).slice(lo, hi + 1);
}
const SIZES = [50, 200, 1000, 5000], FINE = 5000;
/** The normal distribution function (Abramowitz–Stegun 7.1.26). */
function Phi(z: number) {
  const a = Math.abs(z) / Math.SQRT2, u = 1 / (1 + 0.3275911 * a);
  const e = 1 - ((((1.061405429 * u - 1.453152027) * u + 1.421413741) * u - 0.284496736) * u + 0.254829592) * u * Math.exp(-a * a);
  return z >= 0 ? (1 + e) / 2 : (1 - e) / 2;
}
/** One urn of n balls from the upper clump. `noise` holds FINE normal draws per unit of time. Urns of every size
 *  use the same draws, so their paths resemble each other; each still follows the urn rule exactly. */
export function urnFrom(noise: number[], n: number): number[] {
  const m = FINE / n, r = Math.sqrt(n);
  let k = Math.round(n / 2 + CLUMP * r);
  const out = [(k - n / 2) / r];
  for (let i = 0; i + m <= noise.length; i += m) {
    let z = 0;
    for (let j = 0; j < m; j++) z += noise[i + j];
    k += Phi(z / Math.sqrt(m)) > k / n ? 1 : -1;     // up with chance (n − k)/n
    out.push((k - n / 2) / r);
  }
  return out;
}

const Z3: RScreen = {
  title: 'More and more balls',
  run(ctx) {
    const S = 2, S0 = 0.3, XM = 2.9, H = 330, PT = 26, PB = 40;
    const W = 700, PL = 58, PR = 10, DW = 400, DL = 12, DMAX = 1.5;
    const X = (s: number) => PL + (W - PL - PR) * s / S;
    const Y = (x: number) => PT + (H - PT - PB) * (XM - x) / (2 * XM);
    const D = (d: number) => DL + (DW - DL - 10) * Math.min(d, DMAX) / DMAX;
    const YT = [-CLUMP, 0, CLUMP];
    ctx.el.innerHTML = tpl('With more and more balls, the steps become a continuous process.', `
      <div class="col center lim ch0">
        <div class="lim-n mono"></div>
        <div class="lim-row">
          <div class="lim-col">
            <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart" aria-hidden="true">
              <line class="mid" x1="${PL}" x2="${W - PR}" y1="${Y(0)}" y2="${Y(0)}"/>
              <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${H - PB}"/><line class="ax" x1="${PL}" x2="${W - PR}" y1="${H - PB}" y2="${H - PB}"/>
              ${YT.map((v, i) => `<text class="tk ky" data-i="${i}" x="${PL - 8}" y="${Y(v) + 4}" text-anchor="end"></text>`).join('')}
              ${[0, 1, 2].map(v => `<text class="tk kx" data-s="${v}" x="${X(v)}" y="${H - PB + 18}" text-anchor="${v === 2 ? 'end' : 'middle'}"></text>`).join('')}
              <text class="tk" x="${(PL + W - PR) / 2 + 80}" y="${H - PB + 18}" text-anchor="middle">steps</text>
              <text class="tk dlab" x="${PL}" y="14">one urn: balls on the left</text>
              <g class="paths"></g>
              <line class="cursor" y1="${PT}" y2="${H - PB}"/><circle class="here-dot" r="4.5"/>
            </svg>
            <input class="gen-slider" type="range" min="0" max="1000" value="${1000 * S0 / S}" disabled aria-label="Time" style="margin-left:${PL - 8}px;width:${W - PL - PR + 16}px">
            <div class="lim-eq fade hide"><div class="eq">${OU}</div><div class="small"><b>Ornstein–Uhlenbeck process</b>: the path of one urn</div></div>
          </div>
          <div class="lim-col">
            <svg width="${DW}" height="${H}" viewBox="0 0 ${DW} ${H}" class="chart dens" aria-hidden="true">
              <line class="ax" x1="${DL}" x2="${DL}" y1="${PT}" y2="${H - PB}"/>
              <text class="tk dlab" x="${DL}" y="14">all urns, at that moment</text>
              <g class="bars"></g><path class="fillcurve fade hide"/><path class="curve fade hide"/>
            </svg>
            <div class="lim-gap"></div>
            <div class="lim-eq fade hide"><div class="eq">${FP}</div><div class="small"><b>Fokker–Planck equation</b>: the density of all urns</div></div>
          </div>
        </div>
        <p class="caption say fade"></p>
        <p class="small muted gen-note lim-note fade hide">X: balls from the middle, in units of √N. t: time, in units of N steps. Both equations are derived later in the walk.</p>
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    const sayEl = q<HTMLElement>('.say'), slider = q<HTMLInputElement>('.gen-slider'), nEl = q('.lim-n');
    const paths_ = q('.paths'), bars = q('.dens .bars'), cursor = q('.cursor'), dot = q('.here-dot');
    let path: number[] = [], n = SIZES[0], id = 0, dragged = false;

    const time = (s: number) => {
      cursor.setAttribute('x1', String(X(s))); cursor.setAttribute('x2', String(X(s)));
      dot.setAttribute('cx', String(X(s))); dot.setAttribute('cy', String(Y(path[Math.round(s * n)])));
    };
    function curve(s: number) {
      const pts: [number, number][] = [];
      for (let x = -XM; x <= XM + 1e-9; x += 0.02) pts.push([D(meltDensity(x, s)), Y(x)]);
      q('.curve').setAttribute('d', svgPath(pts));
      q('.fillcurve').setAttribute('d', `${svgPath(pts)}L${DL},${Y(XM)}L${DL},${Y(-XM)}Z`);
    }
    function size(i: number, noise: number[]) {
      n = SIZES[i];
      path = urnFrom(noise, n);
      // Few balls: draw each step as a flat piece and a jump. Many: the jumps are too small to see.
      const pts = path.flatMap((x, j): [number, number][] => (n <= 200 && j ? [[X(j / n), Y(path[j - 1])], [X(j / n), Y(x)]] : [[X(j / n), Y(x)]]));
      const swap = (g: Element, html: string) => {
        g.querySelectorAll('.lay').forEach(o => { o.classList.add('hide'); ctx.after(ctx.reduced ? 0 : 700, () => o.remove()); });
        g.insertAdjacentHTML('beforeend', `<g class="lay hide">${html}</g>`);
        const lay = g.lastElementChild!;
        void (lay as SVGGElement).getBoundingClientRect();
        lay.classList.remove('hide');
      };
      swap(paths_, `<path class="path" d="${svgPath(pts)}"/>`);
      const h = Y(0) - Y(1 / Math.sqrt(n)), gap = Math.min(1.5, h * 0.2);
      swap(bars, meltBars(n, Math.round(S0 * n)).filter(([x, d]) => Math.abs(x) <= XM && d > 1e-4)
        .map(([x, d]) => `<rect class="hbar" x="${DL}" y="${(Y(x) - h / 2 + gap / 2).toFixed(2)}" width="${(D(d) - DL).toFixed(2)}" height="${(h - gap).toFixed(2)}"/>`).join(''));
      nEl.innerHTML = `<b>${n.toLocaleString('en')}</b> balls`;
      ctx.el.querySelectorAll<SVGTextElement>('.ky').forEach(t => { t.textContent = Math.round(n / 2 + YT[Number(t.dataset.i)] * Math.sqrt(n)).toLocaleString('en'); });
      ctx.el.querySelectorAll<SVGTextElement>('.kx').forEach(t => { t.textContent = (Number(t.dataset.s) * n).toLocaleString('en'); });
      time(S0);
      ctx.sound.tick();
    }
    function zoom() {
      ctx.tap(null);       // the zoom always plays to its end
      const me = ++id, noise = Array.from({ length: FINE * S }, gauss);
      slider.disabled = true;
      slider.value = String(1000 * S0 / S);
      ctx.el.querySelectorAll('.curve, .fillcurve, .lim-eq, .lim-note').forEach(e => e.classList.add('hide'));
      bars.classList.remove('hide');
      say(ctx, sayEl, 'More balls means smaller and more frequent jumps, and narrower bars.');
      const limit = () => {
        nEl.innerHTML = '<b>more and more</b> balls';
        curve(S0);
        ctx.el.querySelectorAll('.curve, .fillcurve, .lim-eq, .lim-note').forEach(e => e.classList.remove('hide'));
        bars.classList.add('hide');
        slider.disabled = false;
        say(ctx, sayEl, 'Drag to move through time. The pixel’s line on the first screen is a path of this kind, run backwards.');
        ctx.nextPrimary(true);
        ctx.tap(tap, 'Tap anywhere to see it again');
      };
      size(0, noise);
      if (ctx.reduced) { size(SIZES.length - 1, noise); return limit(); }
      SIZES.slice(1).forEach((_, i) => ctx.after(1900 + 1500 * i, () => { if (id === me) size(i + 1, noise); }));
      ctx.after(1900 + 1500 * SIZES.length - 1500 + 300, () => { if (id === me) limit(); });
    }
    function tap() { if (!dragged) zoom(); }
    const move = (v: number) => { const s = S * v / 1000; time(s); curve(s); };
    const release = () => setTimeout(() => { dragged = false; }, 0);
    slider.addEventListener('pointerdown', () => { dragged = true; });
    addEventListener('pointerup', release); addEventListener('pointercancel', release);
    ctx.onLeave(() => { removeEventListener('pointerup', release); removeEventListener('pointercancel', release); });
    slider.addEventListener('input', () => move(Number(slider.value)));
    slider.addEventListener('keydown', e => {
      const v = Number(slider.value), to = { ArrowRight: v + 20, ArrowUp: v + 20, ArrowLeft: v - 20, ArrowDown: v - 20, Home: 0, End: 1000 }[e.key];
      if (to === undefined) return;
      e.preventDefault(); e.stopPropagation();
      slider.value = String(to);
      move(Number(slider.value));
    });
    zoom();
  },
};

// ---------- 4 · from discrete to continuous ----------
const LAKESIDE = new URL('./assets/noise/lakeside-end.webp', import.meta.url).href;

/** The three small paths: jumps on a beat, the same jumps at random times, and a continuous path. */
function threePaths(W: number, H: number) {
  // A fixed seed, so the drawing is the same for everyone.
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const n = 10, J = 14, ks = [9];
  for (let i = 0; i < J; i++) ks.push(ks[i] + (rnd() < (n - ks[i]) / n ? 1 : -1));
  const Y = (k: number) => 6 + (H - 24) * (1 - k / n), beat = ks.slice(1).map((_, i) => W * (i + 1) / (J + 1));
  let at = 0;
  const gaps = Array.from({ length: J + 1 }, () => 0.15 - Math.log(1 - rnd())), all = gaps.reduce((x, y) => x + y, 0);
  const random = gaps.slice(0, J).map(g => (at += W * g / all));
  const stairs = (ts: number[]) => svgPath([[0, Y(ks[0])], ...ts.flatMap((t, i): [number, number][] => [[t, Y(ks[i])], [t, Y(ks[i + 1])]]), [W, Y(ks[J])]]);
  const levels = Array.from({ length: n + 1 }, (_, k) => `<line class="lvl" x1="0" x2="${W}" y1="${Y(k)}" y2="${Y(k)}"/>`).join('');
  const ticks = (ts: number[]) => ts.map(t => `<line class="tick" x1="${t}" x2="${t}" y1="${H - 10}" y2="${H - 2}"/>`).join('');
  const M = 700, ds = 2 / M;
  let x = 1.26;
  const wiggle: [number, number][] = [[0, Y(n / 2 + x * Math.sqrt(n))]];
  for (let i = 1; i <= M; i++) {
    x += -2 * x * ds + Math.sqrt(ds) * Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
    wiggle.push([W * i / M, Y(n / 2 + x * Math.sqrt(n))]);
  }
  const axis = `<line class="tick" x1="0" x2="${W}" y1="${H - 6}" y2="${H - 6}"/>`;
  return [levels + ticks(beat) + `<path class="path" d="${stairs(beat)}"/>`, levels + axis + ticks(random) + `<path class="path" d="${stairs(random)}"/>`,
    axis + `<path class="path" style="stroke-width:1.3" d="${svgPath(wiggle)}"/>`];
}

const Z4: RScreen = {
  title: 'From discrete to continuous',
  run(ctx) {
    const PW = 316, PH = 132, pics = threePaths(PW, PH);
    const chip = (c: boolean) => `<span class="chip${c ? ' cont' : ''}">${c ? 'continuous' : 'discrete'}</span>`;
    const stop = (i: number, name: string, time: boolean, place: boolean, eq: string, kind: string) => `
      <div class="stop raised fade hide" data-i="${i}">
        <div class="label">${name}</div>
        <svg width="${PW}" height="${PH}" viewBox="0 0 ${PW} ${PH}" aria-hidden="true">${pics[i]}</svg>
        <div class="kind"><span>time</span>${chip(time)}<span>position</span>${chip(place)}</div>
        <div><div class="eq">${eq}</div><div class="small muted">${kind}</div></div>
      </div>`;
    const arrow = (i: number) => `<div class="road-arrow fade hide" data-a="${i}"><i></i></div>`;
    ctx.el.innerHTML = tpl('The walk goes from discrete to continuous, one change at a time.', `
      <div class="col center z4 ch0">
        <div class="road">
          ${stop(0, 'One pick at every step', false, false, `π${sub('s+1')} = π${sub('s')} P`, 'a matrix product')}
          ${arrow(1)}
          ${stop(1, 'Picks at random times', true, false, 'dπ/dt = π Q', 'an ordinary differential equation')}
          ${arrow(2)}
          ${stop(2, 'More and more balls', true, true, FP, 'a partial differential equation')}
        </div>
        <p class="caption say fade"></p>
        <img class="road-end fade hide" src="${LAKESIDE}" alt="The generated lakeside from the first screen">
      </div>`);
    const sayEl = ctx.el.querySelector<HTMLElement>('.say')!;
    ctx.snap(0, 4);
    show(ctx, '[data-i="0"]');
    say(ctx, sayEl, 'Chapter 1 starts here: steps you can count, and balls you can count.');
    let n = 0;
    ctx.tap(() => {
      n++;
      ctx.snap(n, 4);
      ctx.hold(1200);      // each stage gets time to arrive
      if (n <= 2) {
        show(ctx, `[data-a="${n}"]`);
        show(ctx, `[data-i="${n}"]`);
        ctx.sound.tick();
        say(ctx, sayEl, n === 1 ? 'First, <b>time</b> becomes continuous: a pick can come at any moment.'
          : 'Then <b>position</b> becomes continuous too: the balls are so many that single jumps disappear.');
      } else {
        show(ctx, '.road-end');
        say(ctx, sayEl, 'Run backwards, a process like the last one turns noise into a picture.');
        ctx.nextPrimary(true);
        ctx.tap(null);
      }
    }, 'Tap anywhere for the next change');
  },
};

export const CHAPTER0: RScreen[] = [Z1, Z2, Z3, Z4];
