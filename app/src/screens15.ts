// Chapter 4 in continuous time: the same meeting picture, with a short time h handed over instead of one P. It gives the
// equation for the answers, df_τ/dτ = Q f_τ. t is the whole time from the start to the end, and never moves; τ is how much of it f has come back, so π has gone t − τ.
import type { RScreen } from './walk';
import { N } from './scene';
import { tpl, sub, svgSub, mark, lawFrom, powRows } from './ui';
import { stages } from './screens4';
import { card, side } from './screens6';
import { chain, ease } from './screens8';
import { bind } from './screens9';
import { neg, num, plot, run } from './screens12';
import { normal, ouMean, ouVar } from './screens0';
import { B, FB, K0, MEET, PI, STEPS, THUMB, dotLabel, S1, S2, S3, S4, S5, coins, free, fwd, meeting, two } from './screens14';

const sup = (s: string | number) => `<sup>${s}</sup>`;
const FV = '<b class="fvec">f</b>';

// ---------- 6 · the equation for the answers ----------
const S6: RScreen = {
  title: 'The equation for the answers',
  run(ctx) {
    const M = 50, TM = 0.5, HC = 4, AT = 30;   // columns of 0.01 each; h is HC of them, handed over at t = 0.30
    const ids = Array.from({ length: N + 1 }, (_, i) => i), times = Array.from({ length: M + 1 }, (_, i) => TM * i / M);
    const pi = times.map(t => lawFrom(K0, t)), f = times.map(t => ids.map(k => lawFrom(k, t).reduce((a, p, j) => a + p * coins(j), 0)));
    const word = (cls: string, v: string) => `<text class="c4-tok ${cls}" y="${B + 29}" text-anchor="middle">e<tspan baseline-shift="super" font-size="0.72em">${v}Q</tspan></text>`;
    const pic = meeting(ctx, {
      n: M, pi, f, axis: 'time from the start', label: 'time back from the end, τ', show: s => (TM * (M - s) / M).toFixed(2), ticks: [[0, '0'], [25, '0.25'], [50, 't = 0.5']],
      under: `<rect class="c4-sp" x="${MEET.PL}" y="${B + 14}" height="20"/><rect class="c4-sf" y="${B + 14}" height="20"/>${word('c4-tp c4-wp', '(t−τ)')}${word('c4-tf c4-wf', 'τ')}
        <g class="c4-slice fade hide"><rect class="c4-give" y="${B + 12}" width="${HC * MEET.W / M}" height="24" rx="3"/><text class="c4-tok c4-sh" y="${B + 29}" text-anchor="middle">h</text></g>`,
    });
    ctx.el.innerHTML = tpl('In continuous time, how do the answers move?', `
      <div class="two derive">
        <div class="col">
          ${pic.html}
          <div class="c4-sum"><span>${fwd('π')} has gone<b class="c4-fwd c4-np"></b>forward</span><span>${FV} has gone<b class="c4-bwd c4-nf"></b>back</span><span class="c4-eq"></span></div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!, slider = q<HTMLInputElement>('.gen-slider');
    const move = (v: number) => {
      const s = Math.round(v), x = pic.X(s), end = pic.X(M);
      if (!pic.draw(s)) return;
      const rest = (TM * s / M).toFixed(2), tau = (TM * (M - s) / M).toFixed(2);
      q('.c4-sp').setAttribute('width', String(x - MEET.PL)); q('.c4-sf').setAttribute('x', String(x)); q('.c4-sf').setAttribute('width', String(end - x));
      const put = (c: string, a: number, b: number, need: number) => { q(c).setAttribute('x', String((a + b) / 2)); q(c).setAttribute('opacity', b - a < need ? '0' : '1'); };
      // While a piece is marked at the meeting line, f's name keeps clear of it.
      const room = q('.c4-slice').classList.contains('hide') ? 0 : HC * pic.cw;
      put('.c4-wp', MEET.PL, x, 76); put('.c4-wf', Math.min(end, x + room), end, 44);
      const at = Math.min(s, M - HC);
      q('.c4-give').setAttribute('x', String(pic.X(at))); q('.c4-sh').setAttribute('x', String(pic.X(at + HC / 2)));
      q('.c4-np').textContent = `t − τ = ${rest}`; q('.c4-nf').textContent = `τ = ${tau}`;
      q('.c4-eq').innerHTML = `${PI(rest)} ${FB(tau)} = ${pic.answer().toFixed(2)} coins`;
    };
    bind(slider, 1, move);
    move(0);
    const E = (v: string) => `<b class="c4-p">e${sup(`${v}Q`)}</b>`;
    const win = pi[M].reduce((a, p, j) => a + p * coins(j), 0).toFixed(2), inSteps = powRows(STEPS)[K0].reduce((a, p, j) => a + p * coins(j), 0).toFixed(2);
    stages(ctx, [
      { say: `In Chapter 2 a pick can come at any moment, and e${sup('tQ')} takes the place of P${sup('s')}. Here <b>t is the whole time</b>, from the start to the end. ${FV} comes a time τ back from the end, and ${fwd('π')} goes the rest of the way, t − τ.`,
        card: two(card('<span class="c2-new">τ</span>', 'the time back from the end', `it can be anything from 0 to t; here t = ${TM}`),
          `<div class="defn">${chain(`${PI('t')} ${FV}`, [[`${PI(0)} e${sup('tQ')} ${FV}`, 'the average win'], [`(${PI(0)} e${sup('(t−τ)Q')}) (e${sup('τQ')} ${FV})`, 'split the time t in two'], [`${PI('t−τ')} ${FB('τ')}`, `${FB('τ')} = e${sup('τQ')} ${FV}`]])}<div class="small muted">${win} coins, not quite Chapter 1’s ${inSteps}: the number of steps is now random, and ${STEPS} only on average</div></div>`),
        wait: 4300,
        then: () => run(ctx, 3300, u => move(u < 0.6 ? M * u / 0.6 : M - (M - AT) * ease((u - 0.6) / 0.4))) },
      { say: `Before, one P changed hands. Now it is a short time <b>h</b>: ${fwd('π')} gives it back, and ${FV} takes it. So τ grows by h, t − τ shrinks by h, and <b>t itself never changes</b>.`,
        card: `<div class="defn">${chain(`${PI('t−τ')} ${FB('τ')}`, [[`(${PI('t−τ−h')} ${E('h')}) ${FB('τ')}`, 'the last h of π’s time'], [`${PI('t−τ−h')} (${E('h')} ${FB('τ')})`, 'move the brackets'], [`${PI('t−τ−h')} ${FB('τ+h')}`, 'now f has gone h further']])}</div>`,
        wait: 1900,
        then: () => {
          q('.c4-slice').classList.remove('hide');
          const x = pic.X(AT - HC);
          q('.c4-give').setAttribute('x', String(x)); q('.c4-sh').setAttribute('x', String(x + HC * pic.cw / 2));
          ctx.after(ctx.reduced ? 0 : 1100, () => { move(AT - HC); ctx.sound.tick(); });
        } },
      { say: `So going back a little further multiplies the answers by e${sup('hQ')}. For a short h this is I + hQ, and what is left out is of size h². That gives <b>the speed of the answers</b>:`,
        card: two(`<div class="defn">${chain(`(${FB('τ+h')} − ${FB('τ')}) / h`, [[`(e${sup('hQ')} − I)/h · ${FB('τ')}`, ''], [`Q ${FB('τ')}`, 'as h → 0']]).replace(/= (Q )/, '→ $1')}</div>`, mark('backode', card(`<span class="c2-new">d${FB('τ')}/dτ = Q ${FB('τ')}</span>`, `beginning with ${FB(0)} = ${FV}`, `its partner, from Chapter 2, is d${PI('t')}/dt = ${PI('t')} Q: the same Q, from the other side`))),
        then: () => free(ctx) },
    ]);
  },
};

// ---------- 7 · the same Q, by column and by row ----------
const S7: RScreen = {
  title: 'Same Q, row or column',
  run(ctx) {
    const W = 580, PH = 224, CW = 72, RH = 36, TX = 52, TY = 64, NX = [350, 450, 550], NY = 124, R = 24, at = ['k−1', 'k', 'k+1'];
    // Q around k: row = from, column = to.
    const Q = [['−N', 'N−k+1', '0'], ['k', '−N', 'N−k'], ['0', 'k+1', '−N']];
    const table = (col: boolean, turned = false) => at.map((a, i) => `<text class="tk" x="${TX + (i + 0.5) * CW}" y="${TY - 8}" text-anchor="middle">${a}</text><text class="tk" x="${TX - 8}" y="${TY + (i + 0.5) * RH + 4}" text-anchor="end">${a}</text>`).join('')
      + Q.map((r, i) => r.map((_, j) => { const v = turned ? Q[j][i] : Q[i][j], on = (col && !turned ? j : i) === 1; return `<rect class="c4-q ${on ? (col ? 'fw' : 'bw') : ''}" x="${TX + j * CW}" y="${TY + i * RH}" width="${CW - 2}" height="${RH - 2}"/><text class="c2-k c4-qt ${on ? 'on' : ''}" x="${TX + (j + 0.5) * CW - 1}" y="${TY + (i + 0.5) * RH + 4}" text-anchor="middle">${v}</text>`; }).join('')).join('');
    /** An arrow over the gap between two places, with its rate. */
    const arc = (a: number, b: number, rate: string, id: string) => `<path class="c2-arrow" d="M${NX[a]},${NY - R - 4}Q${(NX[a] + NX[b]) / 2},${NY - R - 40} ${NX[b] + (a < b ? -10 : 10)},${NY - R - 5}" marker-end="url(#${id})"/><text class="c2-k" x="${(NX[a] + NX[b]) / 2}" y="${NY - R - 32}" text-anchor="middle">${rate}</text>`;
    const places = (sym: string, cls: string) => NX.map((x, i) => `<circle class="c2-node" cx="${x}" cy="${NY}" r="${R}"/><text class="c2-k c4-qt" x="${x}" y="${NY + 5}" text-anchor="middle">${at[i]}</text><text class="c4-tok ${cls}" x="${x}" y="${NY + R + 22}" text-anchor="middle">${sym}(${at[i]})</text>`).join('');
    const panel = (col: boolean, head: string, body: string) => `<svg width="${W}" height="${PH}" viewBox="0 0 ${W} ${PH}" class="chart ${col ? '' : ''}">
      <defs><marker id="c4q${col ? 1 : 2}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="c2-ahead"/></marker></defs>
      ${col ? `<g class="fade c4-q0"><text class="c2-brl" x="${TX}" y="20">${head}</text>${table(true)}</g><g class="fade hide c4-qT"><text class="c2-brl" x="${TX}" y="20">as a column, <tspan class="c4-tp">π</tspan>ᵀ meets row k of Qᵀ</text>${table(true, true)}</g>` : `<text class="c2-brl" x="${TX}" y="20">${head}</text>${table(false)}`}${body}<text class="tk" x="${NX[1]}" y="${NY + R + 44}" text-anchor="middle">and N, the rate of leaving k</text></svg>`;
    ctx.el.innerHTML = tpl('One matrix Q, read by column or by row.', `
      <div class="two derive">
        <div class="col c3-three">
          ${panel(true, '<tspan class="c4-tp">π</tspan>Q reads column k: every way into k', arc(0, 1, 'N−k+1', 'c4q1') + arc(2, 1, 'k+1', 'c4q1') + places('π', 'c4-tp'))}
          ${panel(false, 'Q<tspan class="c4-tf">f</tspan> reads row k: every way out of k', arc(1, 0, 'k', 'c4q2') + arc(1, 2, 'N−k', 'c4q2') + places('f', 'c4-tf'))}
        </div>
        ${side}
      </div>`);
    const P1 = (k: string) => `${fwd('π')}(${k})`, F1 = (k: string) => `${FV}(${k})`;
    /** A product written out entry by entry, one line for each entry. */
    const entries = (first: string, rows: [string, string][]) => `<div class="defn">${chain(first, rows).replaceAll('<div class="ln">= +', '<div class="ln">+').replaceAll('<div class="ln">= −', '<div class="ln">−')}</div>`;
    stages(ctx, [
      { say: `Chapter 2’s Q, around one count k. ${fwd('π')} stands before it and meets <b>column k</b>, where the runs come from. ${FV} stands after it and meets <b>row k</b>, where the run can go.`,
        card: two(
          entries(`(${fwd('π')}Q)(k)`, [[`${P1('k−1')} · (N−k+1)`, 'from k−1'], [`− ${P1('k')} · N`, 'leaving k'], [`+ ${P1('k+1')} · (k+1)`, 'from k+1']]),
          entries(`(Q${FV})(k)`, [[`k · ${F1('k−1')}`, 'to k−1'], [`− N · ${F1('k')}`, 'leaving k'], [`+ (N−k) · ${F1('k+1')}`, 'to k+1']])) },
      { say: `Now write ${fwd('π')} as a column too. Rows and columns change places, and Q turns into its <b>transpose, Qᵀ</b>. Both equations then look the same, and <b>the transpose is the only difference</b>.`,
        card: two(card(`<span class="c2-new">d(${PI('t')}ᵀ)/dt = Qᵀ (${PI('t')}ᵀ)</span>`, 'forward: row k of Qᵀ has the rates into k', `it is d${PI('t')}/dt = ${PI('t')} Q, turned on its side`), card(`<span class="c2-new">d(${FB('τ')})/dτ = Q (${FB('τ')})</span>`, 'backward: row k of Q has the rates out of k')),
        then: () => { ctx.el.querySelector('.c4-q0')!.classList.add('hide'); ctx.el.querySelector('.c4-qT')!.classList.remove('hide'); } },
    ]);
  },
};

// ---------- 8 · Q on the ruler of x: L ----------
/** Φ, by its series; good to rounding for |z| < 8. Beyond that it is 0 or 1, and the series would overflow. */
const Phi = (z: number) => { if (Math.abs(z) > 8) return z > 0 ? 1 : 0; let t = z, sum = z; for (let n = 3; n < 400 && Math.abs(t) > 1e-17; n += 2) sum += t *= z * z / n; return 0.5 + sum * Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI); };
/** The answers in x, for the coins max(x, 0) at the end, a time τ back; and L of them, −2x f′ + ½ f″. */
export const answerX = (x: number, tau: number) => { const m = ouMean(x, tau), s = Math.sqrt(ouVar(tau)); return m * Phi(m / s) + s * s * normal(m, 0, s * s); };
export const LAnswer = (x: number, tau: number) => { const a = Math.exp(-2 * tau), v = ouVar(tau); return -2 * x * a * Phi(a * x / Math.sqrt(v)) + 0.5 * a * a * normal(a * x, 0, v); };
/** Row k of the n-ball Q, times g read at the positions of the counts. */
export const rowTimes = (n: number, k: number, g: (x: number) => number) => {
  const at = (j: number) => g((j - n / 2) / Math.sqrt(n));
  return (k > 0 ? k * at(k - 1) : 0) - n * at(k) + (k < n ? (n - k) * at(k + 1) : 0);
};
const S8: RScreen = {
  title: 'From Q to L',
  run(ctx) {
    const W = 580, H = 384, PL = 50, PR = 16, XM = 2, TAU = 0.1, N0 = 10, AT = 2 / Math.sqrt(N0);
    const X = (x: number) => PL + (W - PL - PR) * (x + XM) / (2 * XM), B1 = 140, Y1 = (v: number) => B1 - 66 * v, B2 = 250, Y2 = (v: number) => B2 - 37 * v;
    const g = (x: number) => answerX(x, TAU);
    ctx.el.innerHTML = tpl('With more and more balls, what does Q become?', `
      <div class="two derive">
        <div class="col">
          <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
            <text class="c2-brl" x="${PL}" y="18">the answers, <tspan class="c4-tf">f</tspan></text><g class="c4-top"></g><path class="c4-line" d="${plot(g, -XM, XM, X, Y1)}"/>
            <line class="ax" x1="${PL}" x2="${W - PR}" y1="${B1}" y2="${B1}"/><text class="tk ylab" x="${PL - 14}" y="${B1 + 18}" text-anchor="end">k</text><g class="c4-ks"></g>
            <text class="tk ylab" x="${PL - 14}" y="${B1 + 36}" text-anchor="end">x</text>${[-2, -1, 0, 1, 2].map(v => `<text class="tk" x="${X(v)}" y="${B1 + 36}" text-anchor="middle">${neg(v)}</text>`).join('')}
            <text class="c2-brl" x="${PL}" y="${B2 - 42}">Q<tspan class="c4-tf">f</tspan>, each bar a row of Q times the bars above</text><g class="c4-bot"></g>
            <line class="ax" x1="${PL}" x2="${W - PR}" y1="${B2}" y2="${B2}"/>${[0, -1, -2, -3].map(v => `<text class="tk" x="${PL - 8}" y="${Y2(v) + 4}" text-anchor="end">${neg(v)}</text>`).join('')}
            <g class="c4-lf fade hide"><path class="curve" d="${plot(x => LAnswer(x, TAU), -XM, XM, X, Y2)}"/><text class="c2-brl" x="${X(1.1)}" y="${Y2(-3)}" text-anchor="end">the curve: L<tspan class="c4-tf">f</tspan></text></g>
          </svg>
          <div class="c2-s"><span class="mono">balls, N = <b class="c3-n"></b></span><input class="gen-slider" type="range" min="0" max="1000" value="0" disabled aria-label="Number of balls N"></div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!, slider = q<HTMLInputElement>('.gen-slider');
    const move = (v: number) => {
      slider.value = String(v);
      const n = 2 * Math.round(N0 / 2 * 100 ** (Number(slider.value) / 1000)), r = Math.sqrt(n), gap = X(1 / r) - X(0), w = gap > 8 ? gap - 3 : gap > 4 ? gap - 1 : gap;
      const ks = Array.from({ length: n + 1 }, (_, k) => k).filter(k => Math.abs(k - n / 2) / r <= XM), mid = Math.round(n / 2 + AT * r), every = [1, 2, 5, 10, 20, 50].find(s => s * gap >= 36)!;
      // The count k, its two neighbours, and the one bar of Qf they give are picked out.
      const bar = (k: number, y: number, to: number, on: boolean) => `<rect class="c4-fbar ${on ? 'on' : ''}" x="${(X((k - n / 2) / r) - w / 2).toFixed(1)}" y="${Math.min(y, to).toFixed(1)}" width="${w.toFixed(1)}" height="${Math.abs(to - y).toFixed(1)}"/>`;
      q('.c4-top').innerHTML = ks.map(k => bar(k, B1, Y1(g((k - n / 2) / r)), Math.abs(k - mid) <= 1)).join('');
      q('.c4-bot').innerHTML = ks.map(k => bar(k, B2, Y2(rowTimes(n, k, g)), k === mid)).join('');
      q('.c4-ks').innerHTML = ks.filter(k => (k - n / 2) % every === 0).map(k => `<text class="tk ${k === mid && n === N0 ? 'c2-at' : ''}" x="${X((k - n / 2) / r).toFixed(1)}" y="${B1 + 18}" text-anchor="middle">${k}</text>`).join('');
      q('.c3-n').textContent = num(n);
    };
    bind(slider, 20, move);
    move(0);
    const f = '<span class="c4-bwd">f</span>', fL = `${f}${sub('left')}`, fR = `${f}${sub('right')}`;
    stages(ctx, [
      { say: 'In Chapter 3 we measured the count from the middle, in units of √N. <b>Only the ruler changes</b>: the same bars, and the same Q, with every k written as an x.',
        card: `<div class="defn"><table class="c2-tab c4-views"><tr><th></th><th>k-view</th><th>x-view</th></tr><tr><td>a place</td><td>k</td><td>x = (k − N/2)/√N</td></tr><tr><td>its neighbours</td><td>k ± 1</td><td>x ± 1/√N</td></tr><tr><td>rate down</td><td>k</td><td>N/2 + x√N</td></tr><tr><td>rate of leaving</td><td>N</td><td>N</td></tr><tr><td>rate up</td><td>N − k</td><td>N/2 − x√N</td></tr></table>
          <div class="small muted">drawn with ${N0} balls, at a time τ = ${TAU} back from the end. The coins are in units of √N too: max(k − N/2, 0) = √N max(x, 0)</div></div>` },
      { say: `Here is row k of Q times ${f} again, in x. ${fL} and ${fR} are the answers at the two neighbours. <b>The same sum in another order</b>: first the terms with x√N, then the terms with N/2.`,
        card: two(`<div class="c3-limit"><div class="c3-name">(Q${f})(x)</div><div class="ln">= (N/2 + x√N) · ${fL}</div><div class="ln">− N · ${f}</div><div class="ln">+ (N/2 − x√N) · ${fR}</div></div>`,
          `<div class="c3-limit"><div class="ln">= −x√N · [ ${fR} − ${fL} ]</div><div class="small muted">the pull</div><div class="ln">+ N/2 · [ ${fR} − 2${f} + ${fL} ]</div><div class="small muted">the random part</div></div>`) },
      { say: `Now let N grow. The neighbours close up, the differences become derivatives, and the bars of Q${f} settle on a smooth curve. <b>What Q becomes, we call L</b>.`,
        card: `<div class="c3-limit"><div class="ln">−x√N · [ ${fR} − ${fL} ]</div><div class="ln">= −2x · [ ${fR} − ${fL} ] / (2/√N) → <b>−2x ∂${f}/∂x</b></div></div>
          <div class="c3-limit"><div class="ln">N/2 · [ ${fR} − 2${f} + ${fL} ]</div><div class="ln">= ½ [ ${fR} − 2${f} + ${fL} ] / (1/√N)² → <b>½ ∂²${f}/∂x²</b></div></div>
          ${card('<span class="c2-new c4-L">L = −2x ∂/∂x + ½ ∂²/∂x²</span>', 'Q, on the ruler of x, as N → ∞', 'the bars of f are read off their curve here. That the real ones approach it we take without proof, as in Chapter 3')}`,
        wait: 4200,
        then: () => { q('.c4-lf').classList.remove('hide'); run(ctx, 3200, u => move(1000 * ease(u)), () => { slider.disabled = false; }); } },
      { say: `So Chapter 2’s equation for the answers becomes one in x, with <b>L in the place of Q</b>. ${f}(x, τ) is the average win from the start x, a time τ back from the end.`,
        card: two(mark('backx', card(`<span class="c2-new">∂${f}/∂τ = L${f}</span>`, `= −2x ∂${f}/∂x + ½ ∂²${f}/∂x²`, `beginning with ${f}(x, 0) = max(x, 0). It is called the <b>Kolmogorov backward equation</b>`)),
          `<div class="defn"><table class="c2-tab c4-views"><tr><th></th><th>k-view</th><th>x-view</th></tr><tr><td>the answers</td><td>${FB('τ')}(k)</td><td>${f}(x, τ)</td></tr><tr><td>what acts on them</td><td>Q, a matrix</td><td>L, derivatives</td></tr><tr><td>at one place</td><td>two neighbours</td><td>slope and bend</td></tr><tr><td>the equation</td><td>d${FB('τ')}/dτ = Q${FV}${sub('τ')}</td><td>∂${f}/∂τ = L${f}</td></tr></table></div>`) + `<div class="c4-wait"><b>Haven’t we seen this before?</b> Chapter 3’s Fokker–Planck:<div class="mono">∂${fwd('p')}/∂t = ∂/∂x (2x ${fwd('p')}) + ½ ∂²${fwd('p')}/∂x²</div></div>` },
    ]);
  },
};

// ---------- 9 · Fokker–Planck again: what Qᵀ becomes ----------
const S9: RScreen = {
  title: 'Two equations, one Q',
  run(ctx) {
    const W = 580, PH = 190, NX = [110, 290, 470], NY = 112, R = 26;
    const panel = (fw: boolean) => {
      const id = `c4x${fw ? 1 : 2}`, sym = fw ? 'p' : 'f', cls = fw ? 'c4-tp' : 'c4-tf', s = (w: string) => svgSub(sym, w), top = NY - R - 5;
      // Each arrow has its whole rate, and the two pieces of it: N/2, and the part with x√N.
      const arc = (a: number, b: number, sign: string, x: string) => `<path class="c2-arrow" d="M${NX[a]},${top}Q${(NX[a] + NX[b]) / 2},${top - 36} ${NX[b] + (a < b ? -10 : 10)},${top}" marker-end="url(#${id})"/>`
        + ([['all', `N/2 ${sign} ${x}√N`], ['rand', 'N/2'], ['pull', `${sign} ${x}√N`]]).map(([r, t]) => `<text class="c2-k c4-rate fade ${r === 'all' ? '' : 'hide'}" data-r="${r}" x="${(NX[a] + NX[b]) / 2}" y="${top - 34}" text-anchor="middle">${t}</text>`).join('');
      return `<svg width="${W}" height="${PH}" viewBox="0 0 ${W} ${PH}" class="chart"><defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="c2-ahead"/></marker></defs>
        <text class="c2-brl" x="${NX[0] - R}" y="18">${fw ? 'forward: runs come <tspan class="c4-tp">from</tspan> the neighbours, at the neighbours’ rates' : 'backward: the run goes <tspan class="c4-tf">to</tspan> the neighbours, at its own rates'}</text>
        ${fw ? arc(0, 1, '−', svgSub('x', 'left')) + arc(2, 1, '+', svgSub('x', 'right')) : arc(1, 0, '+', 'x') + arc(1, 2, '−', 'x')}
        ${NX.map((x, i) => `<circle class="c2-node" cx="${x}" cy="${NY}" r="${R}"/><text class="c2-k c4-qt" x="${x}" y="${NY + 5}" text-anchor="middle">${[svgSub('x', 'left'), 'x', svgSub('x', 'right')][i]}</text><text class="c4-tok ${cls}" x="${x}" y="${NY + R + 22}" text-anchor="middle">${[s('left'), sym, s('right')][i]}</text>`).join('')}</svg>`;
    };
    // Why the sign turns: one rising curve, read at the two neighbours. The same two heights, subtracted the other way round.
    const graph = (fw: boolean) => {
      const id = `c4g${fw ? 1 : 2}`, h = (x: number) => 140 - 84 * ((x - 60) / 440) ** 1.3, AX = 172, end = 530, [a, b] = fw ? [h(NX[0]), h(NX[2])] : [h(NX[2]), h(NX[0])], from = fw ? 2 : 1;
      const line = Array.from({ length: 45 }, (_, i) => 60 + 10 * i).map(x => `${x},${h(x).toFixed(1)}`).join('L');
      return `<svg width="${W}" height="${PH + 6}" viewBox="0 0 ${W} ${PH + 6}" class="chart"><defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="c2-ahead"/></marker></defs>
        <text class="c2-brl" x="84" y="18">${fw ? 'forward: the pull brings runs in <tspan class="c4-tp">from</tspan> the right' : 'backward: the pull takes the run <tspan class="c4-tf">to</tspan> the left'}</text>
        <path class="c4-rise ${fw ? 'fw' : 'bw'}" d="M${line}"/><text class="c4-tok ${fw ? 'c4-tp' : 'c4-tf'}" x="64" y="${h(60) - 12}">${fw ? '2x p' : 'f'}</text>
        <line class="ax" x1="60" x2="500" y1="${AX}" y2="${AX}"/>${NX.map((x, i) => `<line class="c4-guide" x1="${x}" x2="${x}" y1="${h(x)}" y2="${AX}"/><text class="tk ${i === 1 ? 'c2-at' : ''}" x="${x}" y="${AX + 18}" text-anchor="middle">${['left', 'x', 'right'][i]}</text>`).join('')}
        ${[0, 2].map(i => `<line class="c4-guide" x1="${NX[i]}" x2="${end}" y1="${h(NX[i])}" y2="${h(NX[i])}"/><circle class="c4-dot" cx="${NX[i]}" cy="${h(NX[i])}" r="5"/>`).join('')}
        <path class="c2-arrow" d="M${NX[from] - 12},${AX - 12}H${NX[from - 1] + 12}" marker-end="url(#${id})"/>
        <path class="c2-arrow c4-diff" d="M${end},${a}V${b}" marker-end="url(#${id})"/><text class="c4-sign ${fw ? 'c4-tp' : 'c4-tf'}" x="${end + 12}" y="${(a + b) / 2 + 9}">${fw ? '+' : '−'}</text></svg>`;
    };
    ctx.el.innerHTML = tpl('Fokker–Planck and L: two equations from one Q.', `
      <div class="two derive"><div class="col c2-over"><div class="c4-arrows fade">${panel(true)}${panel(false)}</div><div class="c4-graphs fade hide">${graph(true)}${graph(false)}</div></div>${side}</div>`);
    const p = fwd('p'), f = '<span class="c4-bwd">f</span>', at = (v: string, w: string) => `${v}${sub(w)}`;
    const xl = at('x', 'left'), xr = at('x', 'right'), pl = at(p, 'left'), pr = at(p, 'right'), fl = at(f, 'left'), fr = at(f, 'right');
    /** The same card twice, forward above backward: a heading, lines (a label beside each, if it has one), and a note. */
    const pair = (...sides: { head: string; rows: [string, string][]; note?: string }[]) => `<div class="c4-two">${sides.map(c => `<div class="c4-grp"><div class="c4-head">${c.head}</div>${c.rows.map(([l, e]) => `<div class="c4-row">${l ? `<span class="c4-rl">${l}</span>` : ''}<span class="ln">${e}</span></div>`).join('')}${c.note ? `<div class="c4-note">${c.note}</div>` : ''}</div>`).join('')}</div>`;
    const FW = `<span class="c4-fwd">forward</span>`, BW = `<span class="c4-bwd">backward</span>`;
    const rates = (which: string) => ctx.el.querySelectorAll<SVGElement>('.c4-rate').forEach(t => t.classList.toggle('hide', t.dataset.r !== which));
    const show = (graphs: boolean) => { ctx.el.querySelector('.c4-arrows')!.classList.toggle('hide', graphs); ctx.el.querySelector('.c4-graphs')!.classList.toggle('hide', !graphs); };
    stages(ctx, [
      { say: `Chapter 3 found Fokker–Planck from one bar: what comes in, minus what goes out. That is <b>row k of Qᵀ</b>. Here it is in x, beside row k of Q.`,
        card: pair({ head: `${FW}, row k of Qᵀ`, rows: [['from the left', `(N/2 − ${xl}√N) · ${pl}`], ['leaving', `− N · ${p}`], ['from the right', `+ (N/2 + ${xr}√N) · ${pr}`]] },
          { head: `${BW}, row k of Q`, rows: [['to the left', `(N/2 + x√N) · ${fl}`], ['leaving', `− N · ${f}`], ['to the right', `+ (N/2 − x√N) · ${fr}`]] }) },
      { say: `Each rate has two pieces. Take <b>N/2</b> first, the random part. It is the same at every place and in both directions, so from and to make no difference: <b>the two terms are the same</b>.`,
        card: pair({ head: `${FW}, the random part`, rows: [['', `N/2 · [ ${pr} − 2${p} + ${pl} ]`], ['', `→ <b>½ ∂²${p}/∂x²</b>`]] },
          { head: `${BW}, the random part`, rows: [['', `N/2 · [ ${fr} − 2${f} + ${fl} ]`], ['', `→ <b>½ ∂²${f}/∂x²</b>`]] }),
        then: () => rates('rand') },
      { say: `The other piece has <b>x√N</b>, the pull. Forward, each neighbour brings its own x. Backward, there is only the x where the run is. That is <b>why 2x is inside for ${p}, and outside for ${f}</b>.`,
        card: pair({ head: `${FW}, the pull`, rows: [['', `√N · [ ${xr} ${pr} − ${xl} ${pl} ]`], ['', `→ <b>∂/∂x (2x ${p})</b>`]], note: `x changes along with ${p}` },
          { head: `${BW}, the pull`, rows: [['', `√N · [ x ${fl} − x ${fr} ]`], ['', `→ <b>−2x ∂${f}/∂x</b>`]], note: 'the same x twice, so it comes out in front' }),
        then: () => rates('pull') },
      { say: `And <b>why does the sign turn?</b> Say x is above 0, so the pull is to the left, and let both curves rise. Forward, the <b>right</b> comes in, and it is higher: ${p} goes up. Backward, the run goes to the <b>left</b>, and it is lower: ${f} goes down.`,
        card: pair({ head: `${FW}, the pull`, rows: [['', `<b>right − left</b>`], ['', `→ <b>+</b> ∂/∂x (2x ${p})`]], note: 'where the runs come from' },
          { head: `${BW}, the pull`, rows: [['', `<b>left − right</b>`], ['', `→ <b>−</b> 2x ∂${f}/∂x`]], note: 'where the run goes to' }),
        then: () => show(true) },
      { say: `Put the pieces back together. Q becomes L, and Qᵀ becomes its partner, written <b>L*</b>. Transposing swaps <b>from</b> and <b>to</b>, and nothing else. Every difference between the two equations came from that one swap.`,
        card: pair({ head: `${FW}: Fokker–Planck`, rows: [['', `∂${p}/∂t = <b>L*</b>${p}`], ['', `= ∂/∂x (2x ${p}) + ½ ∂²${p}/∂x²`]] },
          { head: `${BW}: Kolmogorov`, rows: [['', `∂${f}/∂τ = <b>L</b>${f}`], ['', `= −2x ∂${f}/∂x + ½ ∂²${f}/∂x²`]] }) + `<div class="c4-like"><b>L*</b> is to <b>L</b> as <b>Qᵀ</b> is to <b>Q</b></div>`,
        then: () => { rates('all'); show(false); } },
    ]);
  },
};

// ---------- 10 · what each term does to the answers ----------
/** The answers for the coins max(x, 0) after a time τ with the pull alone, and with the random part alone. */
export const pullOnly = (x: number, tau: number) => Math.max(x * Math.exp(-2 * tau), 0);
export const randomOnly = (x: number, tau: number) => (tau > 0 ? x * Phi(x / Math.sqrt(tau)) + tau * normal(x, 0, tau) : Math.max(x, 0));
const S10: RScreen = {
  title: 'What each term does to f',
  run(ctx) {
    // The same picture as in Chapter 3, now for f.
    const W = 580, H = 146, PL = 20, PR = 20, PT = 26, B = H - 22, XM = 2.5, TOP = 2.6, TM = 2, SL = 0.7;   // SL: the height of the point whose slide is marked
    const X = (x: number) => PL + (W - PL - PR) * (x + XM) / (2 * XM), Y = (v: number) => B - (B - PT) * v / TOP;
    const VIEWS: [string, (x: number, tau: number) => number][] = [['the pull alone', pullOnly], ['the random part alone', randomOnly], ['both', (x, tau) => (tau > 0 ? answerX(x, tau) : Math.max(x, 0))]];
    ctx.el.innerHTML = tpl('What does each term do to the answers?', `
      <div class="two derive">
        <div class="col c3-three">
          ${VIEWS.map(([name], i) => `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart fade ${i ? 'hide' : ''}" data-v="${i}">
            <text class="c2-brl" x="${PL}" y="14">${name}</text><path class="c4-area"/><path class="c4-line"/><path class="c2-level c3-was" d="M${X(-XM)},${B}H${X(0)}L${X(XM)},${Y(XM)}"/>${i ? '' : `<line class="c4-slide" x1="${X(SL)}" y1="${Y(SL)}" y2="${Y(SL)}"/><circle class="c4-from" cx="${X(SL)}" cy="${Y(SL)}" r="4"/><circle class="c4-dot" cy="${Y(SL)}" r="5"/>`}
            <line class="ax" x1="${PL}" x2="${W - PR}" y1="${B}" y2="${B}"/>${[-2, -1, 0, 1, 2].map(a => `<text class="tk" x="${X(a)}" y="${B + 16}" text-anchor="middle">${neg(a)}</text>`).join('')}</svg>`).join('')}
          <div class="c2-s"><span class="mono">back from the end, τ = <b class="c3-t"></b></span><input class="gen-slider" type="range" min="0" max="1000" step="any" value="0" disabled aria-label="Time back from the end, τ"></div>
          <div class="small muted" style="text-align:center">dashed: the coins at the end, max(x, 0)</div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!, slider = q<HTMLInputElement>('.gen-slider'), f = '<span class="c4-bwd">f</span>';
    const move = (v: number) => {
      slider.value = String(v);
      const tau = TM * v / 1000;
      VIEWS.forEach(([, g], i) => {
        const d = plot(x => g(x, tau), -XM, XM, X, Y);
        q(`[data-v="${i}"] .c4-line`).setAttribute('d', d); q(`[data-v="${i}"] .c4-area`).setAttribute('d', `${d}V${B}H${X(-XM)}Z`);
      });
      // A win of SL coins needs a start further and further out.
      const far = SL * Math.exp(2 * tau), x = X(Math.min(far, XM));
      q('.c4-slide').setAttribute('x2', x.toFixed(1)); q('.c4-dot').setAttribute('cx', x.toFixed(1)); q('.c4-dot').setAttribute('opacity', far > XM ? '0' : '1');
      q('.c3-t').textContent = tau.toFixed(2);
    };
    bind(slider, 20, move);
    move(0);
    // Glide back to the end first, then set off gently: the corner moves fastest at the very start.
    const go = (to: number, last = false) => { const from = Number(slider.value), back = from ? 0.17 : 0; run(ctx, 4000, u => move(u < back ? from * (1 - ease(u / back)) : 1000 * to / TM * ease((u - back) / (1 - back))), () => { if (last) slider.disabled = false; }); };
    stages(ctx, [
      { say: `Keep only the pull. A run from x will be pulled to xe${sup('−2τ')}, so the answer at x is the win there. Every start looks closer in than it is: <b>${f} is stretched sideways</b>, and its corner stays sharp.`,
        card: card(`∂${f}/∂τ = −2x ∂${f}/∂x`, `${f}(x, τ) = max(xe${sup('−2τ')}, 0)`, 'the dots: the same win now needs a start further out. In Chapter 3 the same pull squeezed p'),
        wait: 4900, then: () => go(0.5) },
      { say: `Keep only the random part. At the corner ${f} bends up: it is lower than its neighbours’ average, so it rises. <b>The corner is smoothed out</b>, and even a start below 0 now has a chance to win.`,
        card: card(`∂${f}/∂τ = ½ ∂²${f}/∂x²`, `${f} at x becomes an average of the coins around x, over a wider and wider range`, 'in Chapter 3 the same term spread p, and it did so in the same way'),
        wait: 4900, then: () => { q('[data-v="1"]').classList.remove('hide'); go(1); } },
      { say: `Now both. The random part smooths ${f}, and the pull stretches it, until it is <b>flat: the same answer from every start</b>. Far enough back from the end, the start is forgotten.`,
        card: card(`∂${f}/∂τ = −2x ∂${f}/∂x + ½ ∂²${f}/∂x²`, `${f} settles at 0.20, the average win once the curve is at rest`, 'forward, every start leads to one curve. Backward, every start gets one answer'),
        wait: 4900, then: () => { q('[data-v="2"]').classList.remove('hide'); go(TM, true); } },
    ]);
  },
};

// ---------- 11 · they meet anywhere, in x ----------
/** p from the start x0 after a time s; a little width at s = 0, so that the one point can be drawn. */
const fromStart = (x: number, s: number, x0: number) => normal(x, ouMean(x0, s), Math.max(ouVar(s), 1e-4));
const S11: RScreen = {
  title: 'They meet anywhere',
  run(ctx) {
    const M = 100, T = 0.5, XM = 2.2, X0 = 1, AT = 60, { PL, W: PW } = MEET, W = 580, HH = B + 66, TOP = 34;
    const X = (s: number) => PL + PW * s / M, Y = (x: number) => (TOP + B) / 2 - (B - TOP) * x / (2 * XM), time = (s: number) => T * s / M;
    const end = (x: number, tau: number) => (tau > 0 ? answerX(x, tau) : Math.max(x, 0)), FULL = 60, U = 42;
    // The two backgrounds are painted once, in the colours of the theme; moving the line only uncovers them.
    const shade = (colour: string, v: (x: number, s: number) => number) => {
      const c = document.createElement('canvas'), w = (c.width = M), h = (c.height = 120), g = c.getContext('2d')!;
      g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(colour);
      g.fillRect(0, 0, 1, 1);
      const rgb = g.getImageData(0, 0, 1, 1).data, d = g.createImageData(w, h);
      for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) d.data.set([rgb[0], rgb[1], rgb[2], 255 * Math.min(1, Math.sqrt(Math.max(0, v(XM - 2 * XM * (j + 0.5) / h, time(i + 0.5)))))], 4 * (j * w + i));
      g.putImageData(d, 0, 0);
      return c.toDataURL();
    };
    const back = (id: string) => `<clipPath id="${id}"><rect class="${id}" x="${PL}" y="${TOP}" height="${B - TOP}"/></clipPath>`;
    const picture = (id: string) => `<g clip-path="url(#${id})"><image class="c4-shade ${id}i" x="${PL}" y="${TOP}" width="${PW}" height="${B - TOP}" preserveAspectRatio="none"/></g>`;
    const word = (cls: string, v: string) => `<text class="c4-tok ${cls}" y="${B + 29}" text-anchor="middle">${v}</text>`;
    ctx.el.innerHTML = tpl('In x too, they meet anywhere.', `
      <div class="two derive">
        <div class="col">
          <div class="c4-pic"><svg width="${W}" height="${HH}" viewBox="0 0 ${W} ${HH}" class="chart">
            <defs>${back('c4-hp')}${back('c4-hf')}</defs>
            ${picture('c4-hp')}${picture('c4-hf')}
            <path class="c4-cp"/><path class="c4-cf"/>
            <line class="ax" x1="${PL}" x2="${X(M)}" y1="${B}" y2="${B}"/><line class="c4-edge" y1="${TOP}" y2="${B}"/>
            ${[-2, -1, 0, 1, 2].map(v => `<text class="tk" x="40" y="${Y(v) + 4}" text-anchor="end">${neg(v)}</text>`).join('')}<text class="tk ylab" x="40" y="${TOP - 14}" text-anchor="end">x</text>
            <text class="c4-tok c4-tp" x="${PL - 8}" y="${Y(X0) + 5}" text-anchor="end">${svgSub('x', '0')}</text>
            <rect class="c4-sp" x="${PL}" y="${B + 14}" height="20"/><rect class="c4-sf" y="${B + 14}" height="20"/>${word('c4-tp c4-wp', 't − τ')}${word('c4-tf c4-wf', 'τ')}
            ${[[0, '0'], [M / 2, '0.25'], [M, 't = 0.5']].map(([s, t]) => `<text class="tk" x="${X(Number(s))}" y="${B + 50}" text-anchor="middle">${t}</text>`).join('')}<text class="tk" x="${PL + PW / 2}" y="${HH - 1}" text-anchor="middle">time from the start</text>
            ${dotLabel(PL, 'time back from the end, τ')}
          </svg>
          <input class="gen-slider c4-over" type="range" min="0" max="${M}" step="any" value="0" disabled aria-label="Where they meet" style="left:${PL - THUMB / 2}px;top:${B - 13}px;width:${PW + THUMB}px"></div>
          <div class="c4-sum"><span class="c4-eq"></span></div>
        </div>
        ${side}
      </div>`);
    const q = <E extends Element>(s: string) => ctx.el.querySelector<E>(s)!, slider = q<HTMLInputElement>('.gen-slider');
    const p = fwd('p'), f = '<span class="c4-bwd">f</span>', xs = Array.from({ length: 161 }, (_, i) => -XM + 2 * XM * i / 160);
    const move = (v: number) => {
      const s = Math.max(0, Math.min(M, v)), x = X(s), a = time(s), tau = T - a, gone = a.toFixed(2), come = (T - Number(gone)).toFixed(2);
      slider.value = String(s);
      const ps = xs.map(y => fromStart(y, a, X0)), most = Math.max(...ps);
      const side1 = (ws: number[], sign: number) => `M${x},${Y(-XM)}L${ws.map((w, i) => `${(x + sign * w).toFixed(2)},${Y(xs[i]).toFixed(1)}`).join('L')}L${x},${Y(XM)}Z`;
      q('.c4-cp').setAttribute('d', side1(ps.map(w => FULL * w / most), -1)); q('.c4-cf').setAttribute('d', side1(xs.map(y => U * end(y, tau)), 1));
      q('.c4-edge').setAttribute('x1', String(x)); q('.c4-edge').setAttribute('x2', String(x));
      for (const c of ['.c4-hp', '.c4-sp']) q(c).setAttribute('width', String(x - PL));
      for (const c of ['.c4-hf', '.c4-sf']) { q(c).setAttribute('x', String(x)); q(c).setAttribute('width', String(X(M) - x)); }
      const put = (c: string, l: number, r: number, need: number) => { q(c).setAttribute('x', String((l + r) / 2)); q(c).setAttribute('opacity', r - l < need ? '0' : '1'); };
      put('.c4-wp', PL, x, 56); put('.c4-wf', x, X(M), 20);
      if (q('.c4-v').textContent === come) return;   // the numbers have two decimals, so they change less often than the picture
      q('.c4-v').textContent = come;
      q('.c4-eq').innerHTML = `∫ ${p}(x, ${gone}) ${f}(x, ${come}) dx = ${meetX(X0, a, tau).toFixed(2)}`;
    };
    const paint = () => { q('.c4-hpi').setAttribute('href', shade('--forward', (x, s) => fromStart(x, s, X0) / 2)); q('.c4-hfi').setAttribute('href', shade('--backward', (x, s) => end(x, T - s) / XM)); };
    paint();
    const dark = matchMedia('(prefers-color-scheme: dark)'), again = () => { if (slider.isConnected) paint(); else dark.removeEventListener('change', again); };
    dark.addEventListener('change', again);
    bind(slider, 1, move);
    move(0);
    const grp = (head: string, lines: string[], note = '') => `<div class="c4-grp"><div class="c4-head">${head}</div>${lines.map(l => `<div class="c4-row"><span class="ln">${l}</span></div>`).join('')}${note ? `<div class="c4-note">${note}</div>` : ''}</div>`;
    const both = (...g: string[]) => `<div class="c4-two">${g.join('')}</div>`, INT = (a: string) => `∫ ${a} dx`;
    const byParts = (head: string, first: string, rows: [string, string][]) => `<div class="c4-grp c4-parts"><div class="c4-head">${head}</div>${chain(first, rows)}</div>`;
    stages(ctx, [
      { say: `The same picture, now with curves. ${p} has gone t − τ forward from x${sub(0)} = 1, and ${f} has come τ back. A row times a column was a sum over the counts. In x it is <b>an integral</b>, and again it is the same wherever they meet.`,
        card: both(grp('k-view', [`${PI('t−τ')} ${FB('τ')} = Σ ${PI('t−τ')}(k) ${FB('τ')}(k)`]), grp('x-view', [INT(`${p}(x, t−τ) ${f}(x, τ)`)], `the average win from x${sub(0)}, for every τ`)),
        wait: 5600,
        then: () => run(ctx, 4600, u => move(u < 0.6 ? M * ease(u / 0.6) : M - (M - AT) * ease((u - 0.6) / 0.4))) },
      { say: `Why is it the same? For the matrix, because <b>the brackets can move</b>: a small piece of Q is taken by ${fwd('π')} or by ${FV}. In x, L* and L do the same.`,
        card: both(grp('k-view', [`(${fwd('π')}Q) ${FV} = ${fwd('π')} (Q${FV})`]), grp('x-view', [`${INT(`(L*${p}) ${f}`)} = ${INT(`${p} (L${f})`)}`], 'this is what makes L* the partner of L')) },
      { say: `In x, the brackets move by <b>integrating by parts</b>: the derivative goes over from one factor to the other, and <b>the sign turns</b>. First the pull, which has one derivative.`,
        card: byParts('the rule', INT('u′ v'), [['[u v] − ' + INT('u v′'), '']])
          + byParts('the pull: one turn', INT(`∂/∂x (2x ${p}) · ${f}`), [[`[2x ${p} · ${f}] − ${INT(`2x ${p} · ∂${f}/∂x`)}`, 'by parts'], [`0 − ${INT(`2x ${p} · ∂${f}/∂x`)}`, `${p} is 0 far out`], [`<b>${INT(`${p} · (−2x ∂${f}/∂x)`)}</b>`, 'the pull in L']]) },
      { say: `The random part has <b>two derivatives</b>, so they go over one at a time. The sign turns twice, and is back where it was.`,
        card: byParts('the random part: two turns', INT(`½ ∂²${p}/∂x² · ${f}`), [[`− ${INT(`½ ∂${p}/∂x · ∂${f}/∂x`)}`, 'the first turn'], [`+ ${INT(`½ ${p} · ∂²${f}/∂x²`)}`, 'the second turn'], [`<b>${INT(`${p} · ½ ∂²${f}/∂x²`)}</b>`, 'the random part in L']])
          + `<div class="c4-two c4-sumup">${grp('both together', [`${INT(`(L*${p}) ${f}`)} = ${INT(`${p} (L${f})`)}`])}</div>`,
        then: () => free(ctx) },
    ]);
  },
};
/** The sum where they meet: p after a time a from x0, times the answers a time tau back. */
export const meetX = (x0: number, a: number, tau: number) => {
  const m = ouMean(x0, a), s = Math.sqrt(ouVar(a)), g = (x: number) => (tau > 0 ? answerX(x, tau) : Math.max(x, 0)), h = 0.05;
  if (a <= 0) return g(x0);
  let sum = 0;
  for (let z = -7; z <= 7; z += h) sum += normal(z, 0, 1) * g(m + s * z) * h;
  return sum;
};

// ---------- 12 · side by side ----------
const S12: RScreen = {
  title: 'Side by side',
  run(ctx) {
    const p = fwd('p'), f = '<span class="c4-bwd">f</span>', words = (t: string) => `<span class="c2-plain">${t}</span>`;
    const rows: [string, string, string][][] = [
      [['begins with', words(`the start: ${PI(0)}, or x${sub(0)}`), words(`a question about the end: ${FV}`)],
       ['asks', words('from this start, where are the runs later?'), words('for this question, what is the answer from each start?')]],
      [['Chapter 1: steps', `${PI('s+1')} = ${PI('s')} P`, `${FB('s+1')} = P ${FB('s')}`],
       ['Chapter 2: time', `d${PI('t')}/dt = ${PI('t')} Q`, `d${FB('τ')}/dτ = Q ${FB('τ')}`],
       ['Chapter 3: position', `∂${p}/∂t = (L*) ${p}`, `∂${f}/∂τ = (L) ${f}`]],
      [['the pull', `∂/∂x (2x ${p})`, `−2x ∂${f}/∂x`],
       ['the random part', `½ ∂²${p}/∂x²`, `½ ∂²${f}/∂x²`],
       ['in the long run', words('every start leads to one curve'), words('every start has one answer')]],
    ];
    const same: [string, string][] = [['where they meet', `<b class="c2-plain">anywhere, and the answer is the same:</b> ${PI('t−τ')} ${FB('τ')}<span class="c2-plain">, or</span> ∫ ${p}(x, t−τ) ${f}(x, τ) dx`]];
    ctx.el.innerHTML = tpl('Forward and backward, side by side.', `
      <table class="c2-side c3-side">
        <tr><th></th><th><span class="c4-fwd">forward</span></th><th><span class="c4-bwd">backward</span></th></tr>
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

export const CHAPTER4: RScreen[] = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12];
