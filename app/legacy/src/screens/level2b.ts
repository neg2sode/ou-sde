// Chapter 3 · Level 2, second half: the crowd forward (E12–E16) and the prices backward (E18–E21).
import { mount, page, type Ctx, type Screen } from '../screen';
import * as M from '../lib/math';
import { crowdHTML, expWait, fmt, setCrowd, tag } from '../lib/viz';

const beats = (ctx: Ctx) => (ms: number, fn: () => void) => ctx.after(ctx.reduced ? 0 : ms, fn);
const show = (el: Element | null) => el?.classList.remove('hide');
const dim = (el: Element | null, on = true) => el?.classList.toggle('dimmed', on);
const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

function frame(w: number, h: number, xMax: number, yMin: number, yMax: number, o: { xLabel?: string; yLabel?: string; pad?: number } = {}) {
  const pad = o.pad ?? 40;
  const X = (x: number) => pad + (x / xMax) * (w - pad - 12);
  const Y = (y: number) => h - pad + 8 - ((y - yMin) / (yMax - yMin)) * (h - pad - 16);
  const axes = `
    <line x1="${pad}" y1="${Y(Math.max(yMin, 0))}" x2="${w - 8}" y2="${Y(Math.max(yMin, 0))}" style="stroke:var(--secondary-text)" stroke-width="1.5"/>
    <line x1="${pad}" y1="${Y(yMin)}" x2="${pad}" y2="10" style="stroke:var(--hairline)" stroke-width="1.5"/>
    ${o.xLabel ? `<text x="${w - 10}" y="${h - 4}" text-anchor="end" font-family="JetBrains Mono" font-size="13" style="fill:var(--secondary-text)">${o.xLabel}</text>` : ''}
    ${o.yLabel ? `<text x="${pad + 6}" y="20" font-family="JetBrains Mono" font-size="13" style="fill:var(--secondary-text)">${o.yLabel}</text>` : ''}`;
  return { X, Y, axes };
}
const pts = (xs: number[], f: (x: number) => number, X: (x: number) => number, Y: (y: number) => number) =>
  xs.map(x => `${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`).join(' ');

