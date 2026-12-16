// From one run to a distribution: K_t as a random variable, its distribution at a fixed step,
// the chances named π_t(k) = P(K_t = k) and listed in order of k, how that row changes in one step, and the table P.
// Every new symbol arrives in a definition card the first time it is used.
import type { RScreen, RCtx } from './walk';
import { N } from './scene';
import { tpl, say, dists, runPath, stepDist, start, P, fmtP, fracP, sub, svgSub, kChart, mark } from './ui';

const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag: string, attrs: Record<string, string | number>) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
};
const Kt = `K${sub('t')}`;
const pit = (s = 't') => `π${sub(s)}`;

/** A definition card: the new symbol big, what it means beneath. Hidden until shown. */
const card = (cls: string, sym: string, means: string, note = '') =>
  `<div class="defn fade hide ${cls}"><div class="eq big">${sym}</div><div>${means}</div>${note ? `<div class="small muted">${note}</div>` : ''}</div>`;
const show = (ctx: RCtx, sel: string) => ctx.el.querySelector(sel)?.classList.remove('hide');

// ---------- 5 · the count at step t is a random variable ----------
export const R5: RScreen = {
  title: 'A random variable',
  run(ctx) {
    const STEPS = 100;
    const c = kChart({ W: 720, H: 430, PL: 56, PR: 18, PT: 30, PB: 44, nMax: STEPS, yLabel: 'on the left' });
    ctx.el.innerHTML = tpl('Run it again, from the same start.', `
      <div class="two">
        <div class="raised chart-card"><svg width="720" height="430" viewBox="0 0 720 430" class="chart">${c.svg}<g class="paths"></g></svg></div>
        <div class="col side text-col">
          <p class="say fade"></p>
          ${card('kt', Kt, 'the number on the left after t steps', `K${sub(0)} = 0 in every run. After that, each run gives its own value.`)}
          <p class="say2 fade hide"></p>
        </div>
      </div>`);
    const g = ctx.el.querySelector<SVGGElement>('.paths')!;
    const sayEl = ctx.el.querySelector<HTMLElement>('.say')!;
    let runs = 0, finishCurrent: (() => void) | null = null;

    const pts = (ks: number[], m: number) => ks.slice(0, m).map((k, t) => `${c.X(t).toFixed(1)},${c.Y(k).toFixed(1)}`).join(' ');
    function run() {
      finishCurrent?.();
      g.querySelectorAll('.path').forEach(p => p.classList.add('old'));
      const ks = runPath(STEPS);
      const line = svgEl('polyline', { class: 'path', points: '' });
      g.append(line);
      runs++;
      const t0 = performance.now(), ms = ctx.reduced ? 1 : 1100;
      let done = false;
      finishCurrent = () => { done = true; line.setAttribute('points', pts(ks, ks.length)); finishCurrent = null; };
      ctx.frame(now => {
        if (done) return false;
        const m = Math.min(ks.length, 1 + Math.floor((now - t0) / ms * ks.length));
        line.setAttribute('points', pts(ks, m));
        if (m >= ks.length) { finishCurrent?.(); return false; }
      });
      if (runs === 3) say(ctx, sayEl, 'Same start, same rule, a different path each time. Before a run, no one can say where the count will be after t steps.');
      if (runs === 5) reveal();
    }

    function reveal() {
      const ylab = ctx.el.querySelector('.ylab')!;
      ylab.classList.add('hide-t');
      ctx.after(400, () => { ylab.innerHTML = svgSub('K', 't'); ylab.classList.remove('hide-t'); });
      say(ctx, sayEl, 'A quantity whose value is left to chance is a <b>random variable</b>. Call this one:');
      ctx.after(900, () => show(ctx, '.kt'));
      ctx.after(2200, () => {
        const s2 = ctx.el.querySelector<HTMLElement>('.say2')!;
        s2.innerHTML = `It changes with time: one random variable for each step, K${sub(0)}, K${sub(1)}, K${sub(2)}, …`;
        s2.classList.remove('hide');
        ctx.nextPrimary(true);
      });
    }

    ctx.tap(run, 'Tap anywhere to run it again');
    ctx.after(500, run);
  },
};

