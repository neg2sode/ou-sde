// Chapter 2, what the clock becomes as h → 0: how many picks (Poisson), how long until the next one
// (exponential, no memory), and the same clock seen ball by ball.
import type { RScreen } from './walk';
import { N } from './scene';
import { tpl, sub, svgSub, binomP, poissonP } from './ui';
import { stages } from './screens4';

const sup = (s: string | number) => `<sup>${s}</sup>`;
const T0 = `t${sub(0)}`;   // the time already waited, on screen 5
const E = '𝔼', Picks = `(#picks)${sub('t')}`;
export const card = (sym: string, means = '', note = '') =>
  `<div class="defn"><div class="eq big">${sym}</div>${means ? `<div>${means}</div>` : ''}${note ? `<div class="small muted">${note}</div>` : ''}</div>`;
/** An equation with the meaning of each part written under it. A bare string is an operator. */
export const parts = (ps: (string | [string, string])[], note = '') => `<div class="defn"><div class="parts">${ps.map(p => typeof p === 'string'
  ? `<span class="op">${p}</span>` : `<span class="part"><span class="sym">${p[0]}</span><span class="mean">${p[1]}</span></span>`).join('')}</div>${note ? `<div class="small muted">${note}</div>` : ''}</div>`;
export const side = `<div class="col side text-col" style="width:520px"><p class="say fade"></p><div class="stagecard fade"></div></div>`;