// ---------- E12 · inflow − outflow, with a crowd ----------
export const E12: Screen = ctx => {
  const N = 10, H = 260, T = 1.6, SEC = 8;
  const { q, qa } = mount(ctx.el, page('Pick one slot of the crowd. Count what flows in, and what flows out.', `
    <div class="paper-area" style="display:flex;gap:36px;padding:0">
      <div class="pic" style="width:640px;display:flex;flex-direction:column;gap:6px">
        <div style="position:relative;height:44px" class="arrows mono">
          <span class="inL fw" style="position:absolute;top:4px;transform:translateX(-50%);line-height:1;transition:font-size .2s"></span>
          <span class="inR fw" style="position:absolute;top:4px;transform:translateX(-50%);line-height:1;transition:font-size .2s"></span>
          <span class="out muted" style="position:absolute;top:4px;transform:translateX(-50%);line-height:1;transition:font-size .2s"></span>
        </div>
        <div class="cw no-axis">${crowdHTML(N, H, 6)}</div>
        <div style="display:flex;gap:6px" class="pickers">${Array.from({ length: N + 1 }, (_, k) => `<button data-k="${k}" aria-label="Look at slot k = ${k}" style="flex:1 1 0;height:44px;border:none;background:transparent;border-radius:8px;font-family:var(--font-maths);font-size:13px"></button>`).join('')}</div>
        <div class="muted small">tap a k to look at another slot</div>
      </div>
      <div style="flex:1 1 auto;display:flex;flex-direction:column;gap:10px;padding-top:6px">
        <div class="mono muted small">t = <span class="t">0.00</span></div>
        <div class="mono" style="display:grid;grid-template-columns:auto auto;gap:6px 18px;font-size:16px;justify-content:start">
          <span class="fw">in from k − 1</span><span class="vL"></span>
          <span class="fw">in from k + 1</span><span class="vR"></span>
          <span class="muted">out to both</span><span class="vO"></span>
          <span><b>change</b></span><span><b class="vD"></b></span>
        </div>
        <div class="n1 fade hide muted" style="font-size:16px;line-height:1.45;margin-top:6px">In from the neighbours, at their rates. Out at your own.</div>
        <div class="n2 fade hide eq" style="font-size:16px">dp<sub>k</sub>/dt = (N − k + 1) p<sub>k−1</sub> + (k + 1) p<sub>k+1</sub> − N p<sub>k</sub></div>
        <div class="n3 fade hide eq big fw" style="font-weight:600">every slot at once: dp/dt = pQ</div>
      </div>
    </div>`));
  let k = 3, t = 0;
  const cols = () => qa('.crowd > div');
  const draw = () => {
    const p = M.rainLaw(N, 0, t);
    setCrowd(q('.cw'), p, { height: H });
    const inL = k > 0 ? (N - k + 1) * p[k - 1] : 0, inR = k < N ? (k + 1) * p[k + 1] : 0, out = N * p[k];
    const xs = (kk: number) => `${((kk + 0.5) / (N + 1)) * 100}%`;
    const size = (v: number) => `${Math.round(12 + 30 * Math.min(1, v / 4))}px`;
    Object.assign(q('.inL').style, { left: xs(k - 0.5), fontSize: size(inL), opacity: k > 0 ? '1' : '0' });
    q('.inL').textContent = '→';
    Object.assign(q('.inR').style, { left: xs(k + 0.5), fontSize: size(inR), opacity: k < N ? '1' : '0' });
    q('.inR').textContent = '←';
    Object.assign(q('.out').style, { left: xs(k), fontSize: size(out) });
    q('.out').textContent = '↕';
    cols().forEach((c, j) => { (c.firstElementChild as HTMLElement).style.opacity = j === k ? '1' : '0.35'; });
    qa('.pickers button').forEach((b, j) => { b.textContent = String(j); b.style.background = j === k ? 'var(--sunken)' : 'transparent'; b.style.fontWeight = j === k ? '600' : '400'; });
    q('.vL').textContent = k > 0 ? `${N - k + 1} × ${fmt(p[k - 1], 3)} = ${fmt(inL, 3)}` : '—';
    q('.vR').textContent = k < N ? `${k + 1} × ${fmt(p[k + 1], 3)} = ${fmt(inR, 3)}` : '—';
    q('.vO').textContent = `${N} × ${fmt(p[k], 3)} = ${fmt(out, 3)}`;
    const d = inL + inR - out;
    q('.vD').textContent = `${d >= 0 ? '+' : '−'}${fmt(Math.abs(d), 3)}`;
    q('.t').textContent = t.toFixed(2);
  };
  q('.pickers').addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-k]');
    if (b) { k = Number(b.dataset.k); draw(); }
  });
  const t0 = performance.now(), bt = beats(ctx);
  ctx.nextPrimary(false);
  bt(2600, () => show(q('.n1')));
  bt(5200, () => show(q('.n2')));
  bt(8400, () => { show(q('.n3')); ctx.nextPrimary(true); });
  ctx.frame(now => {
    t = ((now - t0) / 1000 / SEC) % T;
    draw();
  });
};