// ---------- 6 · fix the step: K_t has a distribution ----------
export const R6: RScreen = {
  title: 'Its distribution',
  run(ctx) {
    const STEPS = 100, RUNS = 4000, SHOWN = 60;
    // Many runs, counted at every step; a few kept to draw.
    const counts = Array.from({ length: STEPS + 1 }, () => new Uint16Array(N + 1));
    const shown: number[][] = [];
    for (let r = 0; r < RUNS; r++) {
      const ks = runPath(STEPS);
      ks.forEach((k, t) => counts[t][k]++);
      if (r < SHOWN) shown.push(ks);
    }
    const exact = dists(STEPS);

    const W = 960, H = 370, HX = 700, HW = 230;
    const c = kChart({ W: HX - 30, H, PL: 56, PR: 10, PT: 30, PB: 44, nMax: STEPS, yLabel: svgSub('K', 't') });
    ctx.el.innerHTML = tpl('Fix a step, and look across many runs.', `
      <div class="col center">
        <div class="raised chart-card"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart dist-chart">
          ${c.svg}
          <g class="paths faint">${shown.map(ks => `<polyline class="path" points="${ks.map((k, t) => `${c.X(t).toFixed(1)},${c.Y(k).toFixed(1)}`).join(' ')}"/>`).join('')}</g>
          <line class="slice" y1="${c.Y(N) - 8}" y2="${c.Y(0)}"/>
          <text class="tk slice-lbl" y="${c.Y(N) - 12}" text-anchor="middle"></text>
          <g class="dots"></g>
          <line class="ax" x1="${HX}" x2="${HX}" y1="${c.Y(N)}" y2="${c.Y(0)}"/>
          <text class="tk hist-lbl" x="${HX}" y="${c.Y(N) - 12}">share of ${RUNS} runs</text>
          <g class="hist"></g>
          <text class="tk" x="${HX + HW}" y="${H - 6}" text-anchor="end">bars: runs · ticks: exact</text>
        </svg></div>
        <div class="under">
          <p class="say fade"></p>
          ${card('pk', `P(${Kt} = k)`, `the chance that, at step t, the count is k`)}
        </div>
        <p class="small muted aside fade hide" style="margin:0">The gaps: each step moves the count by one, so after an even number of steps it is even, and after an odd number, odd.</p>
      </div>`);
    const svg = ctx.el.querySelector<SVGSVGElement>('svg')!;
    const slice = svg.querySelector('.slice')!, sliceLbl = svg.querySelector('.slice-lbl')!;
    const dotsG = svg.querySelector('.dots')!, hist = svg.querySelector('.hist')!;
    const sayEl = ctx.el.querySelector<HTMLElement>('.say')!;

    const bars = Array.from({ length: N + 1 }, (_, k) => {
      const b = svgEl('rect', { class: 'hbar', x: HX, y: c.Y(k) - 2.4, height: 4.8, width: 0 });
      const tk = svgEl('line', { class: 'htick', y1: c.Y(k) - 4, y2: c.Y(k) + 4 });
      hist.append(b, tk);
      return [b, tk] as const;
    });
    const dots = shown.map(() => { const d = svgEl('circle', { class: 'dot', r: 3 }); dotsG.append(d); return d; });

    let t = 10;
    function draw() {
      const x = c.X(t);
      slice.setAttribute('x1', String(x)); slice.setAttribute('x2', String(x));
      sliceLbl.setAttribute('x', String(x)); sliceLbl.textContent = `t = ${t}`;
      shown.forEach((ks, i) => { dots[i].setAttribute('cx', String(x)); dots[i].setAttribute('cy', String(c.Y(ks[t]))); });
      const freq = Array.from(counts[t], v => v / RUNS);
      const mx = Math.max(...freq, ...exact[t]);
      bars.forEach(([b, tk], k) => {
        b.setAttribute('width', (HW * freq[k] / mx).toFixed(1));
        const tx = HX + HW * exact[t][k] / mx;
        tk.setAttribute('x1', tx.toFixed(1)); tk.setAttribute('x2', tx.toFixed(1));
        tk.setAttribute('opacity', exact[t][k] > 0.001 ? '1' : '0');
      });
    }
    draw();

    // Drag anywhere across the runs to move the step.
    let dragging = false, moved = false;
    const setFrom = (e: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      const x = (e.clientX - r.left) * (W / r.width);
      const m = Math.round((x - c.X(0)) / (c.X(STEPS) - c.X(0)) * STEPS);
      const next = Math.max(1, Math.min(STEPS, m));
      if (next !== t) { t = next; draw(); if (!moved) { moved = true; name(); } }
    };
    svg.addEventListener('pointerdown', e => { dragging = true; svg.setPointerCapture(e.pointerId); setFrom(e); });
    svg.addEventListener('pointermove', e => { if (dragging) setFrom(e); });
    svg.addEventListener('pointerup', () => { dragging = false; });
    ctx.tap(() => {}, 'Drag across the runs to choose the step');

    say(ctx, sayEl, `Stop every run at the same step t. ${Kt} lands on some counts far more often than others.`);
    let named = false;
    function name() {
      if (named) return;
      named = true;
      const lbl = svg.querySelector('.hist-lbl')!;
      lbl.classList.add('hide-t');
      ctx.after(400, () => { lbl.innerHTML = `P(${svgSub('K', 't')} = k)`; lbl.classList.remove('hide-t'); });
      say(ctx, sayEl, `Those chances, one for each count k, make up the <b>distribution</b> of ${Kt}.`);
      ctx.after(700, () => show(ctx, '.pk'));
      ctx.after(3600, () => {
        say(ctx, sayEl, `${Kt} can only be a whole number from 0 to 50, so its distribution is <b>discrete</b>: 51 probabilities that add up to 1.`);
        show(ctx, '.aside');
        ctx.nextPrimary(true);
      });
    }
    ctx.after(7000, name);
  },
};

