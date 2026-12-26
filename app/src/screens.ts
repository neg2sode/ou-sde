// The opening, rewritten: the problem, one step at a time, why a step is a gamble, then let it run.
// Text says what the picture means, never what it already shows.
import type { RScreen, RCtx } from './walk';
import { R5, R6, R7, R8, R9 } from './screens2';
import { R10, R11, R12, R13 } from './screens3';
import { R14, R15, R16 } from './screens4';
import { CHAPTER0 } from './screens0';
import { Scene, fresh, leftCount, stepWorld, N, type World } from './scene';

// The balls carry from screen to screen: the steps you take on one are still there on the next.
let world: World = fresh();
let history: number[] = [0];

const tpl = (h1: string, body: string) =>
  `<div class="screen">${h1 ? `<h1 class="h1">${h1}</h1>` : ''}<div class="body r-body">${body}</div></div>`;

// The symbols (k, N − k, N) sit hidden beside the counts until a screen names them.
const counts = (k: number, w: number) => `
  <div class="counts" style="width:${w}px">
    <div class="c"><span class="sym" data-sym>k =</span><span class="n mono" data-left>${k}</span><span class="lbl">on the left</span></div>
    <div class="c"><span class="sym" data-sym>N − k =</span><span class="n mono" data-right>${N - k}</span><span class="lbl">on the right</span></div>
    <div class="tot" data-sym>N = ${N} <span>balls in all</span></div>
  </div>`;

/** Name the counts: the words fade out and the symbols take their place. */
function nameCounts(ctx: RCtx, el: HTMLElement, instant = false) {
  const c = el.querySelector<HTMLElement>('.counts')!;
  if (instant) { c.classList.add('named'); return; }
  c.classList.add('naming');
  ctx.after(ctx.reduced ? 0 : 400, () => { c.classList.remove('naming'); c.classList.add('named'); });
}

function setCounts(el: HTMLElement, k: number) {
  el.querySelector('[data-left]')!.textContent = String(k);
  el.querySelector('[data-right]')!.textContent = String(N - k);
}

/** Swap a line of meaning in place: fade out, change, fade in. */
function say(ctx: RCtx, el: HTMLElement, html: string) {
  if (el.dataset.html === html) return;
  el.dataset.html = html;
  el.classList.add('hide');
  ctx.after(ctx.reduced ? 0 : 260, () => { el.innerHTML = html; el.classList.remove('hide'); });
}

// ---------- 1 · the problem ----------
const R1: RScreen = {
  title: 'The problem',
  run(ctx) {
    world = fresh();
    history = [0];
    ctx.el.innerHTML = tpl('Let’s consider this model:', `
      <div class="col center opening">
        <div class="scene-host"></div>
        <div class="fade hide" data-counts>${counts(0, 760)}</div>
        <p class="rule fade hide">Each step, one of the 50 balls is picked at random and moved to the other side.</p>
        <p class="meaning fade hide">Every ball has the same chance, 1/50, whichever side it’s on.</p>
      </div>`);
    const sc = new Scene(ctx.el.querySelector('.scene-host')!, 760, 340, world);
    ctx.onLeave(() => sc.destroy());
    sc.drawDivider(ctx.reduced ? 0 : 700);
    const order = Array.from({ length: N }, (_, i) => i).sort(() => Math.random() - 0.5);
    order.forEach((i, n) => {
      const d = sc.dot(i);
      d.style.opacity = '0';
      d.style.transition = 'opacity 0.25s';
      ctx.after(ctx.reduced ? 0 : 700 + n * 22, () => { d.style.opacity = '1'; });
    });
    const t = ctx.reduced ? 0 : 700 + N * 22;
    const show = (sel: string, ms: number) => ctx.after(t + ms, () => ctx.el.querySelector(sel)!.classList.remove('hide'));
    show('[data-counts]', 400);
    show('.rule', 1400);
    show('.meaning', 2800);
    ctx.after(t + 3000, () => ctx.nextPrimary(true));
  },
};

