// Chapter 3 · Level 2, first half: the clock (E3–E11).
// Every screen follows the rhythm: watch → name → symbol (the picture steps back) → ponder.
import { mount, page, type Ctx, type Screen } from '../screen';
import * as M from '../lib/math';
import { crowdHTML, expWait, fmt, setCrowd } from '../lib/viz';

/** Timed beats; with reduced motion they land at once, in order. */
const beats = (ctx: Ctx) => (ms: number, fn: () => void) => ctx.after(ctx.reduced ? 0 : ms, fn);
const show = (el: Element | null) => el?.classList.remove('hide');
const dim = (el: Element | null, on = true) => el?.classList.toggle('dimmed', on);

/** An SVG plot frame: returns markup for axes and the x/y maps. */
function frame(w: number, h: number, xMax: number, yMax: number, o: { xLabel?: string; yLabel?: string; pad?: number; yMin?: number } = {}) {
  const pad = o.pad ?? 36, yMin = o.yMin ?? 0;
  const X = (x: number) => pad + (x / xMax) * (w - pad - 12);
  const Y = (y: number) => h - pad + 8 - ((y - yMin) / (yMax - yMin)) * (h - pad - 16);
  const axes = `
    <line x1="${pad}" y1="${Y(yMin)}" x2="${w - 8}" y2="${Y(yMin)}" style="stroke:var(--secondary-text)" stroke-width="1.5"/>
    <line x1="${pad}" y1="${Y(yMin)}" x2="${pad}" y2="10" style="stroke:var(--hairline)" stroke-width="1.5"/>
    ${o.xLabel ? `<text x="${w - 10}" y="${h - 4}" text-anchor="end" font-family="JetBrains Mono" font-size="13" style="fill:var(--secondary-text)">${o.xLabel}</text>` : ''}
    ${o.yLabel ? `<text x="${pad + 6}" y="20" font-family="JetBrains Mono" font-size="13" style="fill:var(--secondary-text)">${o.yLabel}</text>` : ''}`;
  return { X, Y, axes };
}
const pts = (xs: number[], f: (x: number) => number, X: (x: number) => number, Y: (y: number) => number) =>
  xs.map(x => `${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`).join(' ');
const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/** Rain sounds, at most one every 35 ms so a burst stays soft. */
function softRain(ctx: Ctx) {
  let last = 0;
  return () => { const now = performance.now(); if (now - last > 35) { last = now; ctx.sound.rain(); } };
}