/** A row vector, entries 0 … 12, then 50, in fixed columns so a symbolic row and a numeric row line up. */
const ROW_SHOW = 12;
function rowOf(name: string, entry: (k: number) => string, on: (k: number) => boolean = () => false) {
  const ent = (k: number) => `<span class="ent${on(k) ? ' on' : ''}"><b>${entry(k)}</b></span>`;
  return `<span class="name">${name} =</span><span class="paren">(</span>${Array.from({ length: ROW_SHOW + 1 }, (_, k) => ent(k)).join('')}<span class="comma">…</span>${ent(N)}<span class="paren">)</span>`;
}

// ---------- 7 · the chances, named: π_t(k) = P(K_t = k), listed in order of k ----------
export const R7: RScreen = {
  title: 'A name for the chances',
  run(ctx) {
    const TMAX = 12;
    const all = dists(TMAX);
    const W = 1100, H = 210, PL = 64, PB = 26, top = 34;
    const bw = (W - PL - 10) / (N + 1), bh = H - PB - top;
    const yTicks = [0, 0.5, 1].map(v => `<line class="ax" x1="${PL - 4}" x2="${PL}" y1="${H - PB - bh * v}" y2="${H - PB - bh * v}"/><text class="tk" x="${PL - 8}" y="${H - PB - bh * v + 4}" text-anchor="end">${v === 0.5 ? '.5' : fmtP(v)}</text>`).join('');
    ctx.el.innerHTML = tpl(`Give the chances a short name: ${pit()}(k).`, `
      <div class="col center">
        <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
          <line class="ax" x1="${PL}" x2="${W - 10}" y1="${H - PB}" y2="${H - PB}"/>
          <line class="ax" x1="${PL}" x2="${PL}" y1="${top - 6}" y2="${H - PB}"/>
          ${yTicks}
          <text class="tk ylab" x="${PL}" y="${top - 16}" text-anchor="middle">P(${svgSub('K', 't')} = k)</text>
          ${Array.from({ length: N + 1 }, (_, k) => `<rect class="vbar" x="${PL + k * bw + bw * 0.15}" width="${bw * 0.7}" y="${H - PB}" height="0"/>`).join('')}
          ${[0, 10, 20, 30, 40, 50].map(k => `<text class="tk" x="${PL + (k + 0.5) * bw}" y="${H - 8}" text-anchor="middle">${k}</text>`).join('')}
          <text class="tk" x="${PL - 6}" y="${H - 8}" text-anchor="end">k</text>
          <text class="tk tlbl" x="${W - 10}" y="${top}" text-anchor="end"></text>
        </svg>
        <div class="rowpair fade hide">
          <div class="rowvec sym mono">${rowOf(pit(), k => `${pit()}(${k})`)}</div>
          <div class="rowvec num mono"></div>
        </div>
        <div class="cards">
          ${mark('law', card('entry', `${pit()}(k) = P(${Kt} = k)`, `the chance that, at step t, the count is k`))}
          <div class="defn fade hide law minor"><div class="eq">${pit()} = Law(${Kt})</div><div class="small muted">the distribution of ${Kt}: all 51 chances, as one row vector</div></div>
        </div>
        <p class="caption say fade"></p>
      </div>`);
    const rects = Array.from(ctx.el.querySelectorAll<SVGRectElement>('.vbar'));
    const row = ctx.el.querySelector<HTMLElement>('.rowvec.num')!;
    const sayEl = ctx.el.querySelector<HTMLElement>('.say')!;
    let t = 0, ready = false;
    function draw() {
      const p = all[t];
      rects.forEach((r, k) => { r.setAttribute('y', String(H - PB - bh * p[k])); r.setAttribute('height', String(bh * p[k])); });
      ctx.el.querySelector('.tlbl')!.textContent = `t = ${t}`;
      row.innerHTML = rowOf(pit(String(t)), k => fmtP(p[k]), k => p[k] > 0);
    }
    draw();

    // Why first: to handle the chances together, line them up. Then what: π_t, and its entries.
    say(ctx, sayEl, `Each bar is one chance, P(${Kt} = k). We will use these a lot, so write ${pit()}(k) for short.`);
    ctx.after(1200, () => show(ctx, '.entry'));
    ctx.after(3400, () => { say(ctx, sayEl, `To work with all 51 at once, line them up in order of k, from 0 to 50, as a row vector ${pit()}. Here it is at step ${t}, entry under entry.`); show(ctx, '.rowpair'); });
    ctx.after(4800, () => show(ctx, '.law'));
    ctx.after(6200, () => { ready = true; caption(); });

    function caption() {
      const lines = [
        `At the start every run has k = 0, so <b>${pit('0')} = (1.0, .0, …, .0)</b>: everything on one value, nothing uncertain yet.`,
        'One step later, still certain: the first pick has to come from the right.',
        'Now there is a real choice: 1/50 of runs fall back to 0, 49/50 go on to 2.',
      ];
      say(ctx, sayEl, lines[t] ?? 'However it spreads, the row always adds up to 1: every run is somewhere.');
      if (t >= 3) ctx.nextPrimary(true);
    }
    ctx.tap(() => { if (!ready || t >= TMAX) return; t++; draw(); caption(); }, 'Tap anywhere for the next step');
  },
};