// ---------- 2 · tap for a step ----------
const R2: RScreen = {
  title: 'One step at a time',
  run(ctx) {
    ctx.el.innerHTML = tpl('One step at a time.', `
      <div class="col center">
        <div class="scene-wrap"><div class="scene-host"></div><div class="stepno mono">step <b>${history.length - 1}</b></div></div>
        ${counts(leftCount(world), 760)}
        <p class="reminder small muted">Each step: any of the 50 balls, chance 1/50 each</p>
        <p class="caption fade"></p>
        <p class="log mono"></p>
      </div>`);
    const sc = new Scene(ctx.el.querySelector('.scene-host')!, 760, 340, world);
    ctx.onLeave(() => sc.destroy());
    const cap = ctx.el.querySelector<HTMLElement>('.caption')!;
    const log = ctx.el.querySelector<HTMLElement>('.log')!;
    const stepno = ctx.el.querySelector<HTMLElement>('.stepno b')!;

    const renderLog = () => {
      const tail = history.slice(-15);
      log.innerHTML = history.length < 2 ? '&nbsp;' : `${history.length > 15 ? '… ' : ''}${tail.join(' → ')}`;
    };
    renderLog();

    // The things worth saying, each once, when the steps give a reason to.
    const said = new Set<string>();
    const lines: Record<string, string> = {
      forced: 'The first step was forced: the left had no ball to give.',
      back: 'A ball went back. The pick has no memory: it doesn’t know which way balls went before.',
      one: 'The balls are identical, so the whole picture is one number: <b>how many are on the left.</b>',
      nbr: 'And that number can only move to a neighbour: one up or one down, never a jump.',
      ask: 'So far it mostly climbs. <b>Is that a pull, or just luck?</b>',
    };
    say(ctx, cap, history.length > 1 ? lines.one : 'Any ball can be picked, so <b>either side can lose one</b>, as long as it has any.');

    let busy = false;
    const step = async () => {
      if (busy) return;
      busy = true;
      const i = Math.floor(Math.random() * N);
      const from = world.side[i];
      // The draw: the ring visits balls on both sides before it lands.
      await sc.draw(i, ctx.reduced ? 0 : 7, ctx.wait);
      await ctx.wait(ctx.reduced ? 120 : 260);
      if (!ctx.alive()) return;
      await sc.move(i, ctx.reduced ? 0 : 560);
      if (!ctx.alive()) return;
      ctx.sound.tick();
      sc.mark(null);
      const k = sc.k();
      history.push(k);
      const n = history.length - 1;
      stepno.textContent = String(n);
      setCounts(ctx.el, k);
      renderLog();
      const pickLine = () => {
        if (n === 1) return 'forced';
        if (from === 0 && !said.has('back')) return 'back';
        if (n >= 3 && !said.has('one')) return 'one';
        if (n >= 5 && !said.has('nbr')) return 'nbr';
        if (n >= 8 && !said.has('ask')) return 'ask';
        return null;
      };
      const key = pickLine();
      if (key) { said.add(key); say(ctx, cap, lines[key]); }
      if (key === 'ask' || n >= 8) ctx.nextPrimary(true);
      busy = false;
    };
    ctx.tap(step, history.length > 1 ? undefined : 'Tap anywhere for a step');
    if (history.length > 8) ctx.nextPrimary(true);
  },
};