// ---------- E3 · the memoryless clock ----------
export const E3: Screen = ctx => {
  const COUNT = 200, T = 3, SEC = 2.4; // 1 time unit = 2.4 s
  const fr = frame(560, 340, T, 1, { xLabel: 't', yLabel: 'still waiting' });
  const { q, qa } = mount(ctx.el, page('Two hundred rain clocks start together. Watch how many are still waiting.', `
    <div class="paper-area" style="display:flex;gap:40px;padding:12px 0 0">
      <div class="dots dim-able" style="width:420px;display:grid;grid-template-columns:repeat(20,1fr);gap:5px;align-content:start;padding-top:20px">
        ${Array.from({ length: COUNT }, () => '<i style="display:block;width:15px;height:15px;border-radius:8px;background:var(--secondary-text);transition:background .3s"></i>').join('')}
      </div>
      <div style="flex:1 1 auto;display:flex;flex-direction:column;gap:12px">
        <svg viewBox="0 0 560 340" style="width:560px;height:340px" aria-label="Share of clocks still waiting, against time">
          ${fr.axes}
          <polyline class="exact fade hide" fill="none" style="stroke:var(--text)" stroke-width="2" stroke-dasharray="6 5" points="${pts(range(0, T, 90), x => Math.exp(-x), fr.X, fr.Y)}"/>
          <polyline class="emp" fill="none" style="stroke:var(--secondary-text)" stroke-width="3" stroke-linejoin="round"/>
          <polyline class="restart fade hide" fill="none" style="stroke:var(--text)" stroke-width="3" stroke-linejoin="round"/>
          <polyline class="restart fade hide" fill="none" style="stroke:var(--text)" stroke-width="2" stroke-dasharray="6 5" points="${pts(range(0.7, T, 80), x => Math.exp(-(x - 0.7)), fr.X, fr.Y)}"/>
          <line class="sline fade hide" x1="${fr.X(0.7)}" x2="${fr.X(0.7)}" y1="${fr.Y(0)}" y2="${fr.Y(1)}" style="stroke:var(--hairline)" stroke-width="2"/>
          <text class="glabel fade hide" x="${fr.X(1.55)}" y="${fr.Y(0.04)}" font-family="Inter" font-size="15" style="fill:var(--text)" font-weight="600">still waiting after t</text>
          <text class="slabel fade hide" x="${fr.X(0.74)}" y="${fr.Y(1) + 14}" font-family="JetBrains Mono" font-size="13" style="fill:var(--secondary-text)">s</text>
        </svg>
        <div class="mono muted" style="font-size:14px">t = <span class="t">0.00</span> · still waiting <span class="left">200</span></div>
      </div>
    </div>
    <div class="maths" style="position:absolute;left:0;right:0;bottom:6px;display:flex;flex-direction:column;gap:6px">
      <div class="eq fade hide m1">those still waiting at s start over: <b>G(s + t) = G(s) G(t)</b> &nbsp;⇒&nbsp; <b>G(t) = e^{−λt}</b></div>
      <div class="muted fade hide m2" style="font-size:16px">A constant hazard: a chance λ dt of ringing in the next dt, whatever its age. The exponential is the only waiting time with no memory.</div>
    </div>`));
  const dots = Array.from(q('.dots').children) as HTMLElement[];
  const run = () => {
    const rings = Array.from({ length: COUNT }, () => expWait(1)).map((x, i) => ({ x, i })).sort((a, b) => a.x - b.x);
    dots.forEach(d => { d.style.background = 'var(--secondary-text)'; });
    ['exact', 'restart', 'sline', 'glabel', 'slabel', 'm1', 'm2'].forEach(c => qa('.' + c).forEach(e => e.classList.add('hide')));
    dim(q('.dots'), false);
    qa('.restart')[0].setAttribute('points', '');
    const trail: string[] = [`${fr.X(0)},${fr.Y(1)}`];
    let fired = 0;
    const t0 = performance.now(), drip = softRain(ctx);
    ctx.frame(now => {
      const t = Math.min(T, (now - t0) / 1000 / SEC);
      while (fired < COUNT && rings[fired].x <= t) {
        dots[rings[fired].i].style.background = 'var(--sunken)';
        trail.push(`${fr.X(rings[fired].x)},${fr.Y(1 - fired / COUNT)}`, `${fr.X(rings[fired].x)},${fr.Y(1 - (fired + 1) / COUNT)}`);
        fired++; drip();
      }
      q('.emp').setAttribute('points', [...trail, `${fr.X(t)},${fr.Y(1 - fired / COUNT)}`].join(' '));
      q('.t').textContent = t.toFixed(2);
      q('.left').textContent = String(COUNT - fired);
      if (t >= 1 && fired) show(q('.glabel'));
      if (t < T) return true;
      // the survivors at s, rescaled, trace the same curve
      const s = 0.7, still = rings.filter(r => r.x > s).map(r => r.x - s);
      const rs: string[] = [`${fr.X(s)},${fr.Y(1)}`];
      still.forEach((x, j) => { rs.push(`${fr.X(s + x)},${fr.Y(1 - j / still.length)}`, `${fr.X(s + x)},${fr.Y(1 - (j + 1) / still.length)}`); });
      qa('.restart')[0].setAttribute('points', rs.join(' '));
      const b = beats(ctx);
      b(300, () => { show(q('.sline')); show(q('.slabel')); });
      b(900, () => qa('.restart').forEach(show));
      b(2200, () => { show(q('.exact')); show(q('.m1')); dim(q('.dots')); });
      b(3400, () => { show(q('.m2')); ctx.nextPrimary(true); });
      return false;
    });
  };
  ctx.nextPrimary(false);
  ctx.centre({ label: '↺ Again', onClick: run });
  run();
};

