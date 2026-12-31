// Chapter 2, the new clock: the timescale (t = s/N), picks by chance in short slots, one slot as a matrix.
import type { RScreen } from './walk';
import { N, Scene, fresh, leftCount } from './scene';
import { tpl, say, sub, svgSub, fmtP, share, slotP, dists } from './ui';
import { stages } from './screens4';
import { S4, S5, S6 } from './screens6';
import { S7, S8, S9 } from './screens7';
import { S10, S11, S12, barChart } from './screens8';
import { S13, S14, S15, S16, bind } from './screens9';

const E = '𝔼';
const sup = (s: string | number) => `<sup>${s}</sup>`;
const pis = (s = 't') => `π${sub(s)}`;
const card = (sym: string, means = '', note = '') =>
  `<div class="defn"><div class="eq big">${sym}</div>${means ? `<div>${means}</div>` : ''}${note ? `<div class="small muted">${note}</div>` : ''}</div>`;

// ---------- 1 · the timescale ----------
const NS = [50, 200, 1000];
const S1: RScreen = {
  title: 'The timescale',
  run(ctx) {
    const W = 580, H = 380, PL = 52, PR = 16, PT = 30, PB = 44, T = 1000, S = 2;
    const X = (u: number) => PL + (W - PL - PR) * u;            // u: 0 … 1 across the chart
    const Y = (v: number) => PT + (H - PT - PB) * (1 - v / 0.55);
    const line = (n: number) => `c2-n${n}`;
    const v0 = 0.5 * (1 - Math.exp(-1));                        // the gap to one half has shrunk to 1/e
    const axis = (cls: string, ticks: string[], label: string) => `<g class="fade ${cls}">
      ${ticks.map((v, i) => `<text class="tk" x="${X(i / 2)}" y="${H - PB + 18}" text-anchor="middle">${v}</text>`).join('')}
      <text class="tk" x="${X(0.5)}" y="${H - 4}" text-anchor="middle">${label}</text></g>`;
    // The refresh: Chapter 1's distribution step by step, its mean marked. As there, two neighbouring steps are averaged.
    const LAST = 150, all = dists(LAST + 1), bars = barChart({ W, H, kMax: N, label: `${svgSub('π', 's')}(k)`, ticks: [0, 10, 20, 25, 30, 40, 50], xLabel: 'balls on the left, k', cls: 'c2-refresh' });
    ctx.el.innerHTML = tpl('How many steps does it take to see a real change?', `
      <div class="two derive">
        <div class="col c2-over">
        <div class="c2-excol fade c2-first">
          <div class="raised chart-card">${bars.svg}</div>
          <div class="c2-s"><span class="mono">s = <b class="c2-step"></b></span><input class="gen-slider" type="range" min="0" max="${LAST}" value="0" disabled aria-label="Step s"></div>
          <div class="small muted" style="text-align:center">two neighbouring steps averaged, to fill the even/odd gaps</div>
        </div>
        <div class="c2-excol fade hide c2-then">
          <div class="raised chart-card"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
            <defs><clipPath id="c2clip"><rect x="${PL}" y="0" width="${W - PL - PR}" height="${H}"/></clipPath></defs>
            <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${H - PB}"/>
            <line class="ax" x1="${PL}" x2="${W - PR}" y1="${H - PB}" y2="${H - PB}"/>
            ${[0, 0.25, 0.5].map(v => `<text class="tk" x="${PL - 8}" y="${Y(v) + 4}" text-anchor="end">${v * 100}%</text>`).join('')}
            <text class="tk ylab" x="${PL}" y="${PT - 12}" text-anchor="middle">𝔼[${svgSub('K', 's')}]/N</text>
            ${axis('in-steps', ['0', '500', '1,000'], 'step s')}
            ${axis('in-s hide', ['0', '1', '2'], 't = s/N')}
            <g clip-path="url(#c2clip)">${NS.map(n => `<path class="c2-line ${line(n)}${n > N ? ' fade hide c2-more' : ''}"/>`).join('')}</g>
            <g class="c2-gap fade hide">
              <line class="c2-level" x1="${PL}" x2="${W - PR}" y1="${Y(0.5)}" y2="${Y(0.5)}"/>
              <path class="c2-brace" d="M${X(0.25) - 6},${Y(0.5)}h12m-6,0V${Y(share(1000, 250))}m-6,0h12"/>
              <text class="tk c2-at" x="${X(0.25) + 12}" y="${(Y(0.5) + Y(share(1000, 250))) / 2 + 14}">gap</text>
            </g>
            <g class="marks fade hide">
              <text class="tk c2-at" x="${W - PR}" y="${Y(v0) + 20}" text-anchor="end">gap = 1/e of its start</text>
              <line class="c2-level" x1="${PL}" x2="${W - PR}" y1="${Y(v0)}" y2="${Y(v0)}"/>
              ${NS.map(n => `<circle class="dot" r="4.5" cy="${Y(v0)}" data-n="${n}"/>`).join('')}
              ${NS.map(n => `<text class="tk c2-at c2-num fade" y="${Y(v0) + 20}" x="${X(n / 2 / T) + 7}">${n / 2}</text>`).join('')}
              <text class="tk c2-half fade hide" x="${X(0.25) + 9}" y="${Y(v0) + 20}">t = ½</text>
            </g>
          </svg></div>
          <div class="small muted legend">${NS.map(n => `<span${n > N ? ' class="fade hide c2-more"' : ''}><svg width="30" height="8"><path class="c2-line ${line(n)}" d="M0,4H30"/></svg><span>N = ${n.toLocaleString('en')}</span></span>`).join('')}</div>
        </div>
        </div>
        <div class="col side text-col" style="width:520px">
          <p class="say fade"></p>
          <div class="stagecard fade"></div>
        </div>
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    // m = 0: against steps. m = 1: against t = s/N, where the three curves fall together.
    const draw = (m: number) => {
      for (const n of NS) {
        const c = Math.exp((1 - m) * Math.log(n / T) + m * Math.log(1 / S));   // chart widths per unit of t
        const pts: string[] = [];
        for (let i = 0; i <= 300; i++) { const u = (i / 300) ** 2, s = u / c; pts.push(`${X(u).toFixed(1)},${Y(share(n, s * n)).toFixed(1)}`); }
        q(`g .${line(n)}`).setAttribute('d', `M${pts.join('L')}`);
        q(`[data-n="${n}"]`).setAttribute('cx', X(0.5 * c).toFixed(1));
      }
    };
    draw(0);
    q('.c2-refresh').classList.add('live');
    q('.c2-refresh').insertAdjacentHTML('beforeend', `<line class="c3-mean" y1="34" y2="${H - 40}"/><text class="tk c2-at c2-ml" y="24" text-anchor="middle">mean</text>`);
    const slider = q<HTMLInputElement>('.gen-slider');
    const step = (v: number) => {
      slider.value = String(v);
      const s = Number(slider.value), p = all[s].map((x, k) => (x + all[s + 1][k]) / 2), x = String(46 + (N * share(N, s) + 0.5) * (W - 60) / (N + 1));
      // The first bars are tall: the axis starts high and comes down to 0.2.
      bars.draw(ctx.el, k => p[k], Math.max(0.2, Math.round(Math.max(...p) * 115) / 100));
      q('.c2-step').textContent = String(s);
      q('.c2-refresh .c3-mean').setAttribute('x1', x); q('.c2-refresh .c3-mean').setAttribute('x2', x); q('.c2-ml').setAttribute('x', x);
    };
    bind(slider, 1, step);
    step(0);
    const rescale = () => {
      ctx.hold(2000);
      ctx.el.querySelectorAll('.in-steps, .c2-num').forEach(e => e.classList.add('hide'));
      const t0 = performance.now();
      ctx.frame(now => {
        const x = ctx.reduced ? 1 : Math.min(1, Math.max(0, (now - t0 - 400) / 1400));
        draw(x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2);
        if (x < 1) return true;
        ctx.el.querySelectorAll('.in-s, .c2-half').forEach(e => e.classList.remove('hide'));
        return false;
      });
    };
    stages(ctx, [
      { say: `In Chapter 1, one of N = 50 balls was picked at every step, and crossed. All of them start on the right, so the <b>distribution</b> of the count on the left starts at 0, and moves towards 25 as it spreads out.`,
        card: card(`${pis('s')}(k) = P(K${sub('s')} = k)`, `one bar for each k: the chance that k balls are on the left after s steps`, `the dashed line is the mean, ${E}[K${sub('s')}]`),
        wait: 6400,
        then: () => {
          const t0 = performance.now();
          ctx.frame(now => {
            const u = ctx.reduced ? 1 : Math.min(1, Math.max(0, (now - t0 - 1200) / 5000)), s = Math.round(LAST * u ** 1.6);
            if (Number(slider.value) !== s) step(s);
            if (u < 1) return true;
            slider.disabled = false;
            return false;
          });
        } },
      { say: 'Now follow only the mean, as a share of all the balls, and plot it against the steps. For 50 balls it climbs to one half, then stays.',
        card: card(`${E}[K${sub('s')}]/N`, 'the dashed line’s position, as a share of N', `= ½ · (1 − (1 − 2/N)${sup('s')}), from Chapter 1`),
        then: () => { q('.c2-first').classList.add('hide'); ctx.after(ctx.reduced ? 0 : 500, () => q('.c2-then').classList.remove('hide')); } },
      { say: 'The rule is the same for any N: <b>at every step, exactly one ball is picked and crosses.</b> With more balls, the same change takes more steps.',
        then: () => ctx.el.querySelectorAll('.c2-more').forEach(e => e.classList.remove('hide')),
        card: card('one step = one ball out of N', 'a limitation of the model as it stands', 'its clock counts picks. How much one tick changes depends on how many balls there are') },
      { say: 'To compare them, follow the <b>gap</b>: how far the mean still is from N/2, where it settles.',
        card: card(`gap = N/2 − ${E}[K${sub('s')}]`, `= N/2 · (1 − 2/N)${sup('s')}, from Chapter 1`, 'it starts at N/2, and each step multiplies it by 1 − 2/N, which is almost 1 when N is large'),
        then: () => q('.c2-gap').classList.remove('hide') },
      { say: 'The gap falls to 1/e of its start after about N/2 steps: 25, 100, 500. Twice the balls, twice the steps.',
        card: card('timescale: of order N steps', 'the <b>timescale</b> of a process is how long it takes to change noticeably', `(1 − 2/N)${sup('N/2')} ≈ 1/e`),
        then: () => { q('.c2-gap').classList.add('hide'); q('.marks').classList.remove('hide'); } },
      { say: 'So choose a unit of time that grows with N: the time in which <b>each ball is picked once, on average</b>. Then every N changes at the same pace.',
        card: card('t = s/N', '<b>one unit of t: each ball is picked once, on average</b>', `that is N steps, since each step picks a given ball with chance 1/N. By time t the gap is multiplied by (1 − 2/N)${sup('Nt')} ≈ e${sup('−2t')}, with no N left in it`),
        then: rescale },
      { say: 'The pace is right, but time still moves in jumps. Between two steps nothing is defined, so we cannot ask <b>how fast</b> the distribution is changing at a given moment.',
        card: card('t = 0, 1/N, 2/N, 3/N, …', 'the only times that exist so far', 'to get a rate of change, picks must be able to come at any moment') },
    ]);
  },
};

// ---------- 2 · maybe a pick, maybe not ----------
const S2: RScreen = {
  title: 'Maybe a pick',
  run(ctx) {
    const DIV = [1, 2, 4, 8];                 // h = 1/(N · div), so the chance Nh is 1/div
    const SMAX = 0.4, MS = 6400, W = 660, H = 330, PL = 40, PR = 10, SY = 34, SH = 26, PT = 84, PB = 40, KM = 20;
    const X = (s: number) => PL + (W - PL - PR) * s / SMAX, Y = (k: number) => PT + (H - PT - PB) * (1 - k / KM);
    const w = fresh();
    ctx.el.innerHTML = tpl('Cut time into short slots. In each one, maybe a pick.', `
      <div class="two c2-slots">
        <div class="col">
          <div class="scene-host"></div>
          <table class="c2-tab">
            <tr><th>slot length h</th><th>chance of a pick, Nh</th><th>picks (average ${SMAX * N})</th></tr>
            ${DIV.map((d, i) => `<tr class="fade hide" data-r="${i}"><td class="mono">1/${N * d}</td><td class="mono">${d === 1 ? '1' : `1/${d}`}</td><td class="mono" data-c="${i}">0</td></tr>`).join('')}
          </table>
        </div>
        <div class="col">
          <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
            <text class="tk c2-body" x="${PL}" y="${SY - 12}">slots of length h; filled = a pick</text>
            <g class="cells"></g>
            <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${H - PB}"/><line class="ax" x1="${PL}" x2="${W - PR}" y1="${H - PB}" y2="${H - PB}"/>
            ${[0, 10, 20].map(k => `<text class="tk" x="${PL - 8}" y="${Y(k) + 4}" text-anchor="end">${k}</text>`).join('')}
            <text class="tk ylab" x="${PL + 8}" y="${PT + 8}">k</text>
            ${[0, 0.1, 0.2, 0.3, 0.4].map(s => `<text class="tk" x="${X(s)}" y="${H - PB + 18}" text-anchor="middle">${s}</text>`).join('')}
            <text class="tk" x="${X(SMAX / 2)}" y="${H - 4}" text-anchor="middle">time t</text>
            <polyline class="path"/><line class="c2-cursor" y1="${SY - 4}" y2="${H - PB}"/>
          </svg>
          <p class="say fade" style="width:${W}px"></p>
          <div class="fade hide c2-def">${card('P(a pick in a slot) = Nh', 'h is the length of a slot, in units of t', `1/h slots per unit of time, each with chance Nh: always N picks on average`)}</div>
        </div>
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    const sc = new Scene(q<HTMLElement>('.scene-host'), 420, 250, w);
    ctx.onLeave(() => sc.destroy());
    const SAY = [
      'With h = 1/N there is a pick in every slot. This is Chapter 1, with time measured in t.',
      'Now halve the slot and halve the chance. Each slot is an independent Bernoulli trial, so the pace is the same on average, but <b>the beat is gone</b>.',
      'Halve both again. Whatever h is, the chance of a pick in a slot is Nh.',
      'The shorter the slots, the less the grid restricts anything: <b>a pick can come at almost any moment</b>. Letting h shrink to 0 makes time continuous.',
    ];
    let level = 0;
    function run(i: number) {
      ctx.tap(null);                          // a run always plays to its end
      const d = DIV[i], h = 1 / (N * d), n = Math.round(SMAX / h), cw = (W - PL - PR) / n, gap = Math.min(2, cw * 0.25);
      Object.assign(w, fresh()); sc.sync();
      q('.cells').innerHTML = Array.from({ length: n }, (_, j) => `<rect x="${(X(j * h) + gap / 2).toFixed(2)}" y="${SY}" width="${(cw - gap).toFixed(2)}" height="${SH}" rx="${Math.min(3, cw / 4)}"/>`).join('');
      const cells = Array.from(q('.cells').children), cursor = q('.c2-cursor'), path = q('.path'), count = q(`[data-c="${i}"]`);
      q(`[data-r="${i}"]`).classList.remove('hide');
      if (i >= 2) q('.c2-def').classList.remove('hide');
      say(ctx, q<HTMLElement>('.say'), SAY[i]);
      const pts = [`${X(0)},${Y(0)}`];
      let j = 0, picks = 0, k = 0, t0 = 0;
      count.textContent = '0';
      ctx.frame(now => {
        t0 ||= now + (ctx.reduced ? 0 : 700);
        const s = ctx.reduced ? SMAX : Math.min(SMAX, Math.max(0, (now - t0) / MS * SMAX));
        for (; j < n && (j + 1) * h <= s + 1e-9; j++) {
          if (Math.random() >= N * h) continue;
          cells[j].classList.add('on');
          const x = X((j + 1) * h).toFixed(1);
          pts.push(`${x},${Y(k)}`);
          void sc.move(Math.floor(Math.random() * N), ctx.reduced ? 0 : 260);
          k = leftCount(w);
          pts.push(`${x},${Y(k)}`);
          count.textContent = String(++picks);
          if (!ctx.reduced) ctx.sound.tick();
        }
        path.setAttribute('points', [...pts, `${X(s)},${Y(k)}`].join(' '));
        cursor.setAttribute('x1', String(X(s))); cursor.setAttribute('x2', String(X(s)));
        if (s < SMAX) return true;
        const last = i === DIV.length - 1;
        if (last) ctx.nextPrimary(true);
        ctx.after(ctx.reduced ? 0 : 350, () => ctx.tap(() => run(last ? i : ++level), last ? 'Tap anywhere to run it again' : 'Tap anywhere to halve the slots'));
        return false;
      });
    }
    run(0);
  },
};

// ---------- 3 · one slot as a matrix ----------
const S3: RScreen = {
  title: 'One slot as a matrix',
  run(ctx) {
    const M = 6, DIV = [4, 8, 16, 1, 2];
    let at = 0;
    const edge = (x1: number, y1: number, x2: number, y2: number) => `<path class="c2-branch" d="M${x1},${y1}C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}"/>`;
    const pill = (y: number, name: string) => `<rect class="c2-node" x="166" y="${y - 18}" width="92" height="36" rx="18"/><text class="c2-pill" x="212" y="${y + 5}" text-anchor="middle">${name}</text>`;
    const leaf = (y: number, name: string) => `<circle class="c2-node" cx="414" cy="${y}" r="24"/><text class="c2-k" x="414" y="${y + 5}" text-anchor="middle">${name}</text>`;
    const on = (x: number, y: number, t: string) => `<text class="c2-ch" x="${x}" y="${y}" text-anchor="middle">${t}</text>`;
    const total = (y: number, t: string) => `<text class="c2-ch c2-tot fade hide" x="450" y="${y + 5}">${t}</text>`;
    ctx.el.innerHTML = tpl('What to expect from one slot.', `
      <div class="two derive">
        <div class="col" style="width:560px">
          <svg width="560" height="262" viewBox="0 0 560 262" class="chart">
            <text class="tk c2-q" x="212" y="12" text-anchor="middle">1. is there a pick?</text>
            <circle class="c2-node" cx="34" cy="118" r="24"/><text class="c2-k" x="34" y="123" text-anchor="middle">k</text>
            ${edge(58, 118, 166, 50)}${edge(58, 118, 166, 184)}${pill(50, 'no pick')}${pill(184, 'a pick')}
            ${on(86, 66, '1 − Nh')}${on(98, 178, 'Nh')}
            <path class="c2-branch" d="M258,50H390"/>${leaf(50, 'k')}${on(324, 40, 'I')}
            <g class="fade hide c2-second">
              <rect class="c2-box" x="270" y="92" width="176" height="168" rx="12"/>
              <text class="tk c2-q" x="280" y="110">2. from which side?</text>
              ${edge(258, 184, 390, 148)}${edge(258, 184, 390, 228)}${leaf(148, 'k+1')}${leaf(228, 'k−1')}
              ${on(284, 246, 'P')}${on(330, 146, '(N−k)/N')}${on(330, 236, 'k/N')}
            </g>
            ${total(50, '1 − Nh')}${total(148, '(N − k) h')}${total(228, 'k h')}
          </svg>
          <div class="fade hide c2-mat">
            <table class="ptable mono">
              <tr><th class="corner">from ↓ to →</th>${Array.from({ length: M }, (_, j) => `<th>${j}</th>`).join('')}<th></th></tr>
              ${Array.from({ length: M }, (_, k) => `<tr><th>${k}</th>${Array.from({ length: M }, (_, j) => `<td class="${Math.abs(j - k) === 1 ? 'nb' : ''}" data-e="${k},${j}"></td>`).join('')}<td class="muted">…</td></tr>`).join('')}
            </table>
            <div class="small muted mono c2-h"></div>
          </div>
        </div>
        <div class="col side text-col" style="width:530px">
          <p class="say fade"></p>
          <div class="stagecard fade"></div>
        </div>
      </div>`);
    const show = (s: string) => ctx.el.querySelector(s)!.classList.remove('hide');
    const fill = () => {
      const d = DIV[at], h = 1 / (N * d);
      ctx.el.querySelectorAll<HTMLElement>('[data-e]').forEach(td => {
        const [k, j] = td.dataset.e!.split(',').map(Number), v = slotP(k, j, h);
        td.textContent = v ? fmtP(v) : '0';
        td.classList.toggle('on', v > 0);
      });
      ctx.el.querySelector('.c2-h')!.textContent = `h = 1/${N * d}, so Nh = ${d === 1 ? '1: this is P itself' : `1/${d}`}`;
    };
    fill();
    stages(ctx, [
      { say: 'First question: <b>is there a pick in this slot?</b> Either answer is something we can already write as a matrix.',
        card: card('no pick: I<br>a pick: P', 'I, the identity, leaves every count where it is; P is one step of Chapter 1', 'chance 1 − Nh for I, chance Nh for P') },
      { say: 'The second question comes up <b>only if there is a pick</b>: which side is the ball on? The slot length h plays no part in it.',
        card: card('k → k + 1 <span class="muted">·</span> (N − k)/N<br>k → k − 1 <span class="muted">·</span> k/N', 'the odds of Chapter 1, unchanged: row k of P', 'given that there is a pick'),
        then: () => show('.c2-second') },
      { say: 'So the matrix of a slot is itself random: I or P. We cannot know which, but we can take the <b>expected</b> one: each matrix times its chance, added up.',
        card: card(`${E}[matrix of a slot]<br>= (1 − Nh) I + Nh P`, 'the average of “nothing happens” and “one step”', 'whether there is a pick does not depend on the count, so the same two weights work for every row'),
        then: () => show('.c2-mat') },
      { say: 'Its entries are the chances along each path, multiplied. The two kinds stay visible: <b>the diagonal is “no pick”</b>, the shaded entries beside it are “a pick, then a side”.',
        card: card('stay: 1 − Nh<br>up: Nh · (N − k)/N = (N − k) h<br>down: Nh · k/N = k h', 'row k of the expected matrix', 'N cancels: each single ball crosses with chance h'),
        then: () => { ctx.el.querySelectorAll('.c2-tot').forEach(e => e.classList.remove('hide')); ctx.el.querySelector('.c2-mat')!.classList.add('diag'); } },
      { say: `Write ${pis()} for the distribution at time t. One slot later, it is multiplied by the expected matrix:`,
        card: card(`${pis('t+h')} = ${pis()} [(1 − Nh) I + Nh P]`, `= (1 − Nh) ${pis()} + Nh ${pis()}P`, `<span class="c2-why"><b>Why the expected matrix?</b> Without a pick the distribution stays ${pis()}; with one it becomes ${pis()}P. Whether there is a pick does not depend on K${sub('t')}, so the chance of each count is the average of the two cases, weighted by 1 − Nh and Nh. Multiplying by a matrix is linear, so averaging the two results is the same as multiplying once by the average matrix.</span>At h = 1/N there is always a pick, and this is the step of Chapter 1.`),
        then: () => ctx.after(ctx.reduced ? 0 : 700, () => ctx.tap(() => { at = (at + 1) % DIV.length; ctx.hold(300); fill(); ctx.sound.tick(); }, 'Tap anywhere to change h')) },
    ]);
  },
};

export const CHAPTER2: RScreen[] = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16];