// ---------- 8 · one step moves the whole row ----------
export const R8: RScreen = {
  title: 'One step, for the whole row',
  run(ctx) {
    const KMAX = 20, TMAX = 14;
    const W = 1000, H = 280, PL = 64, PB = 26, top = 34;
    const cw = (W - PL - 10) / (KMAX + 1), bw = cw * 0.66, bh = H - PB - top;
    const xOf = (k: number) => PL + k * cw + (cw - bw) / 2;
    const yOf = (v: number) => H - PB - bh * v;
    ctx.el.innerHTML = tpl('One step moves the whole row.', `
      <div class="col center">
        <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
          <line class="ax" x1="${PL}" x2="${W - 10}" y1="${H - PB}" y2="${H - PB}"/>
          ${Array.from({ length: KMAX + 1 }, (_, k) => `<text class="tk" x="${PL + (k + 0.5) * cw}" y="${H - 8}" text-anchor="middle">${k}</text>`).join('')}
          <line class="ax" x1="${PL}" x2="${PL}" y1="${top - 6}" y2="${H - PB}"/>
          ${[0, 0.5, 1].map(v => `<line class="ax" x1="${PL - 4}" x2="${PL}" y1="${yOf(v)}" y2="${yOf(v)}"/><text class="tk" x="${PL - 8}" y="${yOf(v) + 4}" text-anchor="end">${v === 0.5 ? '.5' : fmtP(v)}</text>`).join('')}
          <text class="tk ylab" x="${PL}" y="${top - 16}" text-anchor="middle">P(${svgSub('K', 't')} = k) = ${svgSub('π', 't')}(k)</text>
          <text class="tk tlbl" x="${W - 10}" y="${top - 16}" text-anchor="end"></text>
          <g class="bars"></g>
        </svg>
        <p class="caption say fade" style="max-width:980px"></p>
        <div class="formula fade hide step-rule">
          <div class="eq big">${pit('t+1')}(k) = <span class="term"><i class="sw up"></i><span>${pit()}(k − 1) · (N − k + 1)/N</span></span> + <span class="term"><i class="sw dn"></i><span>${pit()}(k + 1) · (k + 1)/N</span></span></div>
          <div class="small muted legend"><span><i class="sw up"></i>runs coming up from k − 1</span><span><i class="sw dn"></i>runs coming down from k + 1</span></div>
        </div>
      </div>`);
    const g = ctx.el.querySelector<SVGGElement>('.bars')!;
    const sayEl = ctx.el.querySelector<HTMLElement>('.say')!;
    let p = start(), t = 0, busy = false, steps = 0;

    function plain() {
      g.replaceChildren();
      for (let k = 0; k <= KMAX; k++) if (p[k] > 1e-9) g.append(svgEl('rect', { class: 'vbar', x: xOf(k), width: bw, y: yOf(p[k]), height: bh * p[k] }));
      ctx.el.querySelector('.tlbl')!.textContent = `t = ${t}`;
    }
    plain();
    say(ctx, sayEl, `Bar k is ${pit()}(k) = P(${Kt} = k), the share of runs at count k. Those runs take their next step by the same odds as a single ball: <b>(N − k)/N of them move up one, k/N move down one.</b>`);

    async function step() {
      if (busy || t >= TMAX) return;
      busy = true;
      // Split every bar by the odds, then slide each part one place.
      type Piece = { el: SVGRectElement; x0: number; y0: number; x1: number; y1: number; h: number; to: number };
      const pieces: Piece[] = [];
      const q = stepDist(p);
      const below = new Array<number>(KMAX + 2).fill(0); // the up-movers fill each new bar from the bottom
      for (let k = 0; k <= KMAX; k++) {
        if (p[k] <= 1e-9) continue;
        const up = k < N ? p[k] * (N - k) / N : 0, dn = k > 0 ? p[k] * k / N : 0;
        if (up > 1e-9 && k + 1 <= KMAX) {
          below[k + 1] = up;
          pieces.push({ el: svgEl('rect', { class: 'vbar up' }) as SVGRectElement, x0: xOf(k), y0: yOf(up), x1: xOf(k + 1), y1: yOf(up), h: bh * up, to: k + 1 });
        }
        if (dn > 1e-9) pieces.push({ el: svgEl('rect', { class: 'vbar dn' }) as SVGRectElement, x0: xOf(k), y0: yOf(up + dn), x1: xOf(k - 1), y1: 0, h: bh * dn, to: k - 1 });
      }
      // each down-mover lands on top of the up-mover already in its new bar
      for (const pc of pieces) if (pc.el.classList.contains('dn')) pc.y1 = yOf(below[pc.to]) - pc.h;
      g.replaceChildren(...pieces.map(pc => pc.el));
      const place = (e: number) => pieces.forEach(pc => {
        pc.el.setAttribute('x', (pc.x0 + (pc.x1 - pc.x0) * e).toFixed(1));
        pc.el.setAttribute('y', (pc.y0 + (pc.y1 - pc.y0) * e).toFixed(1));
        pc.el.setAttribute('width', String(bw)); pc.el.setAttribute('height', pc.h.toFixed(1));
      });
      place(0);
      if (!ctx.reduced) {
        await ctx.wait(500);
        const t0 = performance.now(), ms = 800;
        await new Promise<void>(res => ctx.frame(now => {
          const u = Math.min(1, (now - t0) / ms), e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
          place(e);
          if (u >= 1) { res(); return false; }
        }));
        await ctx.wait(500);
      }
      if (!ctx.alive()) return;
      ctx.sound.tick();
      p = q; t++; steps++;
      plain();
      if (steps === 1) { show(ctx, '.step-rule'); say(ctx, sayEl, 'So each new bar is made from just its two neighbours:'); }
      if (steps === 4) { say(ctx, sayEl, 'The new row needs only the old row and the odds. <b>Nothing else about the past.</b>'); ctx.nextPrimary(true); }
      busy = false;
    }
    ctx.tap(() => void step(), 'Tap anywhere for a step');
  },
};