// ---------- 3 · which side moves is chance ----------
const R3: RScreen = {
  title: 'Why a step is a gamble',
  run(ctx) {
    // Arrive with a few balls already on the left, so both outcomes can happen.
    if (leftCount(world) < 3) {
      world = fresh(); history = [0];
      while (leftCount(world) < 5) { stepWorld(world); history.push(leftCount(world)); }
    }
    const k = leftCount(world);
    ctx.el.innerHTML = tpl('Each pick chooses a side, by chance.', `
      <div class="two">
        <div class="col">
          <div class="chip replay">same start for every pick</div>
          <div class="scene-host"></div>
          ${counts(k, 560)}
        </div>
        <div class="col side">
          <div class="label">50 balls, equal chances</div>
          <div class="strip"></div>
          <div class="strip-lbl small muted"><span style="width:calc(${(k / N) * 100}% + 4px)">${k}</span><span>${N - k}</span></div>
          <div class="out raised" data-s="0">
            <div>A left ball <span class="muted">·</span> <span class="mono">${k} → ${k - 1}</span></div>
            <div class="tally mono">0</div>
          </div>
          <div class="out raised" data-s="1">
            <div>A right ball <span class="muted">·</span> <span class="mono">${k} → ${k + 1}</span></div>
            <div class="tally mono">0</div>
          </div>
          <p class="meaning-l fade hide"></p>
          <div class="formula fade hide" data-mark="odds">
            <div class="eq">k → k + 1 <span class="muted">with odds</span> (N − k)/N <span class="muted">= ${N - k}/${N}</span></div>
            <div class="eq">k → k − 1 <span class="muted">with odds</span> k/N <span class="muted">= ${k}/${N}</span></div>
          </div>
        </div>
      </div>`);
    const sc = new Scene(ctx.el.querySelector('.scene-host')!, 560, 330, world);
    ctx.onLeave(() => sc.destroy());

    // The strip: one cell per ball, the left balls first.
    const strip = ctx.el.querySelector<HTMLElement>('.strip')!;
    const order = [...world.side.keys()].sort((a, b) => world.side[a] - world.side[b]);
    const cellOf: number[] = [];
    strip.innerHTML = order.map((ball, j) => { cellOf[ball] = j; return `<i class="${world.side[ball] === 0 ? 'l' : ''}${j === k ? ' first-r' : ''}"></i>`; }).join('');
    const cells = Array.from(strip.children) as HTMLElement[];
    const show = (i: number | null) => {
      sc.mark(i);
      cells.forEach((c, j) => c.classList.toggle('hot', i !== null && j === cellOf[i]));
    };

    const meaning = ctx.el.querySelector<HTMLElement>('.meaning-l')!;
    const tally = [0, 0];
    const rows = Array.from(ctx.el.querySelectorAll<HTMLElement>('.out'));
    let picks = 0, busy = false;
    const pick = async () => {
      if (busy) return;
      busy = true;
      rows.forEach(r => r.classList.remove('lit'));
      const final = Math.floor(Math.random() * N);
      const hops = ctx.reduced ? 0 : 14;
      for (let h = 0; h < hops; h++) {
        show(Math.floor(Math.random() * N));
        await ctx.wait(40 + 150 * (h / hops) ** 2);
      }
      if (!ctx.alive()) return;
      show(final);
      ctx.sound.tick();
      const s = world.side[final];
      tally[s]++;
      picks++;
      rows[s].classList.add('lit');
      rows[s].querySelector('.tally')!.textContent = String(tally[s]);
      if (picks === 3) {
        meaning.innerHTML = `The crowded side holds more balls, so <b>it loses one more often.</b>`;
        meaning.classList.remove('hide');
      }
      if (picks === 6) reveal();
      busy = false;
    };
    ctx.tap(pick, 'Tap anywhere to pick');

    function reveal() {
      // name → symbol: "on the left" becomes k
      nameCounts(ctx, ctx.el);
      ctx.after(1000, () => ctx.el.querySelector('.formula')!.classList.remove('hide'));
      ctx.after(1600, () => say(ctx, meaning, 'The odds need nothing but k. <b>Where you are decides what comes next;</b> how you got there doesn’t.'));
      ctx.after(2200, () => ctx.nextPrimary(true));
    }
  },
};