// ---------- E13 · the sign of the outflow ----------
export const E13: Screen = ctx => {
  const N = 10, k = 3, Q = M.urnQ(N), C = 34;
  const cells = Q.map((r, i) => r.map((x, j) => `<div class="c" data-col="${j}" data-row="${i}" style="width:${C}px;height:${C - 8}px;display:flex;align-items:center;justify-content:center;border-radius:4px;font-size:12px;transition:background .5s,color .5s;color:${x ? 'var(--text)' : 'var(--hairline)'}">${x}</div>`).join('')).join('');
  const { q, qa } = mount(ctx.el, page('Read column k of Q: who arrives at k, and who leaves it.', `
    <div class="paper-area" style="display:flex;gap:44px;padding:0">
      <div class="pic dim-able" style="display:flex;flex-direction:column;gap:4px">
        <div class="mono muted" style="display:grid;grid-template-columns:repeat(${N + 1},${C}px);gap:3px;font-size:11px;text-align:center">${Array.from({ length: N + 1 }, (_, j) => `<span>${j === k ? 'k' : j}</span>`).join('')}</div>
        <div class="mono" style="display:grid;grid-template-columns:repeat(${N + 1},${C}px);gap:3px">${cells}</div>
      </div>
      <div style="flex:1 1 auto;display:flex;flex-direction:column;gap:12px;padding-top:10px">
        <div class="s1 fade hide eq" style="font-size:19px">(pQ)ₖ = Σⱼ pⱼ Qⱼₖ</div>
        <div class="s2 fade hide eq" style="font-size:19px">= p₂ Q₂₃ + p₃ Q₃₃ + p₄ Q₄₃</div>
        <div class="s3 fade hide eq" style="font-size:19px">= <span class="fw">8 p₂</span> + <b>(−10) p₃</b> + <span class="fw">4 p₄</span></div>
        <div class="s4 fade hide muted" style="font-size:16px;line-height:1.45">The arrivals come in at the neighbours’ rates. The diagonal Qₖₖ = −N is already negative: it <i>is</i> the outflow.</div>
        <div class="s5 fade hide" style="display:flex;flex-direction:column;gap:6px;margin-top:6px">
          <div class="mono" style="font-size:17px;color:var(--secondary-text)"><s>dpₖ/dt = … − Qₖₖ pₖ</s> &nbsp;<span style="font-family:var(--font-body);font-size:14px">counts the sign twice</span></div>
          <div class="mono" style="font-size:17px">dpₖ/dt = … <b>+ Qₖₖ pₖ</b> = … − N pₖ</div>
        </div>
      </div>
    </div>`));
  const bt = beats(ctx);
  ctx.nextPrimary(false);
  bt(500, () => qa(`.c[data-col="${k}"]`).forEach(c => {
    const i = Number(c.dataset.row);
    if (i === k) { c.style.background = 'var(--text)'; c.style.color = 'var(--background)'; }
    else if (Q[i][k]) { c.style.background = 'var(--forward-fill)'; c.style.color = 'var(--forward)'; }
    else c.style.background = 'var(--raised)';
  }));
  bt(1400, () => show(q('.s1')));
  bt(2400, () => show(q('.s2')));
  bt(3400, () => show(q('.s3')));
  bt(4600, () => { show(q('.s4')); dim(q('.pic')); });
  bt(6000, () => { show(q('.s5')); ctx.nextPrimary(true); });
};

// ---------- E15 · zero flux → binomial ----------
export const E15: Screen = ctx => {
  const N = 10, H = 300;
  const w = [1];
  for (let k = 0; k < N; k++) w.push((w[k] * (N - k)) / (k + 1));
  const { q, qa } = mount(ctx.el, page('At rest, each wall carries as much one way as the other. Build the crowd wall by wall.', `
    <div class="paper-area" style="display:flex;flex-direction:column;gap:8px;padding:0 40px">
      <div style="position:relative;height:30px">${Array.from({ length: N }, (_, k) => `<span class="ratio mono muted fade hide" style="position:absolute;left:${((k + 1) / (N + 1)) * 100}%;transform:translateX(-50%);font-size:13px;white-space:nowrap">×${N - k}/${k + 1}</span>`).join('')}</div>
      <div style="position:relative;height:22px">${Array.from({ length: N + 1 }, (_, k) => `<span class="val mono fade hide" style="position:absolute;left:${((k + 0.5) / (N + 1)) * 100}%;transform:translateX(-50%);font-size:14px;font-weight:600">${w[k]}</span>`).join('')}</div>
      <div class="cw">${crowdHTML(N, H, 8)}</div>
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:8px;min-height:60px">
        <div style="display:flex;flex-direction:column;gap:4px">
          <span class="m1 fade hide eq" style="font-size:18px">every wall: πₖ (N − k) = πₖ₊₁ (k + 1) &nbsp;→&nbsp; πₖ₊₁ / πₖ = (N − k)/(k + 1)</span>
          <span class="m2 fade hide muted" style="font-size:16px">the products are 1, 10, 45, 120, 210, 252, …: the binomial coefficients. They add to 2¹⁰ = 1024.</span>
        </div>
        <span class="m3 fade hide eq big fw" style="font-weight:600">πₖ = C(N, k) / 2ᴺ</span>
      </div>
    </div>`));
  const bt = beats(ctx);
  const shown = new Array(N + 1).fill(0);
  const draw = () => setCrowd(q('.cw'), shown, { height: H, max: 252 });
  draw();
  ctx.nextPrimary(false);
  for (let k = 0; k <= N; k++) bt(600 + k * 650, () => {
    shown[k] = w[k];
    draw();
    show(qa('.val')[k]);
    if (k > 0) show(qa('.ratio')[k - 1]);
    ctx.sound.tick();
  });
  const end = 600 + (N + 1) * 650;
  bt(end + 300, () => show(q('.m1')));
  bt(end + 1500, () => show(q('.m2')));
  bt(end + 2700, () => { show(q('.m3')); ctx.nextPrimary(true); });
};