// ---------- 4 · how many picks by time t ----------
export const S4: RScreen = {
  title: 'How many picks',
  run(ctx) {
    const W = 580, H = 380, PL = 46, PR = 14, PT = 34, PB = 44, NM = 45, BASE = H - PB, cw = (W - PL - PR) / (NM + 1);
    const X = (n: number) => PL + (n + 0.5) * cw;
    ctx.el.innerHTML = tpl('How many picks by time t?', `
      <div class="two derive">
        <div class="col">
          <div class="raised chart-card"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart bchart">
            <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${BASE}"/><line class="ax" x1="${PL}" x2="${W - PR}" y1="${BASE}" y2="${BASE}"/>
            <text class="tk" x="${PL - 8}" y="${BASE + 4}" text-anchor="end">0</text><text class="tk ymax" x="${PL - 8}" y="${PT + 4}" text-anchor="end"></text>
            ${[0, 10, 20, 30, 40].map(n => `<text class="tk" x="${X(n)}" y="${BASE + 18}" text-anchor="middle">${n}</text>`).join('')}
            <text class="tk" x="${(PL + W - PR) / 2}" y="${H - 4}" text-anchor="middle">number of picks n</text>
            <text class="tk ylab" x="${PL - 30}" y="${PT - 16}" text-anchor="start">P(${svgSub('(#picks)', 't')} = n)</text>
            <text class="tk tbig c2-lab" x="${W - PR}" y="${PT + 2}" text-anchor="end"></text>
            ${Array.from({ length: NM + 1 }, (_, n) => `<rect class="vbar" x="${(X(n) - cw * 0.35).toFixed(1)}" width="${(cw * 0.7).toFixed(1)}" y="${BASE}" height="0"/>`).join('')}
            <g class="c2-mean fade hide"><line y1="${PT + 24}" y2="${BASE}"/><text y="${PT + 16}" text-anchor="middle"></text></g>
            <g class="pois fade hide">${Array.from({ length: NM + 1 }, () => '<circle class="dot" r="3"/>').join('')}</g>
          </svg></div>
          <div class="small muted legend"><span><i class="sw"></i><span class="c2-leg">Binomial(t/h, Nh)</span></span><span class="c2-pl fade hide"><i class="sw dot-sw"></i><span>Poisson(Nt)</span></span></div>
          <div class="c2-s fade hide"><span class="mono">t = <b class="c2-sv"></b></span><input class="gen-slider" type="range" min="100" max="500" value="200" disabled aria-label="Time t"><span class="mono">mean = <b class="c2-mv"></b></span></div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    const rects = Array.from(ctx.el.querySelectorAll('.vbar')), dotsP = Array.from(ctx.el.querySelectorAll('.pois circle'));
    // d = 1/(Nh): slots per average pick. d = null is the limit h → 0.
    const draw = (s: number, d: number | null) => {
      const top = d === 1 ? 1 : 0.2, Y = (v: number) => BASE - (BASE - PT) * v / top;
      rects.forEach((r, n) => { const y = Y(d ? binomP(Math.round(N * s * d), 1 / d, n) : poissonP(N * s, n)); r.setAttribute('y', y.toFixed(1)); r.setAttribute('height', (BASE - y).toFixed(1)); });
      dotsP.forEach((c, n) => { c.setAttribute('cx', X(n).toFixed(1)); c.setAttribute('cy', Y(poissonP(N * s, n)).toFixed(1)); });
      q('.ymax').textContent = top === 1 ? '1' : '0.2';
      const S = s.toFixed(2).replace(/0$/, ''), m = String(Math.round(N * s * 10) / 10);
      q('.c2-lab').textContent = d ? `t = ${S}, h = 1/${N * d}` : `t = ${S}, h → 0`;
      q('.c2-mean').setAttribute('transform', `translate(${X(N * s).toFixed(1)} 0)`);
      q('.c2-mean text').textContent = `mean = ${m}`;
      q('.c2-sv').textContent = S; q('.c2-mv').textContent = m;
    };
    draw(0.2, 1);
    const T = (ms: number) => (ctx.reduced ? 0 : ms), slider = q<HTMLInputElement>('.gen-slider');
    const move = (v: number) => { slider.value = String(v); draw(Number(slider.value) / 1000, null); };
    slider.addEventListener('input', () => move(Number(slider.value)));
    slider.addEventListener('keydown', e => {
      const v = Number(slider.value), to = { ArrowRight: v + 10, ArrowUp: v + 10, ArrowLeft: v - 10, ArrowDown: v - 10, Home: 100, End: 500 }[e.key];
      if (to === undefined) return;
      e.preventDefault(); e.stopPropagation();
      move(to);
    });
    // N stays, t grows: the bars slide right once, then the reader takes over.
    const glide = () => {
      q('.c2-s').classList.remove('hide'); q('.bchart').classList.add('live');
      const t0 = performance.now();
      ctx.frame(now => {
        const x = ctx.reduced ? 1 : Math.min(1, Math.max(0, (now - t0 - 700) / 2200));
        move(200 + 200 * (x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2));
        if (x < 1) return true;
        slider.disabled = false;
        return false;
      });
    };
    stages(ctx, [
      { say: 'In Chapter 1, s steps meant exactly s picks. Now picks come by chance, so <b>how many there have been by time t is random</b>.',
        card: card(`<span class="c2-new">${Picks}</span>`, '<b>the number of picks by time t</b>, a random variable', `n is a value it can take, as k is for K${sub('t')}. At h = 1/N there is no chance in it: by t = 0.2 it is always 10`) },
      { say: 'By time t there have been t/h slots. Each is an independent trial: a pick with chance Nh, or nothing.',
        card: card(`${Picks} ~ Binomial(t/h, Nh)`, 't/h trials, each with chance Nh', `P(${Picks} = n) is the chance that exactly n of the slots have a pick`),
        then: () => { draw(0.2, 2); } },
      { say: `${Picks} varies from run to run, but <b>its mean does not depend on h</b>: more slots, each less likely, and h cancels.`,
        card: parts([[`${E}[${Picks}]`, 'picks by time t,<br>on average'], '=', ['t/h', 'slots by<br>time t'], '·', ['Nh', 'chance of a<br>pick in each'], '=', ['Nt', 'no h<br>left']]),
        then: () => { q('.c2-mean').classList.remove('hide'); } },
      { say: `What does this become as h → 0? Write m = t/h for the number of slots. ${Picks} = n means that <b>n of the m slots have a pick</b>, and the rest are empty:`,
        card: parts([['C(m, n)', 'ways to choose<br>the n slots'], '·', [`(Nh)${sup('n')}`, 'a pick in<br>each of them'], '·', [`(1 − Nh)${sup('m−n')}`, 'no pick in<br>all the others']], `multiplied together, this is P(${Picks} = n). As h → 0 the slots multiply, but the picks do not: ${E}[${Picks}] = Nt stays. So <b>n ≪ m</b>, and almost every slot is empty`) },
      { say: `Write C(m, n) as m(m − 1)…(m − n + 1) / n!, and move an m${sup('n')} from it to (Nh)${sup('n')}. As h → 0, <b>m ≫ n</b> while <b>m · Nh = Nt never changes</b>, so each factor has a simple limit:`,
        card: `<div class="defn"><table class="c2-lim">
          <tr><td>m(m−1)…(m−n+1) / m${sup('n')}</td><td>→ 1</td><td>n factors, each → 1 as m ≫ n</td></tr>
          <tr><td>(m · Nh)${sup('n')} / n!</td><td>= (Nt)${sup('n')} / n!</td><td>the mean, for every h</td></tr>
          <tr><td>(1 − Nh)${sup('m−n')}</td><td>→ e${sup('−Nt')}</td><td>it is (1 − Nt/m)${sup('m−n')}</td></tr></table></div>` },
      { say: 'Multiply the three limits. This is the <b>Poisson distribution</b>, and h has gone.',
        card: card(`P(${Picks} = n) = e${sup('−Nt')} (Nt)${sup('n')} / n!`, `once h → 0: <b>${Picks} ~ Poisson(Nt)</b>`, 'its mean is still Nt, and so is its variance'),
        wait: 3300,
        then: () => {
          [4, 8, 32].forEach((d, i) => ctx.after(T(300 + 700 * i), () => draw(0.2, d)));
          ctx.after(T(2500), () => { q('.pois').classList.remove('hide'); q('.c2-pl').classList.remove('hide'); draw(0.2, null); q('.c2-leg').textContent = 'the limit h → 0'; });
        } },
      { say: 'N is fixed, so the mean grows in proportion to t. Picks now come at random moments of continuous time: a <b>Poisson process with rate N</b>. Drag t to see it.',
        card: parts([['N', '<b>the rate</b>: picks<br>per unit of time'], '·', ['t', 'time'], '=', [`${E}[${Picks}]`, 'picks by time t,<br>on average']], 'in a very short time h, a pick has chance about Nh, whatever happened before'),
        then: glide },
    ]);
  },
};

// ---------- 5 · how long until the next pick ----------
export const S5: RScreen = {
  title: 'How long until the next',
  run(ctx) {
    const W = 580, H = 380, PL = 46, PR = 14, PT = 34, PB = 44, XM = 0.1, y0 = 0.03;
    const SN = 8, SCW = 53, SX = (j: number) => 25 + SCW * j;   // the opening picture: 8 slots without a pick, then the unknown
    const X = (x: number) => PL + (W - PL - PR) * x / XM, Y = (v: number) => H - PB - (H - PB - PT) * v;
    const curve = (from: number) => 'M' + Array.from({ length: 121 }, (_, i) => { const x = from + (XM - from) * i / 120; return `${X(x).toFixed(1)},${Y(Math.exp(-N * (x - from))).toFixed(1)}`; }).join('L');
    // No pick up to time t: (1 − Nh)^(whole slots so far).
    const stairs = (d: number) => {
      const h = 1 / (N * d), n = Math.round(XM / h);
      let p = `M${X(0)},${Y(1)}`;
      for (let j = 1; j <= n; j++) p += `H${X(j * h).toFixed(1)}V${Y((1 - 1 / d) ** j).toFixed(1)}`;
      return p;
    };
    ctx.el.innerHTML = tpl('How long until the next pick?', `
      <div class="two derive">
        <div class="col">
          <div class="raised chart-card"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
            <g class="c2-pre fade">
              <text class="tk c2-body" x="${SX(0)}" y="96">slots of length h</text>
              ${Array.from({ length: SN + 2 }, (_, j) => `<g class="c2-ws fade${j < SN ? ' hide' : ''}"><rect class="${j < SN ? 'c2-none' : 'c2-unk'}" x="${SX(j) + 2}" y="110" width="${SCW - 4}" height="58" rx="6"/>
                <text class="${j < SN ? 'c2-nop' : 'c2-nop q'}" x="${SX(j + 0.5)}" y="144" text-anchor="middle">${j < SN ? 'no pick' : '?'}</text>${j < SN ? `<text class="tk c2-pr" x="${SX(j + 0.5)}" y="190" text-anchor="middle">1−Nh</text>` : ''}
                ${j < SN - 1 ? `<text class="tk c2-pr" x="${SX(j + 1)}" y="190" text-anchor="middle">·</text>` : ''}</g>`).join('')}
              <g class="c2-sofar fade hide"><path class="c2-brace" d="M${SX(0) + 2},212v10H${SX(SN) - 2}v-10"/><text class="c2-brl" x="${SX(SN / 2)}" y="246" text-anchor="middle">t/h slots, one after another</text>
                <line class="c2-xl" x1="${SX(SN)}" x2="${SX(SN)}" y1="92" y2="228"/><text class="c2-brl" x="${SX(SN)}" y="84" text-anchor="middle">time t</text></g>
            </g>
            <g class="c2-graph fade hide">
            <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${H - PB}"/><line class="ax" x1="${PL}" x2="${W - PR}" y1="${H - PB}" y2="${H - PB}"/>
            ${[0, 0.5, 1].map(v => `<text class="tk" x="${PL - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
            ${[0, 0.02, 0.04, 0.06, 0.08, 0.1].map(x => `<text class="tk" x="${X(x)}" y="${H - PB + 18}" text-anchor="middle">${x}</text>`).join('')}
            <text class="tk" x="${(PL + W - PR) / 2}" y="${H - 4}" text-anchor="middle">time t</text>
            <text class="tk ylab" x="${PL - 30}" y="${PT - 16}">P(wait &gt; t)</text>
            ${[2, 4, 8].map(d => `<path class="c2-stair fade${d === 2 ? '' : ' hide'}" data-d="${d}" d="${stairs(d)}"/>`).join('')}
            <path class="curve c2-exp fade hide" d="${curve(0)}"/>
            <g class="c2-again fade hide"><line class="c2-level" x1="${X(y0)}" x2="${X(y0)}" y1="${Y(1)}" y2="${H - PB}"/><path class="curve c2-copy" d="${curve(y0)}"/>
              <text class="tk c2-at" x="${X(y0) + 8}" y="${Y(1) - 6}">no pick by ${svgSub('t', '0')}: the same curve again</text><text class="tk c2-at" x="${X(y0) + 6}" y="${H - PB - 8}">${svgSub('t', '0')}</text></g>
            <text class="tk tbig c2-lab" x="${W - PR}" y="${Y(0.55)}" text-anchor="end">h = 1/100</text></g>
          </svg></div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    const T = (ms: number) => (ctx.reduced ? 0 : ms);
    stages(ctx, [
      { say: 'Start the clock now, at t = 0. The wait is longer than t exactly when <b>every slot before time t goes by without a pick</b>. The slots are independent, so the chances multiply.',
        card: parts([['P(wait &gt; t)', 'no pick<br>before time t'], '=', [`(1 − Nh)${sup('t/h')}`, 'no pick in a slot,<br>t/h times in a row']], 'at h = 1/N this is 0 after one slot: in Chapter 1 the next pick is always exactly one step away'),
        wait: 2700,
        then: () => {
          ctx.el.querySelectorAll('.c2-ws.hide').forEach((e, j) => ctx.after(T(400 + 200 * j), () => { e.classList.remove('hide'); if (!ctx.reduced) ctx.sound.tick(); }));
          ctx.after(T(2100), () => q('.c2-sofar').classList.remove('hide'));
        } },
      { say: 'Now let t vary. The chance steps down at the end of each slot, and as the slots shrink the stairs become a smooth curve.',
        card: card(`(1 − Nh)${sup('t/h')} → e${sup('−Nt')} <span class="muted">as h → 0</span>`, `<b>P(wait > t) = e${sup('−Nt')}</b>, the exponential distribution with rate N`, 'the mean wait is 1/N, as it should be with N picks per unit of time'),
        wait: 4400,
        then: () => {
          q('.c2-pre').classList.add('hide');
          ctx.after(T(700), () => q('.c2-graph').classList.remove('hide'));
          [4, 8].forEach((d, i) => ctx.after(T(2000 + 850 * i), () => {
            ctx.el.querySelectorAll('.c2-stair').forEach(e => e.classList.toggle('hide', Number((e as SVGElement).dataset.d) !== d));
            q('.c2-lab').textContent = `h = 1/${N * d}`;
          }));
          ctx.after(T(3800), () => { ctx.el.querySelectorAll('.c2-stair').forEach(e => e.classList.add('hide')); q('.c2-exp').classList.remove('hide'); q('.c2-lab').textContent = 'h → 0'; });
        } },
      { say: `Suppose nothing has happened by time ${T0}. How much longer? The time already waited makes no difference: <b>the wait has no memory</b>.`,
        card: card(`P(wait > ${T0} + t | wait > ${T0})<br>= e${sup(`−N(${T0}+t)`)} / e${sup(`−N${T0}`)} = e${sup('−Nt')}`, 'the same as a wait that starts now', 'each slot was an independent trial, so past slots tell nothing about the next one'),
        then: () => { q('.c2-lab').classList.add('hide'); q('.c2-again').classList.remove('hide'); } },
      { say: 'That is why we want this clock. With a fixed beat, we would also need to know how long ago the last pick was. Here <b>the count alone is enough</b>, at every moment.',
        card: card(`what comes next depends only on K${sub('t')}`, `K${sub('t')} is the count at time t`, 'so the process is still a Markov chain, now in continuous time. Among continuous waiting times, only the exponential has no memory') },
    ]);
  },
};

// ---------- 6 · one clock per ball ----------
export const S6: RScreen = {
  title: 'One clock per ball',
  run(ctx) {
    const W = 600, ROW = 8, PL = 66, PR = 8, PT = 18, MY = PT + N * ROW + 26, H = MY + 50, MS = 4200;
    const X = (s: number) => PL + (W - PL - PR) * s;
    // Each ball's own rate-1 clock over one unit of time.
    const picks: { s: number; i: number }[] = [];
    for (let i = 0; i < N; i++) for (let s = -Math.log(1 - Math.random()); s < 1; s -= Math.log(1 - Math.random())) picks.push({ s, i });
    picks.sort((a, b) => a.s - b.s);
    ctx.el.innerHTML = tpl('The same picks, ball by ball.', `
      <div class="two derive">
        <div class="col">
          <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart c2-clocks">
            <text class="tk c2-body" x="${PL - 10}" y="${PT + 9}" text-anchor="end">ball 1</text><text class="tk c2-body" x="${PL - 10}" y="${PT + N * ROW}" text-anchor="end">ball ${N}</text>
            ${Array.from({ length: N }, (_, i) => `<line class="c2-row" x1="${PL}" x2="${W - PR}" y1="${PT + (i + 0.5) * ROW}" y2="${PT + (i + 0.5) * ROW}"/>`).join('')}
            <g class="c2-one fade hide"><rect class="c2-box" x="${PL}" y="${MY - 12}" width="${W - PL - PR}" height="24" rx="4"/><text class="tk c2-body" x="${PL - 10}" y="${MY + 4}" text-anchor="end">all</text></g>
            <g class="c2-ticks">${picks.map(p => `<line class="c2-tick" x1="${X(p.s).toFixed(1)}" x2="${X(p.s).toFixed(1)}" y1="-4" y2="4" style="transform:translateY(${PT + (p.i + 0.5) * ROW}px)"/>`).join('')}</g>
            <line class="c2-cursor" y1="${PT - 6}" y2="${PT + N * ROW}"/>
            ${[0, 0.5, 1].map(s => `<text class="tk" x="${X(s)}" y="${MY + 28}" text-anchor="middle">${s}</text>`).join('')}<text class="tk" x="${X(0.5)}" y="${MY + 44}" text-anchor="middle">time t</text>
          </svg>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    const ticks = Array.from(ctx.el.querySelectorAll<SVGElement>('.c2-tick'));
    const sweep = () => {
      let j = 0, t0 = 0;
      ctx.frame(now => {
        t0 ||= now + 500;
        const s = ctx.reduced ? 1 : Math.min(1, Math.max(0, (now - t0) / MS));
        for (; j < picks.length && picks[j].s <= s; j++) { ticks[j].classList.add('on'); if (!ctx.reduced) ctx.sound.rain(); }
        q('.c2-cursor').setAttribute('x1', String(X(s))); q('.c2-cursor').setAttribute('x2', String(X(s)));
        return s < 1;
      });
    };
    stages(ctx, [
      { say: 'Every pick takes one of the N balls, each equally likely. So what does the clock look like <b>to a single ball</b>?',
        card: parts([['Nh', 'there is a pick<br>in this slot'], '·', ['1/N', 'it takes<br>this ball'], '=', ['h', 'this ball is<br>picked']], '<b>each ball has a clock of rate 1</b>: over one unit of t it is picked once on average, though sometimes never and sometimes more than once'),
        wait: MS + 700, then: sweep },
      { say: 'Put the N clocks on one line and we are back to the picks we started from. <b>Rates add up.</b>',
        card: card('N clocks of rate 1<br>= one clock of rate N', '', `no pick by time t means that every ball is still waiting: (e${sup('−t')})${sup('N')} = e${sup('−Nt')}`),
        wait: 1700,
        then: () => { q('.c2-cursor').remove(); q('.c2-one').classList.remove('hide'); ctx.el.querySelectorAll('.c2-row').forEach(r => r.classList.add('dim')); ticks.forEach(t => { t.style.transform = `translateY(${MY}px)`; }); } },
      { say: 'Seen ball by ball, there is something new: <b>the balls are independent</b>, each following its own clock. In Chapter 1 they were not, since picking one ball meant not picking the others.',
        card: card('N balls, N independent clocks', 'later, this will give us the whole distribution exactly', 'with slots they were not quite independent, since a slot holds at most one pick; as h → 0 that restriction disappears'),
        then: () => { q('.c2-one').classList.add('hide'); ctx.el.querySelectorAll('.c2-row').forEach(r => r.classList.remove('dim')); ticks.forEach((t, j) => { t.style.transform = `translateY(${PT + (picks[j].i + 0.5) * ROW}px)`; }); } },
    ]);
  },
};