// ---------- 4 · speed up ----------
const R4: RScreen = {
  title: 'Let it run',
  run(ctx: RCtx) {
    const w = fresh();
    const CW = 600, CH = 380, PL = 44, PR = 16, PT = 16, PB = 34;
    const yHalf = PT + (CH - PT - PB) / 2;
    ctx.el.innerHTML = tpl('Now let it run, from the start.', `
      <div class="two">
        <div class="col">
          <div class="scene-host"></div>
          <div class="counts" style="width:520px">
            <div class="c"><span class="sym">k =</span><span class="n mono" data-k>0</span></div>
            <div class="c"><span class="n mono" data-n>0</span><span class="lbl">steps</span></div>
          </div>
          <div class="odds">
            <div class="label small">Odds for the next step</div>
            <div class="obar"><i class="up"></i><i class="dn"></i></div>
            <div class="olbl small mono"><span data-up></span><span data-dn></span></div>
          </div>
        </div>
        <div class="col side">
          <div class="raised chart-card">
            <svg width="${CW}" height="${CH}" viewBox="0 0 ${CW} ${CH}" class="chart">
              <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${CH - PB}"/>
              <line class="ax" x1="${PL}" x2="${CW - PR}" y1="${CH - PB}" y2="${CH - PB}"/>
              ${[0, 25, 50].map(v => `<text class="tk" x="${PL - 8}" y="${PT + (CH - PT - PB) * (1 - v / 50) + 4}" text-anchor="end">${v}</text>`).join('')}
              <g class="half fade hide"><line x1="${PL}" x2="${CW - PR}" y1="${yHalf}" y2="${yHalf}"/></g>
              <text class="tk xmax" x="${CW - PR}" y="${CH - 10}" text-anchor="end"></text>
              <text class="tk" x="${PL}" y="${CH - 10}">0</text>
              <text class="tk" x="${(PL + CW - PR) / 2}" y="${CH - 10}" text-anchor="middle">steps</text>
              <text class="tk" x="12" y="${PT + 4}">k</text>
              <polyline class="path" points=""/>
              <g class="half fade hide"><text class="tk" x="${CW - PR}" y="${PT + 14}" text-anchor="end">25: even odds</text></g>
            </svg>
          </div>
          <p class="caption small fade hide" style="margin:0;text-align:left">The crowded side holds more balls, so it keeps losing them: k is pulled toward N/2 = 25.<br>
            <span class="muted">It never settles there. What settles is how often k sits at each value.</span></p>
        </div>
      </div>`);
    const sc = new Scene(ctx.el.querySelector('.scene-host')!, 520, 300, w);
    ctx.onLeave(() => sc.destroy());
    const $ = <T extends Element = HTMLElement>(s: string) => ctx.el.querySelector(s) as T;
    const kEl = $('[data-k]'), nEl = $('[data-n]'), up = $('.obar .up'), dn = $('.obar .dn'), upL = $('[data-up]'), dnL = $('[data-dn]');
    const line = $<SVGPolylineElement>('.path'), xmaxEl = $<SVGTextElement>('.xmax');

    const TOTAL = 3000, SLOW = 6;
    const ks = [0];
    const scales = [50, 100, 200, 500, 1000, 2000, 3000];
    const X = (n: number, max: number) => PL + (CW - PL - PR) * n / max;
    const Y = (k: number) => PT + (CH - PT - PB) * (1 - k / N);

    function draw() {
      const k = ks[ks.length - 1], n = ks.length - 1;
      kEl.textContent = String(k);
      nEl.textContent = String(n);
      up.style.width = `${(N - k) / N * 100}%`;
      dn.style.width = `${k / N * 100}%`;
      upL.textContent = `k + 1: ${N - k}/50`;
      dnL.textContent = `k − 1: ${k}/50`;
      const max = scales.find(s => s >= n) ?? TOTAL;
      xmaxEl.textContent = String(max);
      const stride = Math.max(1, Math.floor(ks.length / 1200));
      let pts = '';
      for (let i = 0; i < ks.length; i += stride) pts += `${X(i, max).toFixed(1)},${Y(ks[i]).toFixed(1)} `;
      line.setAttribute('points', pts);
    }
    draw();

    let paused = false, done = false, busy = false, rate = 3, last = 0, acc = 0, lastTick = 0;
    ctx.tap(() => { if (!done) paused = !paused; });

    function restart() {
      Object.assign(w, fresh());
      ks.length = 1; ks[0] = 0;
      sc.sync(); sc.mark(null);
      done = false; paused = false; rate = 3; acc = 0; last = 0;
      ctx.el.querySelectorAll('.half').forEach(e => e.classList.add('hide')); $('.caption').classList.add('hide');
      ctx.centre(null);
      ctx.nextPrimary(false);
      draw();
      loop();
    }

    async function slowStep() {
      busy = true;
      const i = Math.floor(Math.random() * N);
      sc.mark(i);
      await ctx.wait(ctx.reduced ? 60 : 260);
      await sc.move(i, ctx.reduced ? 0 : 380);
      if (!ctx.alive()) return;
      ctx.sound.tick();
      sc.mark(null);
      ks.push(sc.k());
      draw();
      busy = false;
    }

    function finish() {
      done = true;
      ctx.el.querySelectorAll('.half').forEach(e => e.classList.remove('hide'));
      ctx.after(600, () => $('.caption').classList.remove('hide'));
      ctx.after(1400, () => { ctx.nextPrimary(true); ctx.centre({ label: 'Run again', onClick: restart }); });
    }

    function loop() {
      ctx.frame(now => {
        if (done) return false;
        const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
        last = now;
        if (paused || busy) return;
        // The first few steps, one at a time, as before.
        if (ks.length - 1 < SLOW) { void slowStep(); return; }
        // Then faster and faster: the rate doubles every 0.7 s, up to 600 steps a second.
        rate = Math.min(600, rate * 2 ** (dt / 0.7));
        acc += rate * dt;
        let moved = false;
        while (acc >= 1 && ks.length - 1 < TOTAL) {
          acc -= 1;
          stepWorld(w);
          ks.push(leftCount(w));
          moved = true;
        }
        if (moved) {
          sc.sync();
          if (now - lastTick > 45) { ctx.sound.tick(); lastTick = now; }
          draw();
        }
        if (ks.length - 1 >= TOTAL) finish();
      });
    }
    ctx.after(600, loop);
  },
};

/** The screens of each chapter, in order. A chapter's page shows only its own. */
export const CHAPTER_SCREENS: Record<number, RScreen[]> = {
  0: CHAPTER0,
  1: [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16],
};