// ---------- E16 · why binomial ----------
export const E16: Screen = ctx => {
  const N = 10, T = 6, SEC = 1.5, W = 560, RH = 30; // 1 time unit = 1.5 s
  const { q, qa } = mount(ctx.el, page('Forget the count. Follow each ball on its own.', `
    <div class="paper-area" style="display:flex;gap:36px;padding:0">
      <div class="pic dim-able" style="display:flex;flex-direction:column;gap:4px">
        <div class="mono muted" style="font-size:12px;display:flex;justify-content:space-between;width:${W + 150}px"><span>A above, B below</span><span>share of time in A</span></div>
        ${Array.from({ length: N }, () => `
          <div style="display:flex;align-items:center;gap:14px">
            <svg viewBox="0 0 ${W} ${RH}" style="width:${W}px;height:${RH}px"><line x1="0" y1="${RH / 2}" x2="${W}" y2="${RH / 2}" style="stroke:var(--hairline)" stroke-width="1"/><polyline class="track" fill="none" style="stroke:var(--secondary-text)" stroke-width="2"/></svg>
            <div style="width:110px;height:10px;border-radius:5px;background:var(--sunken);position:relative;overflow:hidden"><div class="share" style="position:absolute;left:0;top:0;bottom:0;background:var(--text)"></div><div style="position:absolute;left:50%;top:0;bottom:0;width:1px;background:var(--background)"></div></div>
            <span class="mono small sv" style="width:36px"></span>
          </div>`).join('')}
      </div>
      <div style="flex:1 1 auto;display:flex;flex-direction:column;gap:12px;padding-top:12px">
        <div class="n1 fade hide label" style="font-size:18px">one ball: half its time in each urn</div>
        <div class="n2 fade hide eq" style="font-size:18px">Q = [ −1 1 ; 1 −1 ]</div>
        <div class="n3 fade hide eq" style="font-size:16px;line-height:1.6">e^{tQ} = ½ [ 1 + e^{−2t} &nbsp;1 − e^{−2t} ;<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;1 − e^{−2t} &nbsp;1 + e^{−2t} ] → ½</div>
        <div class="n4 fade hide" style="font-size:17px;line-height:1.45">Each ball is a fair coin, and the balls don’t talk to each other. <span class="fw" style="font-weight:600">Ten independent fair coins → Binomial(10, ½).</span></div>
      </div>
    </div>`));
  // each ball starts in B and flips at rate 1
  const flips = Array.from({ length: N }, () => { const f: number[] = []; for (let x = expWait(1); x < T; x += expWait(1)) f.push(x); return f; });
  const X = (t: number) => (t / T) * W, yA = 5, yB = RH - 5;
  const tracks = qa('.track'), shares = qa('.share'), sv = qa('.sv');
  const t0 = performance.now(), bt = beats(ctx);
  let done = false;
  ctx.nextPrimary(false);
  ctx.frame(now => {
    const t = Math.min(T, (now - t0) / 1000 / SEC);
    flips.forEach((f, i) => {
      let inA = false, last = 0, timeA = 0;
      const p: string[] = [`0,${yB}`];
      for (const x of f) {
        if (x > t) break;
        if (inA) timeA += x - last;
        p.push(`${X(x).toFixed(1)},${inA ? yA : yB}`);
        inA = !inA;
        p.push(`${X(x).toFixed(1)},${inA ? yA : yB}`);
        last = x;
      }
      if (inA) timeA += t - last;
      p.push(`${X(t).toFixed(1)},${inA ? yA : yB}`);
      tracks[i].setAttribute('points', p.join(' '));
      const share = t > 0 ? timeA / t : 0;
      shares[i].style.width = `${share * 100}%`;
      sv[i].textContent = share.toFixed(2);
    });
    if (t > 3) show(q('.n1'));
    if (t < T) return true;
    if (!done) {
      done = true;
      bt(400, () => show(q('.n2')));
      bt(1500, () => show(q('.n3')));
      bt(2800, () => { show(q('.n4')); dim(q('.pic')); ctx.nextPrimary(true); });
    }
    return false;
  });
};