// ---------- E4 · what a ticking clock needs ----------
export const E4: Screen = ctx => {
  const T = 4, SEC = 2; // 1 time unit = 2 s
  const row = (cls: string, name: string) => `
    <div class="${cls}" style="display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-family:var(--font-display);font-size:20px;font-weight:700">${name}</span><span class="mono muted small">since the last tick <span class="age">0.00</span></span></div>
      <div class="tl" style="position:relative;height:36px;border-radius:8px;background:var(--raised);overflow:hidden"><div class="head" style="position:absolute;left:0;top:0;bottom:0;width:2px;background:var(--text)"></div></div>
      <div style="display:grid;grid-template-columns:300px 1fr 70px;gap:12px;align-items:center">
        <span class="muted small">chance of a tick in the next 0.1</span>
        <div style="height:14px;border-radius:7px;background:var(--sunken);overflow:hidden"><div class="hz" style="height:14px;width:0;background:var(--text);transition:width .1s"></div></div>
        <span class="mono small hzv">0%</span>
      </div>
      <div class="need muted fade hide" style="font-size:16px"></div>
    </div>`;
  const { q } = mount(ctx.el, page('A metronome and the rain, at the same average rate. Watch the chance of the next tick.', `
    <div class="paper-area" style="display:flex;flex-direction:column;gap:34px;padding:8px 40px 0">
      ${row('met', 'Metronome')}
      ${row('rain', 'Rain')}
      <div class="maths" style="display:grid;grid-template-columns:1fr 1fr;gap:28px">
        <div class="eq fade hide s1" style="font-size:18px">metronome: state = (k, age)<br><span class="muted" style="font-size:15px;font-family:var(--font-body)">P(t) = P^⌊t⌋, a staircase: no slope at 0</span></div>
        <div class="eq fade hide s2" style="font-size:18px">rain: state = k<br><span class="muted" style="font-size:15px;font-family:var(--font-body)">P(t) smooth, and P′(0) exists: that will be Q</span></div>
      </div>
    </div>`));
  const met = q('.met'), rain = q('.rain');
  met.querySelector('.need')!.textContent = 'To predict the next tick, you need the time since the last one.';
  rain.querySelector('.need')!.textContent = 'The chance never moves. Knowing k is enough.';
  const run = () => {
    const mt = range(1, T, T - 1);
    const rt: number[] = []; for (let x = expWait(1); x < T; x += expWait(1)) rt.push(x);
    for (const el of [met, rain]) el.querySelectorAll('.mk').forEach(m => m.remove());
    ['s1', 's2'].forEach(c => q('.' + c).classList.add('hide'));
    for (const el of [met, rain]) el.querySelector('.need')!.classList.add('hide');
    let fm = 0, fr = 0;
    const t0 = performance.now();
    const mark = (el: HTMLElement, x: number) => {
      const m = document.createElement('div');
      m.className = 'mk';
      m.style.cssText = `position:absolute;left:${(x / T) * 100}%;top:7px;width:2px;height:22px;background:var(--text)`;
      el.querySelector('.tl')!.append(m);
    };
    ctx.frame(now => {
      const t = Math.min(T, (now - t0) / 1000 / SEC);
      while (fm < mt.length && mt[fm] <= t) { mark(met, mt[fm]); ctx.sound.metronome(); fm++; }
      while (fr < rt.length && rt[fr] <= t) { mark(rain, rt[fr]); ctx.sound.rain(); fr++; }
      const ageM = t - (fm ? mt[fm - 1] : 0), ageR = t - (fr ? rt[fr - 1] : 0);
      // metronome: a tick comes in the next 0.1 only if the age is within 0.1 of 1
      const hM = ageM >= 0.9 ? 1 : 0, hR = 1 - Math.exp(-0.1);
      met.querySelector<HTMLElement>('.hz')!.style.width = `${hM * 100}%`;
      met.querySelector('.hzv')!.textContent = `${Math.round(hM * 100)}%`;
      rain.querySelector<HTMLElement>('.hz')!.style.width = `${hR * 100}%`;
      rain.querySelector('.hzv')!.textContent = `${Math.round(hR * 100)}%`;
      met.querySelector('.age')!.textContent = ageM.toFixed(2);
      rain.querySelector('.age')!.textContent = ageR.toFixed(2);
      met.querySelector<HTMLElement>('.head')!.style.left = `${(t / T) * 100}%`;
      rain.querySelector<HTMLElement>('.head')!.style.left = `${(t / T) * 100}%`;
      if (t >= 2.2) { show(met.querySelector('.need')); show(rain.querySelector('.need')); }
      if (t < T) return true;
      const b = beats(ctx);
      b(400, () => show(q('.s1')));
      b(1100, () => { show(q('.s2')); ctx.nextPrimary(true); });
      return false;
    });
  };
  ctx.nextPrimary(false);
  ctx.centre({ label: '↺ Again', onClick: run });
  run();
};

