// Chapter 2, what the solution looks like: the variance, the whole distribution exactly, why it stays
// where it settles, and the two chapters side by side.
import type { RScreen } from './walk';
import { N } from './scene';
import { tpl, sub, svgSub, mark, binomP, pickAverage } from './ui';
import { stages } from './screens4';
import { card, parts, side } from './screens6';
import { arrowPath, barChart, chain, ease } from './screens8';

const pis = (s: string | number = 't') => `π${sub(s)}`;
const sup = (s: string | number) => `<sup>${s}</sup>`;
const E = '𝔼', Kt = `K${sub('t')}`, pt = `p${sub('t')}`;
const G = '<span class="ffun">G</span>', GV = '<b class="fvec">g</b>';
const pLeft = (t: number) => (1 - Math.exp(-2 * t)) / 2;

/** Pointer and arrow keys on a slider; the keys stay here and do not change screens. */
export function bind(el: HTMLInputElement, step: number, move: (v: number) => void) {
  const lo = Number(el.min), hi = Number(el.max);
  el.addEventListener('input', () => move(Number(el.value)));
  el.addEventListener('keydown', e => {
    const v = Number(el.value), to = { ArrowRight: v + step, ArrowUp: v + step, ArrowLeft: v - step, ArrowDown: v - step, Home: lo, End: hi }[e.key];
    if (to === undefined) return;
    e.preventDefault(); e.stopPropagation();
    move(Math.max(lo, Math.min(hi, to)));
  });
}

// ---------- 13 · the variance ----------
export const S13: RScreen = {
  title: 'The variance, again',
  run(ctx) {
    const W = 580, H = 400, PL = 46, PR = 14, PT = 32, PB = 42, TM = 2, KM = 40, RUNS = 24;
    const X = (t: number) => PL + (W - PL - PR) * t / TM, Y = (k: number) => H - PB - (H - PB - PT) * k / KM;
    const mean = (t: number) => N * pLeft(t), sd = (t: number) => Math.sqrt(N / 4 * (1 - Math.exp(-4 * t)));
    const run = () => {
      let t = 0, k = 0, d = `M${X(0)},${Y(0)}`;
      for (;;) {
        t -= Math.log(1 - Math.random()) / N;
        if (t >= TM) return `${d}H${X(TM)}`;
        k += Math.random() < (N - k) / N ? 1 : -1;
        d += `H${X(t).toFixed(1)}V${Y(k).toFixed(1)}`;
      }
    };
    const ts = Array.from({ length: 121 }, (_, i) => TM * i / 120);
    const line = (f: (t: number) => number, back = false) => (back ? [...ts].reverse() : ts).map(t => `${X(t).toFixed(1)},${Y(f(t)).toFixed(1)}`).join('L');
    ctx.el.innerHTML = tpl('How far do the runs spread?', `
      <div class="two derive">
        <div class="col">
          <div class="raised chart-card"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
            <defs><clipPath id="c2vc"><rect x="${PL}" y="${PT - 8}" width="${W - PL - PR}" height="${H - PT - PB + 8}"/></clipPath></defs>
            <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${H - PB}"/><line class="ax" x1="${PL}" x2="${W - PR}" y1="${H - PB}" y2="${H - PB}"/>
            ${[0, 25, 40].map(k => `<text class="tk" x="${PL - 8}" y="${Y(k) + 4}" text-anchor="end">${k}</text>`).join('')}
            ${[0, 1, 2].map(t => `<text class="tk" x="${X(t)}" y="${H - PB + 18}" text-anchor="middle">${t}</text>`).join('')}
            <text class="tk" x="${(PL + W - PR) / 2}" y="${H - 5}" text-anchor="middle">time t</text>
            <text class="tk ylab" x="${PL - 30}" y="${PT - 16}">${svgSub('K', 't')}</text>
            <g clip-path="url(#c2vc)"><g class="c2-runs">${Array.from({ length: RUNS }, () => `<path d="${run()}"/>`).join('')}</g>
              <g class="c2-band fade hide"><path class="fill" d="M${line(t => mean(t) + sd(t))}L${line(t => mean(t) - sd(t), true)}Z"/>
                <path class="edge" d="M${line(t => mean(t) + sd(t))}"/><path class="edge" d="M${line(t => mean(t) - sd(t))}"/><path class="curve" d="M${line(mean)}"/></g></g>
          </svg></div>
          <div class="small muted legend"><span><i class="sw line-sw c2-runsw"></i><span>${RUNS} runs</span></span><span class="c2-bandleg fade hide"><i class="sw c2-bandsw"></i><span>${E}[${Kt}] ± √Var(${Kt})</span></span></div>
        </div>
        ${side}
      </div>`);
    const D2 = `${E}[(${Kt} − N/2)${sup(2)}]`;
    stages(ctx, [
      { say: `Same method, another function. As in Chapter 1, measure from the middle: ${G}(k) = (k − N/2)${sup(2)}. Write x for k − N/2.`,
        card: `<div class="c2-key sm"><div class="lhs">(Q${GV})${sub('k')} =</div>
          <div class="io"></div><div class="kterm">(N/2 + x) · [(x−1)${sup(2)} − x${sup(2)}]</div><div class="why">down, at rate k</div>
          <div class="io">+</div><div class="kterm">(N/2 − x) · [(x+1)${sup(2)} − x${sup(2)}]</div><div class="why">up, at rate N − k</div>
          <div class="lhs two">= (N/2 + x)(1 − 2x) + (N/2 − x)(1 + 2x)</div><div class="lhs"><b>= N − 4x${sup(2)}</b></div></div>
          <div class="small muted c2-under">each rate times how much that move changes ${G}</div>` },
      { say: `Average over k with ${pis()}. It is the same kind of equation as for the mean, now pulled towards N/4, at rate 4:`,
        card: `<div class="defn"><div class="eq big c2-series">d/dt ${D2}<br>= N − 4 ${D2}</div><div class="eq big c2-series">${D2}<br>= N/4 + (N${sup(2)}/4 − N/4) e${sup('−4t')}</div>
          <div class="small muted">it starts at N${sup(2)}/4: with all the balls on the right, k = 0 is N/2 away from the middle</div></div>` },
      { say: `That is the spread around the middle. The variance is the spread <b>around the mean</b>, so subtract the squared gap between the two.`,
        card: `<div class="defn">${chain(`Var(${Kt})`, [
            [`${D2} − (${E}[${Kt}] − N/2)${sup(2)}`, ''],
            [`N/4 + (N${sup(2)}/4 − N/4) e${sup('−4t')} − N${sup(2)}/4 e${sup('−4t')}`, ''],
            [`<b>N/4 · (1 − e${sup('−4t')})</b>`, '']])}
          <div class="small muted c2-under">the gap is N/2 · e${sup('−2t')}, from the last screen, and its square cancels the N${sup(2)}/4.<br>The variance tends to N/4 = 12.5</div></div>`,
        then: () => ctx.el.querySelectorAll('.c2-band, .c2-bandleg').forEach(e => e.classList.remove('hide')) },
    ]);
  },
};