// ---------- E18 · backward: du/dt = Qu ----------
export const E18: Screen = ctx => {
  const N = 10, T = 1.5, SEC = 7;
  const f = Array.from({ length: N + 1 }, (_, k) => (k >= 7 ? 10 : 0));
  const { q, qa } = mount(ctx.el, page('Now price the urn. A tag over each k: what ending there pays.', `
    <div class="paper-area" style="display:flex;flex-direction:column;gap:14px;padding:6px 0 0">
      <div class="tags" style="display:grid;grid-template-columns:repeat(${N + 1},1fr);gap:6px;align-items:end;height:220px">
        ${Array.from({ length: N + 1 }, (_, k) => `<div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;height:100%">
          ${tag('', `data-k="${k}"`)}
          <div class="pb" style="width:60%;background:var(--backward-fill);border:2px solid var(--backward);border-bottom:none;border-radius:4px 4px 0 0;transition:height .15s"></div>
        </div>`).join('')}
      </div>
      <div class="axis" style="gap:6px;border-top:1.5px solid var(--secondary-text);padding-top:4px">${Array.from({ length: N + 1 }, (_, k) => `<div>${k}</div>`).join('')}</div>
      <div style="display:flex;justify-content:space-between;align-items:baseline">
        <span class="bw label n0">pays 10 if you end with k ≥ 7 · <span class="mono">f</span></span>
        <span class="mono muted small">time to go τ = <span class="tau">0.00</span></span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:4px">
        <div style="display:flex;flex-direction:column;gap:8px">
          <div class="n1 fade hide bw label">worth from here, with τ to go · u(τ) = e^{τQ} f</div>
          <div class="n2 fade hide eq big bw" style="font-weight:600">du/dτ = Qu</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px">
          <div class="n3 fade hide eq" style="font-size:17px">(Qu)ₖ = (N − k)(uₖ₊₁ − uₖ) + k(uₖ₋₁ − uₖ)</div>
          <div class="n4 fade hide muted" style="font-size:16px;line-height:1.45">Look ahead with your own rates. The thing that grows is the time remaining: the prices walk back from the end.</div>
        </div>
      </div>
    </div>`));
  const tags = qa('.tag .t'), bars = qa('.pb');
  let tau = 0;
  const draw = () => {
    const u = M.priceBack(N, f, tau);
    u.forEach((x, k) => { tags[k].textContent = fmt(x, x >= 9.995 || x < 0.005 ? 0 : 2); bars[k].style.height = `${(x / 10) * 150}px`; });
    q('.tau').textContent = tau.toFixed(2);
  };
  draw();
  const bt = beats(ctx);
  ctx.nextPrimary(false);
  bt(1600, () => {
    const t0 = performance.now();
    ctx.frame(now => {
      tau = Math.min(T, ((now - t0) / 1000 / SEC) * T); // the whole run takes SEC seconds
      draw();
      if (tau > 0.4) show(q('.n1'));
      return tau < T;
    });
  });
  bt(1600 + SEC * 1000 * 0.5, () => show(q('.n2')));
  bt(1600 + SEC * 1000 * 0.8, () => show(q('.n3')));
  bt(1600 + SEC * 1000 + 600, () => { show(q('.n4')); ctx.nextPrimary(true); });
};