// ---------- E5 · N clocks, one clock ----------
export const E5: Screen = ctx => {
  const N = 10, T = 2, SEC = 3, ROW = 26, GAP = 6, MERGED_Y = N * (ROW + GAP) + 26;
  const { q, qa } = mount(ctx.el, page('Ten balls, ten clocks. Each rings on its own, at rate 1.', `
    <div class="paper-area" style="display:flex;gap:28px;padding:4px 0 0">
      <div class="pic dim-able" style="position:relative;width:820px;height:${MERGED_Y + ROW + 10}px">
        ${Array.from({ length: N }, (_, i) => `
          <div style="position:absolute;left:0;top:${i * (ROW + GAP)}px;width:20px;height:20px;margin-top:3px;border-radius:10px;background:var(--secondary-text);transition:background .25s" class="b"></div>
          <div class="tl" style="position:absolute;left:34px;right:0;top:${i * (ROW + GAP)}px;height:${ROW}px;border-radius:6px;background:var(--raised)"></div>`).join('')}
        <div class="one fade hide" style="position:absolute;left:34px;right:0;top:${MERGED_Y}px;height:${ROW}px;border-radius:6px;background:var(--raised)"></div>
        <div class="marks" style="position:absolute;left:34px;right:0;top:0;bottom:0"></div>
        <div class="ringers mono muted fade hide" style="position:absolute;left:34px;right:0;top:${MERGED_Y + ROW + 6}px;font-size:13px;white-space:nowrap;overflow:hidden"></div>
      </div>
      <div style="flex:1 1 auto;display:flex;flex-direction:column;gap:18px;padding-top:40px">
        <div class="l1 fade hide label" style="font-size:18px">10 clocks × rate 1</div>
        <div class="l2 fade hide label" style="font-size:18px">= 1 clock × rate 10</div>
        <div class="l3 fade hide muted" style="font-size:16px;line-height:1.45">and the ball that rings is a random pick: each is equally likely to be first</div>
        <div class="l4 fade hide eq big" style="margin-top:12px">λ = N</div>
        <div class="l5 fade hide muted small" style="line-height:1.5">The first of N rate-1 waits is a rate-N wait. Rain on the whole urn is exactly the random pick, on a Poisson clock.</div>
      </div>
    </div>`));
  const ticks: { x: number; i: number }[] = [];
  for (let i = 0; i < N; i++) for (let x = expWait(1); x < T; x += expWait(1)) ticks.push({ x, i });
  ticks.sort((a, b) => a.x - b.x);
  const marks = q('.marks'), balls = qa('.b');
  const els = ticks.map(({ x, i }) => {
    const m = document.createElement('div');
    m.style.cssText = `position:absolute;left:${(x / T) * 100}%;top:${i * (ROW + GAP) + 4}px;width:2px;height:${ROW - 8}px;background:var(--text);opacity:0;transition:top 1.4s var(--ease-camera),opacity .2s`;
    marks.append(m);
    return m;
  });
  q('.ringers').textContent = 'ringers: ' + ticks.map(t => t.i + 1).join(' ');
  let fired = 0;
  const t0 = performance.now();
  const b = beats(ctx);
  ctx.nextPrimary(false);
  ctx.frame(now => {
    const t = Math.min(T, (now - t0) / 1000 / SEC);
    while (fired < ticks.length && ticks[fired].x <= t) {
      const { i } = ticks[fired];
      els[fired].style.opacity = '1';
      balls[i].style.background = 'var(--forward)';
      ctx.after(260, () => { balls[i].style.background = 'var(--secondary-text)'; });
      ctx.sound.rain();
      fired++;
    }
    if (t < T) return true;
    b(200, () => show(q('.l1')));
    b(1200, () => { show(q('.one')); els.forEach(e => { e.style.top = `${MERGED_Y + 4}px`; }); });
    b(2700, () => show(q('.l2')));
    b(3400, () => { show(q('.l3')); show(q('.ringers')); });
    b(4600, () => { show(q('.l4')); dim(q('.pic')); });
    b(5400, () => { show(q('.l5')); ctx.nextPrimary(true); });
    return false;
  });
  els.forEach(e => { e.style.opacity = '0'; });
};

// ---------- E6 · from P to Q ----------
export const E6: Screen = ctx => {
  const N = 10;
  const { q, qa } = mount(ctx.el, page('Look at a short time dt. Either one clock rings, or nothing happens.', `
    <div class="paper-area" style="display:flex;gap:44px;padding:8px 0 0">
      <svg class="pic dim-able" viewBox="0 0 560 330" style="width:540px;height:318px;flex:none" aria-label="In a short time dt: a tick with chance λ dt, else nothing">
        <circle cx="60" cy="165" r="26" style="fill:var(--secondary-text)"/>
        <text x="60" y="171" text-anchor="middle" font-family="JetBrains Mono" font-size="17" style="fill:var(--background)">k</text>
        <g class="up fade hide">
          <path d="M92 150 C 170 70, 240 60, 300 70" fill="none" style="stroke:var(--text)" stroke-width="2.5"/>
          <text x="320" y="64" font-family="Inter" font-size="17" font-weight="600" style="fill:var(--text)">a tick</text>
          <text x="320" y="88" font-family="JetBrains Mono" font-size="16" style="fill:var(--secondary-text)">chance λ dt → move by P</text>
        </g>
        <g class="down fade hide">
          <path d="M92 180 C 170 260, 240 270, 300 260" fill="none" style="stroke:var(--secondary-text)" stroke-width="2.5" stroke-dasharray="7 6"/>
          <text x="320" y="254" font-family="Inter" font-size="17" font-weight="600" style="fill:var(--text)">nothing</text>
          <text x="320" y="278" font-family="JetBrains Mono" font-size="16" style="fill:var(--secondary-text)">1 − λ dt → stay: I</text>
        </g>
      </svg>
      <div style="flex:1 1 auto;display:flex;flex-direction:column;gap:10px;padding-top:28px">
        <div class="eq big fade hide e1">P(dt) ≈ (1 − λdt) I + λdt P</div>
        <div class="eq big fade hide e2">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= I + λ(P − I) dt</div>
        <div class="eq big fade hide e3" style="font-weight:600">Q = λ(P − I) = P′(0)</div>
        <div class="muted fade hide e4" style="font-size:16px;line-height:1.45">Qᵢⱼ is the number of jumps i → j per unit time spent in i. Its rows sum to 0, not 1.</div>
      </div>
    </div>
    <div class="check fade hide" style="position:absolute;left:0;bottom:6px;display:flex;flex-direction:column;gap:6px">
      <span class="muted small">the slope at 0, measured on the urn (N = 10, from k = 3 to k = 4): (P(dt)₃₄ − 0) / dt</span>
      <div class="mono" style="display:flex;gap:28px;font-size:17px">${[0.1, 0.01, 0.001].map(dt => `<span>dt = ${dt}: <b class="sl"></b></span>`).join('')}<span>→ Q₃₄ = N · P₃₄ = <b>7</b></span></div>
    </div>`));
  [0.1, 0.01, 0.001].forEach((dt, i) => { qa('.sl')[i].textContent = fmt(M.rainLaw(N, 3, dt)[4] / dt, 3); });
  const b = beats(ctx);
  ctx.nextPrimary(false);
  b(500, () => show(q('.up')));
  b(1300, () => show(q('.down')));
  b(2600, () => show(q('.e1')));
  b(3600, () => { show(q('.e2')); dim(q('.pic')); });
  b(4600, () => show(q('.e3')));
  b(5600, () => show(q('.e4')));
  b(6600, () => { show(q('.check')); ctx.nextPrimary(true); });
};