// ---------- 14 · the whole distribution ----------
export const S14: RScreen = {
  title: 'The whole distribution',
  run(ctx) {
    const W = 580, H = 240, PL = 46, PR = 14, PT = 30, PB = 40, TM = 2, TOP = 0.3, T0 = 0.2;
    const X = (t: number) => PL + (W - PL - PR) * t / TM, Y = (v: number) => H - PB - (H - PB - PT) * v / 0.6;
    const c = barChart({ W, H: 380, kMax: 40, label: `${svgSub('π', 't')}(k)`, ticks: [0, 10, 20, 30, 40], xLabel: 'balls on the left, k', cls: 'c2-ex' });
    ctx.el.innerHTML = tpl('The whole distribution, ball by ball.', `
      <div class="two derive">
        <div class="col c2-over">
          <div class="c2-ball fade">
            <svg width="${W}" height="150" viewBox="0 0 ${W} 150" class="chart">
              ${[['on the left', 130, 'p'], ['on the right', 450, '1 − p']].map(([s, x, p]) => `<rect class="c2-node" x="${Number(x) - 72}" y="36" width="144" height="80" rx="12"/><text class="c2-brl" x="${x}" y="72" text-anchor="middle">${s}</text><text class="c2-ch" x="${x}" y="98" text-anchor="middle">${p}<tspan baseline-shift="sub" font-size="0.72em">t</tspan></text>`).join('')}
              <path class="c2-inh" d="${arrowPath(208, 372, 60, 3)}"/><path class="c2-inh" d="${arrowPath(372, 208, 94, 3)}"/>
              <text class="c2-brl" x="290" y="46" text-anchor="middle">rate 1</text><text class="c2-brl" x="290" y="120" text-anchor="middle">rate 1</text>
              <text class="tk c2-body" x="290" y="16" text-anchor="middle">one ball, crossing each time its clock rings</text>
            </svg>
            <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart c2-pg fade hide">
              <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${H - PB}"/><line class="ax" x1="${PL}" x2="${W - PR}" y1="${H - PB}" y2="${H - PB}"/>
              ${[0, 0.5].map(v => `<text class="tk" x="${PL - 8}" y="${Y(v) + 4}" text-anchor="end">${v ? '½' : 0}</text>`).join('')}
              ${[0, 1, 2].map(t => `<text class="tk" x="${X(t)}" y="${H - PB + 17}" text-anchor="middle">${t}</text>`).join('')}
              <text class="tk" x="${(PL + W - PR) / 2}" y="${H - 5}" text-anchor="middle">time t</text><text class="tk ylab" x="${PL - 14}" y="${PT - 14}">${svgSub('p', 't')}</text>
              <line class="c2-level" x1="${PL}" x2="${W - PR}" y1="${Y(0.5)}" y2="${Y(0.5)}"/>
              <path class="curve" d="M${Array.from({ length: 101 }, (_, i) => `${X(TM * i / 100).toFixed(1)},${Y(pLeft(TM * i / 100)).toFixed(1)}`).join('L')}"/>
            </svg>
          </div>
          <div class="c2-excol fade hide">
            <div class="raised chart-card">${c.svg}</div>
            <div class="small muted legend"><span><i class="sw"></i><span>${pis(0)} e${sup('tQ')}</span></span><span><i class="sw dot-sw"></i><span>Binomial(N, ${pt})</span></span></div>
            <div class="c2-s"><span class="mono">t = <b class="c2-sv"></b></span><input class="gen-slider" type="range" min="50" max="2000" step="10" value="${T0 * 1000}" disabled aria-label="Time t"><span class="mono">${pt} = <b class="c2-pv"></b></span></div>
          </div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
    const T = (ms: number) => (ctx.reduced ? 0 : ms), slider = q<HTMLInputElement>('.gen-slider');
    // The bars average Chapter 1 over the picks; the dots are the formula. Neither knows of the other.
    const move = (v: number) => {
      slider.value = String(v);
      const t = Number(slider.value) / 1000, p = pLeft(t), bars = pickAverage(t);
      c.draw(ctx.el, k => bars[k], TOP); c.dots(ctx.el, k => binomP(N, p, k), TOP);
      q('.c2-sv').textContent = t.toFixed(2); q('.c2-pv').textContent = p.toFixed(2);
    };
    bind(slider, 20, move);
    q('.c2-ex .c2-dots').classList.remove('hide');
    move(T0 * 1000);
    stages(ctx, [
      { say: `In continuous time we can think of the balls as <b>independent</b>, each with a clock of rate 1. So follow one ball. Let ${pt} be its chance of being on the left at time t.`,
        card: parts([[`d${pt}/dt`, 'speed'], '=', [`(1−${pt})`, 'on the right,<br>comes in'], '−', [pt, 'on the left,<br>goes out'], '=', [`1−2${pt}`, '']], 'in − out, as for a bar. It is the equation of the mean with N = 1') },
      { say: 'The ball starts on the right and forgets it at rate 2, until left and right are equally likely.',
        card: card(`${pt} = ½ (1 − e${sup('−2t')})`, 'the chance that one ball is on the left', `Chapter 1 had ½ (1 − (1 − 2/N)${sup('s')}) for a single ball, but its balls were not independent`),
        then: () => q('.c2-pg').classList.remove('hide') },
      { say: `Now take all N balls. They are independent and each is on the left with the same chance ${pt}, so the count on the left is a <b>binomial</b>:`,
        card: parts([[`${pis()}(k)`, 'k balls on<br>the left'], '=', ['C(N, k)', 'which k<br>balls'], '·', [`${pt}${sup('k')}`, 'those on<br>the left'], '·', [`(1−${pt})${sup('N−k')}`, 'the others on<br>the right']], `the bars are ${pis(0)}e${sup('tQ')}, computed without this formula; the dots are the formula`),
        then: () => { q('.c2-ball').classList.add('hide'); ctx.after(T(500), () => q('.c2-excol').classList.remove('hide')); } },
      { say: 'So 51 equations have one short solution, <b>exact at every time t</b>. Drag t to see it.',
        card: `${mark('exact', `<div class="defn"><div class="eq big">${Kt} ~ Binomial(N, ½ (1 − e${sup('−2t')}))</div></div>`)}
          <table class="c2-lim c2-chk"><tr><td>mean</td><td>N ${pt}</td><td>= N/2 · (1 − e${sup('−2t')})</td></tr><tr><td>variance</td><td>N ${pt} (1 − ${pt})</td><td>= N/4 · (1 − e${sup('−4t')})</td></tr></table>
          <div class="small muted c2-under">the same as on the last two screens</div>`,
        then: () => {
          q('.c2-ex').classList.add('live');
          const t0 = performance.now();
          ctx.frame(now => {
            const x = ctx.reduced ? 1 : Math.min(1, Math.max(0, (now - t0 - 700) / 3400));
            move(1000 * (T0 + 1.3 * ease(x)));
            if (x < 1) return true;
            slider.disabled = false;
            return false;
          });
        } },
    ]);
  },
};

// ---------- 15 · why it stays ----------
export const S15: RScreen = {
  title: 'Why it stays',
  run(ctx) {
    const W = 580, H = 300, PL = 46, PR = 14, PT = 30, PB = 40, A = 10, Z = 40, TOP = 0.12, B = H - PB;
    const cw = (W - PL - PR) / (Z - A + 1), X = (k: number) => PL + (k - A + 0.5) * cw, Y = (v: number) => B - (B - PT) * v / TOP;
    const p = Array.from({ length: N + 1 }, (_, k) => binomP(N, 0.5, k));
    ctx.el.innerHTML = tpl('Why does it stay there?', `
      <div class="two derive">
        <div class="col" style="width:580px">
          <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart bchart live">
            <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${B}"/><line class="ax" x1="${PL}" x2="${W - PR}" y1="${B}" y2="${B}"/>
            <text class="tk" x="${PL - 8}" y="${B + 4}" text-anchor="end">0</text><text class="tk" x="${PL - 8}" y="${PT + 4}" text-anchor="end">${TOP}</text>
            ${[10, 20, 25, 30, 40].map(k => `<text class="tk" x="${X(k)}" y="${B + 17}" text-anchor="middle">${k}</text>`).join('')}
            <text class="tk" x="${(PL + W - PR) / 2}" y="${H - 5}" text-anchor="middle">balls on the left, k</text><text class="tk ylab" x="${PL - 14}" y="${PT - 14}">π(k)</text>
            ${Array.from({ length: Z - A + 1 }, (_, i) => `<rect class="vbar" data-k="${A + i}" x="${(X(A + i) - cw * 0.37).toFixed(1)}" width="${(cw * 0.74).toFixed(1)}" y="${Y(p[A + i]).toFixed(1)}" height="${(B - Y(p[A + i])).toFixed(1)}"/>`).join('')}
          </svg>
          <div class="c2-pair fade hide">
            <svg width="${W}" height="130" viewBox="0 0 ${W} 130" class="chart">
              ${[['a', 100], ['b', 480]].map(([s, x]) => `<rect class="c2-node" x="${Number(x) - 40}" y="20" width="80" height="90" rx="12"/><text class="c2-k c2-n${s}" x="${x}" y="70" text-anchor="middle"></text>`).join('')}
              <path class="c2-inh c2-up"/><path class="c2-outh c2-dn"/>
              <text class="c2-ch c2-upt" x="290" y="22" text-anchor="middle"></text><text class="c2-ch c2-dnt" x="290" y="124" text-anchor="middle"></text>
            </svg>
            <div class="c2-s"><span class="mono">k = <b class="c2-kv"></b></span><input class="gen-slider" type="range" min="12" max="37" value="20" disabled aria-label="Count k"></div>
          </div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!, slider = q<HTMLInputElement>('.gen-slider');
    const move = (v: number) => {
      slider.value = String(v);
      const k = Number(slider.value), up = p[k] * (N - k), dn = p[k + 1] * (k + 1);
      ctx.el.querySelectorAll('.vbar').forEach(r => { const j = Number(r.getAttribute('data-k')); r.classList.toggle('dn', j !== k && j !== k + 1); });
      q('.c2-na').textContent = String(k); q('.c2-nb').textContent = String(k + 1); q('.c2-kv').textContent = String(k);
      q('.c2-up').setAttribute('d', arrowPath(146, 434, 46, 1 + 7 * up)); q('.c2-dn').setAttribute('d', arrowPath(434, 146, 84, 1 + 7 * dn));
      q('.c2-upt').textContent = `${p[k].toFixed(3)} · ${N - k} = ${up.toFixed(2)}`; q('.c2-dnt').textContent = `${p[k + 1].toFixed(3)} · ${k + 1} = ${dn.toFixed(2)}`;
    };
    bind(slider, 1, move);
    stages(ctx, [
      { say: `As t grows, each ball’s chance of being on the left tends to ½, and the distribution settles. Call its limit π, with no t.`,
        card: card(`π(k) = C(N, k) / 2${sup('N')}`, '<b>Binomial(N, ½)</b>, the shape from Chapter 1', 'there, even and odd counts took turns, so gaps remained. Picks at random times leave no gaps, and now it really settles') },
      { say: 'A bar is still when what comes in equals what goes out. So look at <b>two neighbouring bars</b>, and what passes between them.',
        card: parts([['π(k) · (N−k)', 'goes up,<br>from k to k + 1'], '=?', ['π(k+1) · (k+1)', 'goes down,<br>from k + 1 to k']], 'each side: the chance of being there × the rate of leaving that way'),
        wait: 5200,
        then: () => {
          ctx.el.querySelector('.c2-pair')!.classList.remove('hide');
          const t0 = performance.now();
          move(16);
          ctx.frame(now => {
            const x = ctx.reduced ? 1 : Math.min(1, Math.max(0, (now - t0 - 900) / 3800)), k = Math.round(16 + 8 * x);
            if (Number(slider.value) !== k) { move(k); ctx.sound.tick(); }
            if (x < 1) return true;
            slider.disabled = false;
            return false;
          });
        } },
      { say: 'They are equal for every k. Leave out the 1/2ᴺ on both sides, and the binomial does the rest:'.replace('2ᴺ', `2${sup('N')}`),
        card: `<div class="defn">${chain('C(N, k) · (N−k)', [
            ['N! / (k! (N−k)!) · (N−k)', ''],
            ['N! / (k! (N−k−1)!)', ''],
            ['N! / ((k+1)! (N−k−1)!) · (k+1)', ''],
            ['<b>C(N, k+1) · (k+1)</b>', '']])}
          <div class="small muted c2-under">first N − k cancels the largest factor of (N−k)!, then k + 1 is put in above and below</div></div>` },
      { say: 'Between any two neighbours, up and down cancel. So <span class="nb">in = out</span> at every bar, and the distribution no longer changes, <b>although balls keep crossing</b>.',
        card: `<div class="defn"><div class="eq big">π(k) (N−k) = π(k+1) (k+1)</div><div class="eq big">so dπ/dt = π Q = 0</div><div>π is the <b>stationary distribution</b></div><div class="small muted">start from π and you stay at π: π e${sup('tQ')} = π for every t</div></div>` },
    ]);
  },
};

// ---------- 16 · side by side ----------
export const S16: RScreen = {
  title: 'Side by side',
  run(ctx) {
    const rows: [string, string, string][][] = [
      [['picks', 'one at every step', '(#picks)' + sub('t') + ' ~ Poisson(Nt)'],
       ['the matrix', 'P', 'Q = N (P − I)'],
       ['one move', `${pis('s+1')} = ${pis('s')} P`, `d${pis()}/dt = ${pis()} Q`],
       ['the distribution', `${pis('s')} = ${pis(0)} P${sup('s')}`, `${pis()} = ${pis(0)} e${sup('tQ')}`]],
      [['the mean', `N/2 · (1 − (1 − 2/N)${sup('s')})`, `N/2 · (1 − e${sup('−2t')})`],
       ['the variance', `N/4 + (1 − 4/N)${sup('s')} N(N − 1)/4<br>− (1 − 2/N)${sup('2s')} N${sup(2)}/4`, `N/4 · (1 − e${sup('−4t')})`],
       ['ball by ball', '<span class="c2-plain">the balls depend on each other</span>', `Binomial(N, ½ (1 − e${sup('−2t')}))`]],
    ];
    const same: [string, string][] = [
      ['a pick', 'k → k + 1 with chance (N − k)/N, k → k − 1 with chance k/N'],
      ['stationary', 'π = Binomial(N, ½): π P = π, so π Q = 0'],
      ['the count', '<b>still whole numbers: 0, 1, 2, …, N</b>']];
    ctx.el.innerHTML = tpl('What changed, and what did not.', `
      <table class="c2-side">
        <tr><th></th><th>Chapter 1: step s</th><th>Chapter 2: time t = s/N</th></tr>
        ${rows.map((g, i) => g.map(([a, b, d]) => `<tr class="fade hide" data-g="${i}"><td>${a}</td><td>${b}</td><td>${d}</td></tr>`).join('')).join('')}
        ${same.map(([a, b]) => `<tr class="fade hide same" data-g="2"><td>${a}</td><td colspan="2">${b}</td></tr>`).join('')}
      </table>`);
    let g = 0;
    const show = () => {
      ctx.snap(g, 3);
      ctx.el.querySelectorAll(`[data-g="${g}"]`).forEach((r, i) => ctx.after(ctx.reduced ? 0 : 160 * i, () => r.classList.remove('hide')));
      ctx.sound.tick();
      if (++g > 2) { ctx.nextPrimary(true); ctx.tap(null); }
    };
    show();
    ctx.tap(show, 'Tap anywhere to continue');
  },
};