// ---------- E19 · the mean, rate 2 ----------
export const E19: Screen = ctx => {
  const N = 10, T = 1.5;
  const fr = frame(520, 300, T, 0, 5.5, { xLabel: 't', yLabel: 'mean k' });
  const { q, qa } = mount(ctx.el, page('Price each k by k itself. What does Q hand back?', `
    <div class="paper-area" style="display:flex;gap:40px;padding:0">
      <div style="width:560px;display:flex;flex-direction:column;gap:10px">
        <div class="mono muted small">row k of Q, applied to f(k) = k:</div>
        <div class="eq" style="font-size:18px">(Qf)ₖ = (N − k)(+1) + k(−1) = <b class="bw">N − 2k</b></div>
        <div style="display:grid;grid-template-columns:repeat(${N + 1},1fr);gap:4px;margin-top:6px" class="rowf">${Array.from({ length: N + 1 }, (_, k) => `<div style="text-align:center;display:flex;flex-direction:column;gap:4px;align-items:center"><span class="mono muted" style="font-size:12px">k=${k}</span><span class="mono bw fv" style="font-size:15px;font-weight:600;transition:opacity .3s">${k}</span></div>`).join('')}</div>
        <div class="n1 fade hide muted" style="font-size:16px;line-height:1.45">A straight line again: Q sends k to N − 2k. So the mean obeys its own little equation.</div>
        <div class="n2 fade hide eq" style="font-size:19px">dm/dt = 𝔼[(Qf)(Kₜ)] = <b class="bw">N − 2m</b></div>
        <div class="n3 fade hide eq big" style="font-weight:600">m(t) = N/2 + (k₀ − N/2) e^{−2t}</div>
        <div class="n4 fade hide muted" style="font-size:16px;line-height:1.45">Rate 2, not 1: it is one ball’s rate. Its Q = [−1 1; 1 −1] has eigenvalues 0 and −2.</div>
      </div>
      <svg viewBox="0 0 520 300" style="width:520px;height:300px" aria-label="The mean of k from k₀ = 0, against time">
        ${fr.axes}
        <line x1="${fr.X(0)}" x2="${fr.X(T)}" y1="${fr.Y(5)}" y2="${fr.Y(5)}" style="stroke:var(--hairline)" stroke-width="1.5" stroke-dasharray="4 4"/>
        <text x="${fr.X(T) - 4}" y="${fr.Y(5) - 6}" text-anchor="end" font-family="JetBrains Mono" font-size="12" style="fill:var(--secondary-text)">N/2</text>
        <polyline class="wrong fade hide" fill="none" style="stroke:var(--secondary-text)" stroke-width="1.5" stroke-dasharray="3 5" points="${pts(range(0, T, 60), t => 5 - 5 * Math.exp(-t), fr.X, fr.Y)}"/>
        <text class="wrong fade hide" x="${fr.X(0.55)}" y="${fr.Y(5 - 5 * Math.exp(-0.55)) + 22}" font-family="Inter" font-size="13" style="fill:var(--secondary-text)">rate 1 would crawl like this</text>
        <polyline class="curve" fill="none" style="stroke:var(--backward)" stroke-width="3"/>
        <g class="dots"></g>
      </svg>
    </div>`));
  const bt = beats(ctx);
  ctx.nextPrimary(false);
  bt(1400, () => qa('.fv').forEach((el, k) => { el.style.opacity = '0'; ctx.after(300, () => { el.textContent = String(N - 2 * k); el.style.opacity = '1'; }); }));
  bt(2600, () => show(q('.n1')));
  bt(3800, () => show(q('.n2')));
  bt(4600, () => {
    // the crowd's actual mean (dots, from the exact law) and the formula (line)
    const t0 = performance.now();
    const dots = q('.dots');
    let lastDot = -1;
    ctx.frame(now => {
      const t = Math.min(T, (now - t0) / 1000 / 3);
      q('.curve').setAttribute('points', pts(range(0, t, 60), x => M.meanRain(N, 0, x), fr.X, fr.Y));
      const d = Math.floor(t / 0.1);
      if (d > lastDot) {
        lastDot = d;
        const x = d * 0.1, m = M.mean(M.rainLaw(N, 0, x));
        dots.insertAdjacentHTML('beforeend', `<circle cx="${fr.X(x)}" cy="${fr.Y(m)}" r="4" style="fill:var(--text)"/>`);
      }
      return t < T;
    });
  });
  bt(5200, () => show(q('.n3')));
  bt(8000, () => { qa('.wrong').forEach(show); show(q('.n4')); ctx.nextPrimary(true); });
};