// ---------- E7 · the urn's Q ----------
export const E7: Screen = ctx => {
  const N = 10, Q = M.urnQ(N), C = 36;
  const cells = Q.map((r, k) => r.map((x, j) => `<div class="c" data-k="${k}" style="width:${C}px;height:${C - 6}px;display:flex;align-items:center;justify-content:center;border-radius:4px;font-size:13px;opacity:0;transition:opacity .3s,background .3s;${j === k ? 'background:var(--text);color:var(--background);font-weight:600' : x ? 'background:var(--forward-fill);color:var(--forward);font-weight:600' : 'color:var(--hairline)'}">${x}</div>`).join('')
    + `<div class="c sum mono" data-k="${k}" style="width:${C}px;height:${C - 6}px;display:flex;align-items:center;justify-content:center;font-size:13px;color:var(--secondary-text);opacity:0;transition:opacity .3s">0</div>`).join('');
  const { q, qa } = mount(ctx.el, page('Write the rates down for the urn: from k, up at rate N − k, down at rate k.', `
    <div class="paper-area" style="display:flex;gap:48px;padding:0">
      <div style="display:flex;flex-direction:column;gap:6px">
        <div class="mono muted" style="display:grid;grid-template-columns:repeat(${N + 2},${C}px);gap:3px;font-size:12px;text-align:center">${Array.from({ length: N + 1 }, (_, j) => `<span>${j}</span>`).join('')}<span>Σ</span></div>
        <div class="grid mono" style="display:grid;grid-template-columns:repeat(${N + 2},${C}px);gap:3px">${cells}</div>
      </div>
      <div style="flex:1 1 auto;display:flex;flex-direction:column;gap:14px;padding-top:24px">
        <div class="row mono fade hide" style="font-size:17px;min-height:26px"></div>
        <div class="fade hide n1 eq"><span class="fw">aₖ = Qₖ,ₖ₊₁ = N − k</span> <span class="muted small" style="font-family:var(--font-body)">balls in B, each at rate 1</span></div>
        <div class="fade hide n2 eq"><span class="fw">bₖ = Qₖ,ₖ₋₁ = k</span> <span class="muted small" style="font-family:var(--font-body)">balls in A, each at rate 1</span></div>
        <div class="fade hide n3 eq"><b>Qₖₖ = −N</b> <span class="muted small" style="font-family:var(--font-body)">all N balls can always move</span></div>
        <div class="fade hide n4 muted" style="font-size:16px;line-height:1.45">Only neighbours. Every row sums to 0. And Q = N(P − I), with the P you met one pick at a time.</div>
      </div>
    </div>`));
  const b = beats(ctx);
  ctx.nextPrimary(false);
  for (let k = 0; k <= N; k++) b(300 + k * 260, () => { qa(`.c[data-k="${k}"]`).forEach(c => { c.style.opacity = '1'; }); ctx.sound.tick(); });
  const after = 300 + (N + 1) * 260;
  b(after + 400, () => show(q('.n1')));
  b(after + 1200, () => show(q('.n2')));
  b(after + 2000, () => show(q('.n3')));
  b(after + 2900, () => { show(q('.n4')); ctx.nextPrimary(true); show(q('.row')); });
  // then read it row by row, slowly
  let k = 3;
  b(after + 3200, () => ctx.every(1600, () => {
    qa('.c').forEach(c => { c.style.outline = c.dataset.k === String(k) ? '2px solid var(--text)' : 'none'; });
    q('.row').textContent = `from k = ${k}: up at ${N - k}, down at ${k}, leave at ${N}`;
    k = (k + 1) % (N + 1);
  }));
};

