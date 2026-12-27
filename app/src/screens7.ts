// Chapter 2, the equation: the matrix of rates Q, dπ/dt = πQ, and what it says about a single bar.
import type { RScreen } from './walk';
import { N } from './scene';
import { tpl, sub, mark, slotP, slotEntry, rateQ, lawAt, flows } from './ui';
import { stages } from './screens4';
import { card, parts, side } from './screens6';
import { arrowPath } from './screens8';

const Q_ = (a: string, b: string) => `Q${sub(`${a},${b}`)}`;
const pis = (s = 't') => `π${sub(s)}`;

// ---------- 7 · the matrix of rates ----------
export const S7: RScreen = {
  title: 'The matrix of rates',
  run(ctx) {
    const M = 6, R = 5, H0 = 1 / (4 * N);
    ctx.el.innerHTML = tpl('How fast does the distribution change?', `
      <div class="two derive">
        <div class="col" style="width:580px">
          <div class="c2-mat diag c2-fix">
            <div class="label c2-cap fade"></div>
            <table class="ptable mono">
              <tr><th class="corner">from ↓ to →</th>${Array.from({ length: M }, (_, j) => `<th>${j}</th>`).join('')}<th></th></tr>
              ${Array.from({ length: R }, (_, k) => `<tr data-row="${k}"><th>${k}</th>${Array.from({ length: M }, (_, j) => `<td class="${Math.abs(j - k) <= 1 ? 'on' : ''}${Math.abs(j - k) === 1 ? ' nb' : ''}" data-e="${k},${j}"></td>`).join('')}<td class="muted c2-sum">…</td></tr>`).join('')}
            </table>
          </div>
          <svg width="560" height="230" viewBox="0 0 560 230" class="chart c2-rates fade hide">
            <defs><marker id="c2ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" class="c2-ahead"/></marker></defs>
            ${[['k−1', 90], ['k', 280], ['k+1', 470]].map(([t, x]) => `<circle class="c2-node" cx="${x}" cy="120" r="30"/><text class="c2-k" x="${x}" y="125" text-anchor="middle">${t}</text>`).join('')}
            <path class="c2-arrow" d="M302,96C345,50 405,50 446,92" marker-end="url(#c2ah)"/><path class="c2-arrow" d="M258,96C215,50 155,50 114,92" marker-end="url(#c2ah)"/>
            <text class="c2-ch c2-tot" x="375" y="46" text-anchor="middle">N − k</text><text class="c2-ch c2-tot" x="185" y="46" text-anchor="middle">k</text>
            <text class="c2-brl" x="280" y="186" text-anchor="middle">leaves k at rate (N − k) + k = N</text>
          </svg>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    const minus = (s: string) => s.replace('-', '−');
    const fill = (perTime: boolean) => ctx.el.querySelectorAll<HTMLElement>('[data-e]').forEach(td => {
      const [k, j] = td.dataset.e!.split(',').map(Number), v = perTime ? rateQ(k, j) : slotP(k, j, H0);
      td.textContent = !v ? '0' : perTime ? minus(String(Math.round(v))) : minus(v.toFixed(3).replace('0.', '.'));
    });
    const cap = (t: string) => { q('.c2-cap').innerHTML = t; };
    const T = (ms: number) => (ctx.reduced ? 0 : ms), hNote = ` <span class="muted">(h = 1/${4 * N})</span>`;
    fill(false); cap(`the matrix of a slot${hNote}`);
    stages(ctx, [
      { say: 'We want to know <b>how fast</b> the distribution is changing. Over one slot, that is the change divided by the time it took:',
        card: card(`(${pis('t+h')} − ${pis()}) / h = ?`, 'the speed of the distribution, over one slot', `we already know one slot: ${pis('t+h')} = ${pis()} [(1 − Nh) I + Nh P]`) },
      { say: `Put the slot in, and write ${pis()} as ${pis()} I. The I cancels, then the h cancels too:`,
        card: `<div class="defn c2-steps"><div class="eq">${pis('t+h')} − ${pis()} = ${pis()} [(1 − Nh) I + Nh P − I]<br><span class="c2-ind">= ${pis()} Nh (P − I)</span></div>${parts([[`(${pis('t+h')} − ${pis()}) / h`, 'the speed'], '=', [pis(), 'where it<br>is now'], '·', ['N (P − I)', 'the same for every<br>slot length']]).replace('class="defn"', 'class="c2-in-card"')}</div>`,
        then: () => ctx.after(T(700), () => { fill(true); cap('the matrix N (P − I)'); ctx.sound.tick(); }) },
      { say: 'So everything about the speed is in <b>N (P − I)</b>. Its entries are <b>rates</b>, not chances: every ball crosses at rate 1, so they count balls.',
        card: parts([['N − k', 'up: one for each<br>ball on the right'], ['k', 'down: one for each<br>ball on the left'], ['−N', 'leaving k:<br>both together']], 'row k of N (P − I): beside the diagonal, and on it'),
        then: () => q('.c2-rates').classList.remove('hide') },
      { say: 'Now add up each row of N (P − I), from left to right. <b>Every row gives 0</b>: a row of P adds up to 1, and so does a row of I.',
        card: card('k − N + (N − k) = 0', 'whatever leaves k arrives next door', 'nothing is lost on the way, so the 51 chances keep adding up to 1'),
        wait: 3300,
        then: () => Array.from({ length: R }, (_, k) => k).forEach(k => ctx.after(T(400 + 520 * k), () => {
          ctx.el.querySelectorAll('[data-row]').forEach(r => r.classList.toggle('now', !ctx.reduced && r.getAttribute('data-row') === String(k)));
          const c = q(`[data-row="${k}"] .c2-sum`);
          c.innerHTML = `${k ? `${k} − 50` : '−50'} + ${N - k} = <b>0</b>`; c.classList.add('on');
          if (!ctx.reduced) ctx.sound.tick();
          if (k === R - 1) ctx.after(T(520), () => ctx.el.querySelectorAll('[data-row]').forEach(r => r.classList.remove('now')));
        })) },
      { say: 'N (P − I) will be there at every moment from now on, so it gets a name.',
        card: mark('rates', `<div class="defn"><div class="eq big">Q = N (P − I)</div><div><b>the matrix of rates</b>: row = from, column = to</div>
          <table class="c2-lim c2-qrow"><tr><td>${Q_('k', 'k−1')}</td><td>= k</td><td>down, k → k − 1</td></tr><tr><td>${Q_('k', 'k')}</td><td>= −N</td><td>leaving k, either way</td></tr><tr><td>${Q_('k', 'k+1')}</td><td>= N − k</td><td>up, k → k + 1</td></tr></table>
          <div class="small muted">every other entry of row k is 0</div></div>`).replace(/$/, `<div class="c2-under">So one slot is now short to write: <span class="mono nb">${pis('t+h')} = ${pis()} (I + hQ)</span></div>`) },
    ]);
  },
};

// ---------- 8 · the equation ----------
export const S8: RScreen = {
  title: 'The equation',
  run(ctx) {
    const W = 580, H = 380, PL = 52, PR = 16, PT = 36, PB = 44, K = 10, SM = 0.6, TOP = 0.18, S0 = 0.18;
    const X = (s: number) => PL + (W - PL - PR) * s / SM, Y = (v: number) => H - PB - (H - PB - PT) * v / TOP;
    const line = (d: number) => slotEntry(1 / (N * d), SM, K).map((v, i) => `${X(i / (N * d)).toFixed(1)},${Y(v).toFixed(1)}`).join('L');
    const exact = Array.from({ length: 241 }, (_, i) => `${X(SM * i / 240).toFixed(1)},${Y(lawAt(SM * i / 240)[K]).toFixed(1)}`).join('L');
    ctx.el.innerHTML = tpl('From one slot to a derivative.', `
      <div class="two derive">
        <div class="col">
          <div class="raised chart-card"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
            <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${H - PB}"/><line class="ax" x1="${PL}" x2="${W - PR}" y1="${H - PB}" y2="${H - PB}"/>
            ${[0, 0.05, 0.1, 0.15].map(v => `<text class="tk" x="${PL - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
            ${[0, 0.2, 0.4, 0.6].map(s => `<text class="tk" x="${X(s)}" y="${H - PB + 18}" text-anchor="middle">${s}</text>`).join('')}
            <text class="tk" x="${(PL + W - PR) / 2}" y="${H - 4}" text-anchor="middle">time t</text>
            <text class="tk ylab" x="${PL - 34}" y="${PT - 16}">P(K = ${K})</text>
            ${[2, 4, 8].map(d => `<path class="c2-piece fade${d === 2 ? '' : ' hide'}" data-d="${d}" d="M${line(d)}"/>`).join('')}
            <path class="c2-piece fade hide" data-d="0" d="M${exact}"/>
            <line class="c2-tan"/><line class="c2-seg"/><circle class="dot" r="4"/><circle class="dot c2-end" r="4"/>
            <text class="tk c2-slope" text-anchor="end"></text>
            <text class="tk tbig c2-lab" x="${W - PR}" y="${PT}" text-anchor="end"></text>
          </svg></div>
          <div class="small muted" style="text-align:center">one entry of ${pis()}: the chance of ${K} balls on the left</div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    const set = (e: Element, a: Record<string, number>) => Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v.toFixed(1)));
    // One slot starting at S0, and the line through it; d = 0 is the limit, where it is the tangent.
    const draw = (d: number) => {
      ctx.el.querySelectorAll<SVGElement>('.c2-piece').forEach(e => e.classList.toggle('hide', Number(e.dataset.d) !== d));
      const h = d ? 1 / (N * d) : 0, i = d ? Math.round(S0 / h) : 0, all = d ? slotEntry(h, SM, K) : [], p = lawAt(S0);
      const v = d ? all[i] : p[K], slope = d ? (all[i + 1] - all[i]) / h : flows(p, K).in - flows(p, K).out;
      const dx = X(1) - X(0), dy = Y(slope) - Y(0), u = 85 / Math.hypot(dx, dy);   // 85 px each way, so it stays on the chart
      set(q('.c2-tan'), { x1: X(S0) - u * dx, x2: X(S0) + u * dx, y1: Y(v) - u * dy, y2: Y(v) + u * dy });
      set(q('.c2-seg'), { x1: X(S0), x2: X(S0 + h), y1: Y(v), y2: Y(v + h * slope) });
      set(q('.dot'), { cx: X(S0), cy: Y(v) }); set(q('.c2-end'), { cx: X(S0 + h), cy: Y(v + h * slope) });
      set(q('.c2-slope'), { x: X(S0) - 18, y: Y(v) - 6 });
      q('.c2-slope').textContent = `slope = ${slope.toFixed(2)}`;
      q('.c2-lab').textContent = d ? `h = 1/${N * d}` : 'h → 0';
    };
    draw(2);
    const T = (ms: number) => (ctx.reduced ? 0 : ms);
    stages(ctx, [
      { say: 'The last screen gave the speed over one slot. On a graph of one entry, that speed is <b>the slope of one short piece</b>.',
        card: parts([[`(${pis('t+h')} − ${pis()}) / h`, 'the speed,<br>over one slot'], '=', [`${pis()} Q`, 'the distribution now,<br>times the rates']], 'exact for every slot length: there is no h on the right') },
      { say: 'Now let the slots shrink. The pieces join into a smooth curve, which has a slope <b>at every moment</b>. That is what whole steps could never give us.',
        card: card(`(${pis('t+h')} − ${pis()}) / h → d${pis()}/dt`, 'as h → 0, the speed over one slot becomes the speed at one moment: a derivative'),
        wait: 3000,
        then: () => [4, 8, 0].forEach((d, i) => ctx.after(T(500 + 850 * i), () => draw(d))) },
      { say: 'So in continuous time the distribution follows a differential equation. It says how fast each of the 51 chances is changing, from the chances as they are now.',
        card: mark('ode', card(`d${pis()}/dt = ${pis()} Q`, '<b>the speed of the distribution = the distribution × the rates</b>', `Chapter 1 had ${pis('s+1')} = ${pis('s')}P: where one step leads. This says which way it is moving, and how fast, right now`)) },
    ]);
  },
};

// ---------- 9 · one bar ----------
export const S9: RScreen = {
  title: 'One bar',
  run(ctx) {
    const K = 10, KM = 34, W = 580, H = 210, PL = 44, PR = 10, PT = 18, PB = 26, TOP = 0.28, FM = 9;
    const cw = (W - PL - PR) / (KM + 1), X = (k: number) => PL + (k + 0.5) * cw, Y = (v: number) => H - PB - (H - PB - PT) * v / TOP;
    // First as entries of Q, then (.nums) as numbers in N and k. Both share one cell, so nothing moves.
    const swap = (a: string, b: string) => `<span class="c2-swap"><span>${a}</span><span>${b}</span></span>`;
    const box = [[K - 1, 110], [K, 290], [K + 1, 470]] as const;
    ctx.el.innerHTML = tpl('What makes one bar rise or fall?', `
      <div class="two derive">
        <div class="col c2-bar" style="width:580px">
          <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart bchart live">
            <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${H - PB}"/><line class="ax" x1="${PL}" x2="${W - PR}" y1="${H - PB}" y2="${H - PB}"/>
            <text class="tk ylab" x="${PL + 8}" y="${PT + 4}">P(K = k)</text>
            ${[0, 10, 20, 30].map(k => `<text class="tk" x="${X(k)}" y="${H - 8}" text-anchor="middle">${k}</text>`).join('')}
            ${Array.from({ length: KM + 1 }, (_, k) => `<rect class="vbar${k === K ? '' : ' dn'}" x="${(X(k) - cw * 0.37).toFixed(1)}" width="${(cw * 0.74).toFixed(1)}"/>`).join('')}
            <text class="c2-brl c2-klab" x="${X(K)}" text-anchor="middle">k = ${K}</text>
          </svg>
          <svg width="${W}" height="150" viewBox="0 0 ${W} 150" class="chart c2-flow fade hide">
            ${box.map(([k, x]) => `<rect class="c2-node" x="${x - 34}" y="32" width="68" height="88" rx="10"/><text class="c2-k" x="${x}" y="81" text-anchor="middle">${k}</text>`).join('')}
            <path class="c2-inh" data-f="up"/><path class="c2-inh" data-f="down"/><path class="c2-outh" data-f="lo"/><path class="c2-outh" data-f="hi"/>
            <text class="c2-brl" x="200" y="28" text-anchor="middle">in</text><text class="c2-brl" x="380" y="28" text-anchor="middle">in</text>
            <text class="c2-brl muted-t" x="200" y="136" text-anchor="middle">out</text><text class="c2-brl muted-t" x="380" y="136" text-anchor="middle">out</text>
          </svg>
          <div class="c2-io fade hide">
            <span>in</span><i><u class="u-in"></u></i><b class="mono v-in"></b>
            <span>out</span><i><u class="u-out"></u></i><b class="mono v-out"></b>
          </div>
          <div class="c2-s fade hide"><span class="mono">t = <b class="c2-sv"></b></span><input class="gen-slider" type="range" min="50" max="1000" value="100" disabled aria-label="Time t"><span><b class="c2-net"></b></span></div>
        </div>
        <div class="col side text-col" style="width:520px">
          <p class="say fade"></p>
          <div class="c2-key fade">
            <div class="lhs">d${pis()}(k)/dt = (${pis()} Q)(k) =</div>
            <div class="io"><span class="tag">in</span></div><div class="kterm">${pis()}(k−1) · ${swap(Q_('k−1', 'k'), '(N−k+1)')}</div><div class="why">comes up<br>from k − 1</div>
            <div class="io">+ <span class="tag">in</span></div><div class="kterm">${pis()}(k+1) · ${swap(Q_('k+1', 'k'), '(k+1)')}</div><div class="why">comes down<br>from k + 1</div>
            <div class="io">${swap('+', '−')} <span class="tag out">out</span></div><div class="kterm">${pis()}(k) · ${swap(Q_('k', 'k'), 'N')}</div><div class="why">leaves k,<br>either way</div>
          </div>
          <div class="stagecard fade"></div>
        </div>
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    const rects = Array.from(ctx.el.querySelectorAll('.vbar')), slider = q<HTMLInputElement>('.gen-slider');
    const ARROWS = { up: [150, 250, 58], down: [430, 330, 58], lo: [250, 150, 95], hi: [330, 430, 95] } as const;
    const draw = (s: number) => {
      const p = lawAt(s), f = flows(p, K), net = f.in - f.out;
      rects.forEach((r, k) => { r.setAttribute('y', Y(p[k]).toFixed(1)); r.setAttribute('height', (Y(0) - Y(p[k])).toFixed(1)); });
      q('.c2-klab').setAttribute('y', (Y(Math.max(...p.slice(K - 2, K + 3))) - 8).toFixed(1));
      const w = { up: p[K - 1] * rateQ(K - 1, K), down: p[K + 1] * rateQ(K + 1, K), lo: p[K] * rateQ(K, K - 1), hi: p[K] * rateQ(K, K + 1) };
      ctx.el.querySelectorAll<SVGElement>('[data-f]').forEach(e => { const f = e.dataset.f as keyof typeof w, [a, b, y] = ARROWS[f]; e.setAttribute('d', arrowPath(a, b, y, 1 + 2.6 * w[f])); });
      q<HTMLElement>('.u-in').style.width = `${100 * f.in / FM}%`; q<HTMLElement>('.u-out').style.width = `${100 * f.out / FM}%`;
      q('.v-in').textContent = f.in.toFixed(2); q('.v-out').textContent = f.out.toFixed(2);
      q('.c2-sv').textContent = s.toFixed(2);
      q('.c2-net').textContent = Math.abs(net) < 0.03 ? 'still' : net > 0 ? 'rising' : 'falling';
    };
    const move = (v: number) => { slider.value = String(v); draw(Number(slider.value) / 1000); };
    slider.addEventListener('input', () => move(Number(slider.value)));
    slider.addEventListener('keydown', e => {
      const v = Number(slider.value), to = { ArrowRight: v + 10, ArrowUp: v + 10, ArrowLeft: v - 10, ArrowDown: v - 10, Home: 50, End: 1000 }[e.key];
      if (to === undefined) return;
      e.preventDefault(); e.stopPropagation();
      move(to);
    });
    draw(0.1);
    const show = (s: string) => q(s).classList.remove('hide');
    stages(ctx, [
      { say: `Read d${pis()}/dt = ${pis()}Q at one entry, k. It takes <b>column k</b> of Q, where only three entries are not 0: the two neighbours, and k itself.`,
        card: '<div class="small muted">each term: the chance of being there × the rate from there to k</div>',
        then: () => show('.c2-flow') },
      { say: `Now put in the rates. ${Q_('k', 'k')} = −N is negative, because it counts what leaves: its term is what goes <b>out</b>.`,
        card: `<div class="small muted">${Q_('k−1', 'k')} = N − (k − 1): up, one for each ball on the right. ${Q_('k+1', 'k')} = k + 1: down, one for each ball on the left</div>`,
        then: () => q('.c2-key').classList.add('nums') },
      { say: 'What comes in depends on the neighbours; what goes out depends on the bar itself. The equation says no more than this:',
        card: card('speed of a bar = in − out', 'what leaves one bar arrives in the next, so the total stays 1', 'that is why each row of Q adds up to 0'),
        then: () => show('.c2-io') },
      { say: 'The bar at 10 rises while more comes in than goes out. As it grows, more goes out, and once most of the distribution is past 10, less comes in. Drag t to follow it.',
        card: `<div class="defn"><table class="c2-lim c2-cases"><tr><td>in &gt; out</td><td>d${pis()}(k)/dt &gt; 0</td><td>it rises</td></tr><tr><td>in = out</td><td>d${pis()}(k)/dt = 0</td><td>it is still, for that moment</td></tr><tr><td>in &lt; out</td><td>d${pis()}(k)/dt &lt; 0</td><td>it falls</td></tr></table><div class="small muted">when in = out for every bar at once, the whole distribution stays as it is: we come back to that at the end of the chapter</div></div>`,
        then: () => {
          show('.c2-s');
          const t0 = performance.now();
          ctx.frame(now => {
            const x = ctx.reduced ? 1 : Math.min(1, Math.max(0, (now - t0 - 700) / 5000));
            move(100 + 400 * x);
            if (x < 1) return true;
            slider.disabled = false;
            return false;
          });
        } },
    ]);
  },
};