// ---------- E20 · the variance, N/4 ----------
export const E20: Screen = ctx => {
  const N = 10, T = 1.2, SEC = 6;
  const fr = frame(460, 260, T, 0, 3, { xLabel: 't', yLabel: 'variance' });
  const { q } = mount(ctx.el, page('Two pushes on the spread: imbalance squeezes it, churn widens it.', `
    <div class="paper-area" style="display:flex;gap:40px;padding:0">
      <div style="width:600px;display:flex;flex-direction:column;gap:14px">
        <div class="eq" style="font-size:18px">h(k) = k²: &nbsp;(Qh)ₖ = <span class="bw">2k (aₖ − bₖ)</span> + <span class="bw">(aₖ + bₖ)</span></div>
        <div class="muted small" style="margin-top:-6px">imbalance aₖ − bₖ = N − 2k pulls toward the middle · churn aₖ + bₖ = N always moves</div>
        <div style="display:grid;grid-template-columns:150px 1fr 70px;gap:10px 14px;align-items:center;margin-top:10px">
          <span class="muted">squeeze · 4V</span><div style="height:16px;border-radius:8px;background:var(--sunken);overflow:hidden"><div class="sq" style="height:16px;width:0;background:var(--text)"></div></div><span class="mono sqv"></span>
          <span class="muted">widen · N</span><div style="height:16px;border-radius:8px;background:var(--sunken);overflow:hidden"><div style="height:16px;width:${(N / 12) * 100}%;background:var(--backward)"></div></div><span class="mono">${N}</span>
        </div>
        <div class="mono muted small">t = <span class="t">0.00</span> · V = <span class="v">0.00</span></div>
        <div class="n1 fade hide eq" style="font-size:20px;font-weight:600">dV/dt = −4V + N</div>
        <div class="n2 fade hide eq" style="font-size:18px">V(t) = N/4 (1 − e^{−4t}) → <b class="bw">N/4 = ${N / 4}</b></div>
        <div class="n3 fade hide muted" style="font-size:16px;line-height:1.45">The pushes balance where the binomial sits: its variance is N · ½ · ½ = N/4. (Differentiate V = m₂ − m₁²: the 2N m₁ terms cancel.)</div>
      </div>
      <svg viewBox="0 0 460 260" style="width:460px;height:260px" aria-label="Variance against time">
        ${fr.axes}
        <line x1="${fr.X(0)}" x2="${fr.X(T)}" y1="${fr.Y(2.5)}" y2="${fr.Y(2.5)}" style="stroke:var(--hairline)" stroke-width="1.5" stroke-dasharray="4 4"/>
        <text x="${fr.X(T) - 4}" y="${fr.Y(2.5) - 6}" text-anchor="end" font-family="JetBrains Mono" font-size="12" style="fill:var(--secondary-text)">N/4</text>
        <polyline class="curve" fill="none" style="stroke:var(--backward)" stroke-width="3"/>
      </svg>
    </div>`));
  const t0 = performance.now(), bt = beats(ctx);
  let done = false;
  ctx.nextPrimary(false);
  ctx.frame(now => {
    const t = Math.min(T, (now - t0) / 1000 / SEC);
    const V = M.variance(M.rainLaw(N, 0, t));
    q('.sq').style.width = `${((4 * V) / 12) * 100}%`;
    q('.sqv').textContent = (4 * V).toFixed(1);
    q('.t').textContent = t.toFixed(2);
    q('.v').textContent = V.toFixed(2);
    q('.curve').setAttribute('points', pts(range(0, t, 60), x => M.varRain(N, x), fr.X, fr.Y));
    if (t > 0.3) show(q('.n1'));
    if (t < T) return true;
    if (!done) {
      done = true;
      bt(300, () => show(q('.n2')));
      bt(1500, () => { show(q('.n3')); ctx.nextPrimary(true); });
    }
    return false;
  });
};