// ---------- E8 · λ = 1 or λ = N? ----------
export const E8: Screen = ctx => {
  const { q } = mount(ctx.el, page('Each ball switches urns at rate 1. In Q = λ(P − I), what is λ?', `
    <div class="paper-area" style="display:flex;flex-direction:column;align-items:center;gap:30px;padding-top:30px">
      <div class="balls" style="display:flex;gap:18px;align-items:center">${Array.from({ length: 10 }, () => '<span style="width:34px;height:34px;border-radius:17px;background:var(--secondary-text);transition:background .25s"></span>').join('')}<span class="muted" style="margin-left:14px;font-size:16px">each ball: its own clock, rate 1</span></div>
      <div class="mono" style="font-size:44px">Q = <b>λ</b>(P − I), &nbsp;λ = <span class="muted">?</span></div>
      <div class="cmp fade hide" style="width:900px;display:flex;flex-direction:column;gap:14px">
        <div style="display:grid;grid-template-columns:120px 1fr 260px;gap:14px;align-items:center"><span class="mono">λ = N</span><div class="tlN" style="position:relative;height:30px;border-radius:6px;background:var(--raised)"></div><span class="small muted">each ball switches <b class="mono" style="color:var(--text)">1.0</b> times per unit</span></div>
        <div style="display:grid;grid-template-columns:120px 1fr 260px;gap:14px;align-items:center"><span class="mono">λ = 1</span><div class="tl1" style="position:relative;height:30px;border-radius:6px;background:var(--raised)"></div><span class="small muted">each ball switches <b class="mono" style="color:var(--text)">0.1</b> times per unit</span></div>
      </div>
      <div class="answer ans" style="width:900px;display:none">
        <div class="kicker">Our answer · if you got the idea, you got it</div>
        <div class="main">λ = N. Ten clocks of rate 1 ring, all together, at rate 10. So Q = N(P − I), and Qₖₖ = −N.</div>
        <div class="sub">λ = 1 is a fine chain too, only N times slower: each ball would switch once every N units of time. And dt stays infinitesimal: 1/N is the mean wait between switches, and that wait is itself random.</div>
      </div>
    </div>`));
  const fill = (el: HTMLElement, rate: number) => {
    el.replaceChildren();
    for (let x = expWait(rate); x < 4; x += expWait(rate)) {
      const m = document.createElement('div');
      m.style.cssText = `position:absolute;left:${(x / 4) * 100}%;top:5px;width:2px;height:20px;background:var(--text)`;
      el.append(m);
    }
  };
  // the picture first: each ball flashes when its own rate-1 clock rings (1 time unit = 1.5 s)
  Array.from(q('.balls').children).slice(0, 10).forEach(el => {
    const b = el as HTMLElement;
    const ring = () => ctx.after(expWait(1) * 1500, () => {
      b.style.background = 'var(--forward)';
      ctx.sound.rain();
      ctx.after(260, () => { b.style.background = 'var(--secondary-text)'; });
      ring();
    });
    ring();
  });
  let shown = false;
  const draw = () => {
    q('.ans').style.display = shown ? 'flex' : 'none';
    q('.cmp').classList.toggle('hide', !shown);
    if (shown) { fill(q('.tlN'), 10); fill(q('.tl1'), 1); }
    ctx.centre({ label: shown ? 'Hide our answer' : 'Show our answer', primary: !shown, onClick: () => { shown = !shown; draw(); } });
    ctx.nextPrimary(shown);
  };
  draw();
};