// ---------- 9 · each step is a matrix multiplication ----------
export const R9: RScreen = {
  title: 'The step as a matrix',
  run(ctx) {
    const C = 7, GX = 96, GY = 84, G = C * (N + 1);
    const W = GX + G + 110, H = GY + G + 70;
    const J = 5;              // the entry we check by hand
    const EX = [4, 5] as const; // the example cell: P₄₅ = P(4 → 5)
    const cx = (j: number) => GX + j * C + (C - 1) / 2, cy = (k: number) => GY + k * C + (C - 1) / 2;
    const Pkj = (k: number | string, j: number | string) => `P${sub(`${k}${j}`)}`;
    ctx.el.innerHTML = tpl('Each step is a matrix multiplication.', `
      <div class="two">
        <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart ptab">
          <defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ahead"/></marker></defs>
          <g class="strips fade hide">
            <text class="tk alab" x="${GX - 10}" y="${GY - 19}" text-anchor="end"></text>
            <text class="tk now" x="${GX + G + 10}" y="${GY - 19}">now</text>
            <g class="strip-a"></g>
            <text class="tk blab" x="${GX - 10}" y="${GY + G + 41}" text-anchor="end"></text>
            <text class="tk now" x="${GX + G + 10}" y="${GY + G + 41}">one step later</text>
            <g class="strip-b"></g>
            <line class="timearrow" x1="${GX + G + 40}" x2="${GX + G + 40}" y1="${GY + 4}" y2="${GY + G + 18}" marker-end="url(#ah)"/>
            <text class="tk tarrow" transform="translate(${GX + G + 56} ${GY + G / 2}) rotate(90)" text-anchor="middle">time: × P, one step</text>
          </g>
          <rect class="grid-frame" x="${GX}" y="${GY}" width="${G}" height="${G}"/>
          <g class="cells">${Array.from({ length: N + 1 }, (_, k) => `<g class="prow" opacity="0">${[k - 1, k + 1].filter(j => j >= 0 && j <= N).map(j =>
            `<rect x="${GX + j * C}" y="${GY + k * C}" width="${C - 1}" height="${C - 1}" opacity="${(0.15 + 0.85 * P(k, j)).toFixed(2)}"/>`).join('')}</g>`).join('')}</g>
          <g class="glabels">
            <line class="dirarrow" x1="${GX - 14}" x2="${GX - 14}" y1="${GY}" y2="${GY + 90}" marker-end="url(#ah)"/>
            <text class="tk dir" x="${GX - 22}" y="${GY + 12}" text-anchor="end">from k</text>
            <text class="tk" x="${GX - 22}" y="${GY + G}" text-anchor="end">50</text>
            <line class="dirarrow" x1="${GX}" x2="${GX + 90}" y1="${GY - 50}" y2="${GY - 50}" marker-end="url(#ah)"/>
            <text class="tk dir" x="${GX}" y="${GY - 56}">to j</text>
            <text class="tk" x="${GX + G}" y="${GY - 56}" text-anchor="end">50</text>
          </g>
          <g class="example fade hide">
            <line class="guide" x1="${GX - 6}" x2="${cx(EX[1])}" y1="${cy(EX[0])}" y2="${cy(EX[0])}"/>
            <line class="guide" x1="${cx(EX[1])}" x2="${cx(EX[1])}" y1="${GY - 6}" y2="${cy(EX[0])}"/>
            <circle class="ring" cx="${cx(EX[1])}" cy="${cy(EX[0])}" r="7"/>
            <text class="tk ex" x="${cx(EX[1]) + 18}" y="${cy(EX[0]) - 14}">${svgSub('P', '45')} = P(4 → 5) = 46/50</text>
          </g>
          <g class="check fade hide">
            <rect class="hl" x="${GX + J * C - 2}" y="${GY - 2}" width="${C + 3}" height="${G + 3}"/>
            ${[J - 1, J + 1].map(k => `<rect class="hl" x="${GX + k * C - 2}" y="${GY - 32}" width="${C + 3}" height="18"/>`).join('')}
            <rect class="hl" x="${GX + J * C - 2}" y="${GY + G + 28}" width="${C + 3}" height="18"/>
          </g>
        </svg>
        <div class="col side text-col" style="width:540px">
          <p class="say fade"></p>
          <table class="ptable mono fade hide">
            <tr><th class="corner">from ↓ to →</th>${Array.from({ length: 7 }, (_, j) => `<th>${j}</th>`).join('')}<th></th></tr>
            ${Array.from({ length: 7 }, (_, k) => `<tr class="trow"><th>${k}</th>${Array.from({ length: 7 }, (_, j) => `<td class="${P(k, j) ? 'on' : ''}${j === J ? ' col' : ''}${k === EX[0] && j === EX[1] ? ' ex' : ''}">${fracP(k, j)}</td>`).join('')}<td class="muted">…</td></tr>`).join('')}
          </table>
          <div class="stagecard fade"></div>
        </div>
      </div>`);
    const svg = ctx.el.querySelector<SVGSVGElement>('svg')!;
    const sayEl = ctx.el.querySelector<HTMLElement>('.say')!;
    const slot = ctx.el.querySelector<HTMLElement>('.stagecard')!;
    const rows = Array.from(svg.querySelectorAll<SVGGElement>('.prow'));
    const stripA = svg.querySelector<SVGGElement>('.strip-a')!, stripB = svg.querySelector<SVGGElement>('.strip-b')!;
    const cellsA = Array.from({ length: N + 1 }, (_, k) => { const r = svgEl('rect', { class: 'scell', x: GX + k * C, y: GY - 30, width: C - 1, height: 14 }); svg.querySelector('.strip-a')!.append(r); return r; });
    const cellsB = Array.from({ length: N + 1 }, (_, k) => { const r = svgEl('rect', { class: 'scell', x: GX + k * C, y: GY + G + 30, width: C - 1, height: 14 }); stripB.append(r); return r; });
    let p = dists(6)[6], t = 6, stage = 0, busy = false;
    function draw() {
      const q = stepDist(p), mx = Math.max(...p, ...q);
      cellsA.forEach((r, k) => r.setAttribute('opacity', (0.06 + 0.94 * p[k] / mx).toFixed(2)));
      cellsB.forEach((r, k) => r.setAttribute('opacity', (0.06 + 0.94 * q[k] / mx).toFixed(2)));
      svg.querySelector('.alab')!.innerHTML = svgSub('π', String(t));
      svg.querySelector('.blab')!.innerHTML = svgSub('π', String(t + 1));
    }
    draw();
    const setCard = (html: string) => { slot.classList.add('hide'); ctx.after(ctx.reduced ? 0 : 260, () => { slot.innerHTML = html; slot.classList.remove('hide'); }); };
    const open = (h: string) => h.replace('fade hide', '');

    // Why: the update is a weighted sum with weights that never change. That is what a matrix does.
    slot.innerHTML = `<div class="defn"><div class="small muted">the update, from the last screen</div>
      <div class="eq recap">${pit('t+1')}(k) = ${pit()}(k − 1) · <b>(N − k + 1)/N</b> + ${pit()}(k + 1) · <b>(k + 1)/N</b></div>
      <div class="small muted">old entries × fixed weights, added up</div></div>`;
    say(ctx, sayEl, `Every new entry is a <b>weighted sum of old entries</b>, and the weights are the same at every step. Multiplying a row vector by a fixed matrix does exactly that. So we model each step as one.`);

    // One step forward in time: "now" travels down through P, along the time arrow, and lands as "one step later".
    async function timeStep() {
      if (busy) return;
      busy = true;
      if (!ctx.reduced) {
        stripA.style.transition = 'transform 0.7s cubic-bezier(0.65, 0, 0.35, 1), opacity 0.7s';
        stripA.style.transform = `translateY(${G + 60}px)`;
        stripA.style.opacity = '0.4';
        stripB.style.transition = 'opacity 0.3s';
        stripB.style.opacity = '0';
        await ctx.wait(750);
        stripA.style.transition = stripB.style.transition = 'none';
        stripA.style.transform = '';
        stripA.style.opacity = stripB.style.opacity = '';
      }
      p = stepDist(p); t++; draw(); ctx.sound.tick();
      busy = false;
    }

    async function advance() {
      if (busy) return;
      busy = true;
      if (stage === 0) {
        say(ctx, sayEl, 'Build the matrix one row at a time. Row k says where a run at k goes in one step: two places get a chance, every other place gets 0.');
        show(ctx, '.ptable');
        ctx.el.querySelectorAll<HTMLElement>('.trow').forEach((r, i) => { r.style.opacity = '0'; ctx.after(i * 120, () => { r.style.transition = 'opacity 0.3s'; r.style.opacity = '1'; }); });
        for (let k = 0; k <= N; k++) { rows[k].setAttribute('opacity', '1'); if (!ctx.reduced) await ctx.wait(28); }
      } else if (stage === 1) {
        say(ctx, sayEl, 'Read it from the row to the column: <b>the row is where you are, the column is where you go.</b> Each row adds up to 1, because from k the step goes somewhere.');
        show(ctx, '.example');
        ctx.el.querySelector('.ptable td.ex')?.classList.add('lit');
        setCard(open(card('', `${Pkj('k', 'j')} = P(k → j)`, 'the entry of the matrix P in row k, column j: the chance that one step takes the count from k to j', `for example ${Pkj(4, 5)} = P(4 → 5) = 46/50, and ${Pkj(0, 5)} = P(0 → 5) = 0`)));
      } else if (stage === 2) {
        // Check one entry of π_t P against the rule from the last screen.
        const a = p[J - 1], b = p[J + 1], w1 = P(J - 1, J), w2 = P(J + 1, J);
        svg.querySelector('.example')!.classList.add('hide');
        ctx.el.querySelector('.ptable td.ex')?.classList.remove('lit');
        say(ctx, sayEl, `Does row vector × matrix really give the next step? Check one entry, j = ${J}: multiply ${pit()} against <b>column ${J}</b> of P, entry by entry, and add.`);
        show(ctx, '.strips'); show(ctx, '.check');
        setCard(`<div class="defn worked">
          <div class="eq">(${pit()}P)(${J}) = ${pit()}(0)${Pkj(0, J)} + ${pit()}(1)${Pkj(1, J)} + … + ${pit()}(50)${Pkj('50,', J)}</div>
          <div class="eq">= ${pit()}(${J - 1})${Pkj(J - 1, J)} + ${pit()}(${J + 1})${Pkj(J + 1, J)} <span class="muted small">every other term is 0</span></div>
          <div class="eq">= ${pit()}(${J - 1})·${N - J + 1}/${N} + ${pit()}(${J + 1})·${J + 1}/${N}</div>
          <div class="small muted">That is the rule from the last screen at k = ${J}: runs coming up from ${J - 1}, plus runs coming down from ${J + 1}. With t = ${t}: ${fmtP(a)}·${N - J + 1}/${N} + ${fmtP(b)}·${J + 1}/${N} = ${fmtP(a * w1 + b * w2)}.</div>
        </div>`);
        ctx.el.querySelectorAll('.ptable td.col').forEach(td => td.classList.add('lit'));
      } else if (stage === 3) {
        say(ctx, sayEl, 'The same works for every j at once. So one step forward in time is one multiplication:');
        ctx.el.querySelectorAll('.ptable td.col').forEach(td => td.classList.remove('lit'));
        svg.querySelector('.check')!.classList.add('hide');
        setCard(mark('step', open(card('', `${pit('t+1')} = ${pit()} P`, 'one step later = now × P', `entry by entry: ${pit('t+1')}(j) = Σ${sub('k')} ${pit()}(k) ${Pkj('k', 'j')}`))));
        ctx.nextPrimary(true);
        busy = false;
        ctx.tap(() => void timeStep(), 'Tap anywhere to step forward in time');
        stage++;
        return;
      }
      stage++;
      busy = false;
    }
    ctx.tap(() => void advance(), 'Tap anywhere to continue');
  },
};