// ---------- E21 · why the moments close ----------
export const E21: Screen = ctx => {
  const N = 10, rows = [0, 1, 2, 3].map(n => M.qOnMonomial(N, n));
  const poly = (c: number[]) => c.map((x, i) => ({ x, i })).filter(t => t.x !== 0).reverse()
    .map(({ x, i }, j) => `${j === 0 ? (x < 0 ? '−' : '') : x < 0 ? ' − ' : ' + '}${Math.abs(x) === 1 && i > 0 ? '' : Math.abs(x)}${i === 0 ? '' : i === 1 ? 'k' : `k${i === 2 ? '²' : '³'}`}`).join('') || '0';
  const C = 70;
  const { q, qa } = mount(ctx.el, page('Feed Q a polynomial in k. It hands back one of no higher degree.', `
    <div class="paper-area" style="display:flex;gap:44px;padding:0">
      <div style="display:flex;flex-direction:column;gap:12px;width:560px">
        ${rows.map((c, n) => `<div class="r fade hide eq" style="font-size:18px">Q·k${n === 0 ? '⁰' : n === 1 ? '' : n === 2 ? '²' : '³'} = ${poly(c)}</div>`).join('')}
        <div class="n1 fade hide muted" style="font-size:16px;line-height:1.45;margin-top:6px">A jump of ±1 lowers a power of k by one. Rates linear in k raise it by at most one. So degree n comes back as degree n, at most.</div>
        <div class="n2 fade hide eq" style="font-size:19px;font-weight:600">the n-th moment relaxes at rate 2n</div>
        <div class="n3 fade hide muted small" style="line-height:1.5">The exact eigenfunctions are the Krawtchouk polynomials; after the zoom, the Hermite polynomials.</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px">
        <div class="mono muted small">in the basis 1, k, k², k³</div>
        <div class="mono" style="display:grid;grid-template-columns:40px repeat(4,${C}px);gap:4px;font-size:15px;text-align:center">
          <span></span><span class="muted">1</span><span class="muted">k</span><span class="muted">k²</span><span class="muted">k³</span>
          ${rows.map((c, n) => `<span class="muted" style="text-align:right">k${n === 0 ? '⁰' : n === 1 ? '' : n === 2 ? '²' : '³'}</span>` + [0, 1, 2, 3].map(i => `<div class="m fade hide" data-n="${n}" style="height:44px;display:flex;align-items:center;justify-content:center;border-radius:6px;${i === n ? 'background:var(--text);color:var(--background);font-weight:600' : i > n ? 'color:var(--hairline)' : 'background:var(--raised)'}">${i <= n ? c[i] : 0}</div>`).join('')).join('')}
        </div>
        <div class="n4 fade hide muted small" style="margin-top:4px">zero above the diagonal; the diagonal is 0, −2, −4, −6</div>
      </div>
    </div>`));
  const bt = beats(ctx);
  ctx.nextPrimary(false);
  rows.forEach((_, n) => bt(500 + n * 1100, () => { show(qa('.r')[n]); qa(`.m[data-n="${n}"]`).forEach(show); ctx.sound.tick(); }));
  bt(5000, () => show(q('.n4')));
  bt(5800, () => show(q('.n1')));
  bt(7000, () => show(q('.n2')));
  bt(8000, () => { show(q('.n3')); ctx.nextPrimary(true); });
};