// ---------- E9 · rates compound ----------
export const E9: Screen = ctx => {
  const r = 2, fr = frame(600, 380, 1, 8, { xLabel: 't', yLabel: 'growth' });
  const dts = [0.5, 0.25, 0.1, 0.01];
  const stair = (dt: number) => {
    const p: string[] = [];
    let y = 1;
    for (let i = 0; i < Math.round(1 / dt); i++) { const x0 = i * dt, x1 = x0 + dt; p.push(`${fr.X(x0)},${fr.Y(y)}`, `${fr.X(x1)},${fr.Y(y)}`); y *= 1 + r * dt; p.push(`${fr.X(x1)},${fr.Y(y)}`); }
    return p.join(' ');
  };
  const { q, qa } = mount(ctx.el, page('Interest at rate r = 2, compounded more and more often.', `
    <div class="paper-area" style="display:flex;gap:40px;padding:0">
      <svg class="pic dim-able" viewBox="0 0 600 380" style="width:600px;height:380px;flex:none" aria-label="Compounding at finer steps approaches e to the r t">
        ${fr.axes}
        ${dts.map(dt => `<polyline class="st fade hide" fill="none" style="stroke:var(--secondary-text)" stroke-width="2" points="${stair(dt)}"/>`).join('')}
        <polyline class="ex fade hide" fill="none" style="stroke:var(--text)" stroke-width="3" points="${pts(range(0, 1, 60), x => Math.exp(r * x), fr.X, fr.Y)}"/>
      </svg>
      <div style="flex:1 1 auto;display:flex;flex-direction:column;gap:10px;padding-top:12px">
        <div class="mono" style="display:grid;grid-template-columns:auto auto;gap:6px 22px;font-size:17px;justify-content:start">
          ${dts.map(dt => `<span class="rw fade hide">dt = ${dt}</span><span class="rw fade hide">(1 + r dt)^{1/dt} = ${fmt((1 + r * dt) ** (1 / dt), 2)}</span>`).join('')}
          <span class="rx fade hide"><b>dt → 0</b></span><span class="rx fade hide"><b>e^{r} = ${fmt(Math.exp(r), 3)}</b></span>
        </div>
        <div class="m1 fade hide muted" style="font-size:16px;margin-top:12px">r is a speed, per instant. e^{rt} is the distance it compounds to.</div>
        <div class="m2 fade hide eq big" style="font-weight:600">P(t) = lim (I + Q dt)^{t/dt} = e^{tQ}</div>
        <div class="m3 fade hide muted" style="font-size:16px">Q is the rate; P(t) is what it compounds to over a time t.</div>
      </div>
    </div>`));
  const b = beats(ctx);
  ctx.nextPrimary(false);
  dts.forEach((_, i) => b(400 + i * 1100, () => {
    qa('.st').forEach((s, j) => { s.classList.toggle('hide', j > i); (s as HTMLElement).style.opacity = j === i ? '1' : j < i ? '0.35' : '0'; });
    qa('.rw').slice(0, 2 * (i + 1)).forEach(show);
    ctx.sound.tick();
  }));
  b(400 + dts.length * 1100 + 200, () => { show(q('.ex')); qa('.rx').forEach(show); });
  b(400 + dts.length * 1100 + 1300, () => show(q('.m1')));
  b(400 + dts.length * 1100 + 2400, () => { show(q('.m2')); dim(q('.pic')); });
  b(400 + dts.length * 1100 + 3400, () => { show(q('.m3')); ctx.nextPrimary(true); });
};

// ---------- E10 · e^{tQ} as a mix of steps ----------
export const E10: Screen = ctx => {
  const N = 10, T = 1, SEC = 7, NMAX = 24;
  const { q, qa } = mount(ctx.el, page('The rain is a metronome that has ticked a random number of times.', `
    <div class="paper-area" style="display:flex;gap:40px;padding:0">
      <div class="pic dim-able" style="width:560px;display:flex;flex-direction:column;gap:8px">
        <span class="label">how many picks by time t &nbsp;<span class="mono muted" style="font-weight:400">Poisson(Nt)</span></span>
        <div class="w" style="height:150px;display:flex;align-items:flex-end;gap:3px;border-bottom:1.5px solid var(--secondary-text)">${Array.from({ length: NMAX + 1 }, () => '<i style="flex:1 1 0;background:var(--text);opacity:.75;border-radius:2px 2px 0 0;transition:height .15s"></i>').join('')}</div>
        <div class="mono muted" style="display:flex;justify-content:space-between;font-size:12px"><span>n = 0</span><span>${NMAX}</span></div>
        <span class="label fw" style="margin-top:10px">the crowd: each n’s crowd π₀Pⁿ, weighted and added</span>
        <div class="cw">${crowdHTML(N, 170, 6)}</div>
      </div>
      <div style="flex:1 1 auto;display:flex;flex-direction:column;gap:12px;padding-top:6px">
        <div class="mono muted small">t = <span class="t">0.00</span> · mean picks Nt = <span class="nt">0.0</span></div>
        <div class="m1 fade hide eq" style="font-size:19px">e^{tQ} = Σₙ e^{−λt} (λt)ⁿ / n! · Pⁿ</div>
        <div class="m2 fade hide muted" style="font-size:16px;line-height:1.45">Odd and even n mix, so the crowd never alternates. The staircase P^⌊t⌋ becomes smooth.</div>
        <div class="m3 fade hide" style="margin-top:8px;display:flex;flex-direction:column;gap:6px">
          <span class="muted small">how much of its gap the mean keeps at t = 1</span>
          <div class="mono" style="display:grid;grid-template-columns:auto auto;gap:4px 20px;font-size:16px;justify-content:start">
            <span>picks, N = 10</span><span>(1 − 2/N)ᴺ = ${fmt((1 - 2 / 10) ** 10, 3)}</span>
            <span>picks, N = 100</span><span>(1 − 2/N)ᴺ = ${fmt((1 - 2 / 100) ** 100, 3)}</span>
            <span><b>rain, any N</b></span><span><b>e⁻² = ${fmt(Math.exp(-2), 3)}</b></span>
          </div>
        </div>
      </div>
    </div>`));
  const bars = qa('.w i');
  let done = false;
  const t0 = performance.now();
  ctx.nextPrimary(false);
  ctx.frame(now => {
    const t = Math.min(T, (now - t0) / 1000 / SEC);
    const w = M.poisson(N * t, NMAX), mx = Math.max(...w);
    bars.forEach((el, n) => { el.style.height = `${(140 * w[n]) / mx}px`; });
    setCrowd(q('.cw'), M.uniformized(N, t, undefined, 80), { height: 170 });
    q('.t').textContent = t.toFixed(2);
    q('.nt').textContent = (N * t).toFixed(1);
    if (t > 0.35) show(q('.m1'));
    if (t > 0.7) show(q('.m2'));
    if (t < T) return true;
    if (!done) {
      done = true;
      const b = beats(ctx);
      b(600, () => { show(q('.m3')); dim(q('.pic')); ctx.nextPrimary(true); });
    }
    return false;
  });
};

// ---------- E11 · dP/dt = PQ = QP ----------
export const E11: Screen = ctx => {
  const N = 10, t = 0.5;
  const Pt = Array.from({ length: N + 1 }, (_, k) => M.rainLaw(N, k, t));
  const Q = M.urnQ(N);
  const mul = (A: M.Mat, B: M.Mat) => A.map(r => B[0].map((_, j) => r.reduce((s, x, i) => s + x * B[i][j], 0)));
  const PQ = mul(Pt, Q), QP = mul(Q, Pt);
  const gap = Math.max(...PQ.flatMap((r, i) => r.map((x, j) => Math.abs(x - QP[i][j]))));
  // the long piece t is pale, the short piece dt is ink
  const seg = (label: string, w: number, short: boolean) =>
    `<div style="flex:${w} 1 0;${short ? 'background:var(--text);color:var(--background)' : 'background:var(--sunken)'};display:flex;align-items:center;justify-content:center">${label}</div>`;
  const bar = (parts: string) => `<div class="pic dim-able" style="display:flex;height:44px;border-radius:8px;overflow:hidden;font-family:var(--font-maths);font-size:16px">${parts}</div>`;
  const { q } = mount(ctx.el, page('Cut the time from 0 to t + dt in two. Either cut gives the same P(t + dt).', `
    <div class="paper-area" style="display:grid;grid-template-columns:1fr 1fr;gap:48px;padding:8px 0 0">
      <div style="display:flex;flex-direction:column;gap:14px">
        <span class="label">t, then dt</span>
        ${bar(seg('P(t)', 8.6, false) + seg('P(dt)', 1.4, true))}
        <div class="a1 fade hide eq">P(t + dt) = P(t) P(dt)<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;≈ P(t)(I + Q dt)</div>
        <div class="a2 fade hide eq big fw" style="font-weight:600">dP/dt = P Q</div>
        <div class="a3 fade hide fw" style="font-size:16px">→ forward: rows move, dp/dt = pQ</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:14px">
        <span class="label">dt, then t</span>
        ${bar(seg('P(dt)', 1.4, true) + seg('P(t)', 8.6, false))}
        <div class="b1 fade hide eq">P(t + dt) = P(dt) P(t)<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;≈ (I + Q dt) P(t)</div>
        <div class="b2 fade hide eq big bw" style="font-weight:600">dP/dt = Q P</div>
        <div class="b3 fade hide bw" style="font-size:16px">← backward: columns move, du/dt = Qu</div>
      </div>
    </div>
    <div class="c1 fade hide" style="position:absolute;left:0;right:0;bottom:6px;display:flex;flex-direction:column;gap:6px">
      <div style="font-size:17px">They agree because Q is constant: it commutes with every e^{tQ}.</div>
      <div class="mono muted small">on the urn at t = ${t}: largest |(PQ − QP)ᵢⱼ| = ${gap.toExponential(1)}</div>
    </div>`));
  const b = beats(ctx);
  ctx.nextPrimary(false);
  b(600, () => show(q('.a1')));
  b(1500, () => show(q('.b1')));
  b(2600, () => { show(q('.a2')); show(q('.b2')); });
  b(3600, () => { show(q('.a3')); show(q('.b3')); q('.paper-area').querySelectorAll('.pic').forEach(p => dim(p)); });
  b(4700, () => { show(q('.c1')); ctx.nextPrimary(true); });
};
