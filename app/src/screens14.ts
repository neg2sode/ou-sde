// Chapter 4, the backward equation. Its way in is the start: Chapter 3 had a letter for it, x₀; in Chapters 1 and 2 it is π₀,
// and it was always the same. The first three screens share one picture: the start on the left, time running right, and the
// distribution standing at the end. Green is forward (π, p), amber backward (f and f_s = P^s f).
import type { RCtx, RScreen } from './walk';
import { N } from './scene';
import { tpl, sub, svgSub, mark, powRows, stepBack, stepDist } from './ui';
import { stages } from './screens4';
import { card, parts, side } from './screens6';
import { chain, ease } from './screens8';
import { bind } from './screens9';
import { normal, ouMean, ouVar } from './screens0';
import { neg, run } from './screens12';

const sup = (s: string | number) => `<sup>${s}</sup>`;
const Xt = `X${sub('t')}`, x0 = `x${sub(0)}`, Ks = `K${sub('s')}`, pi0 = `π${sub(0)}`, pis = `π${sub('s')}`, Ps = `P${sup('s')}`, E = '𝔼';
const F = '<span class="ffun">F</span>', FV = '<b class="fvec">f</b>', FS = `${FV}${sub('s')}`;
export const two = (a: string, b: string) => `${a}<div class="c3-next">${b}</div>`;

/** The question asked about the end: one coin for each ball on the left above half. */
export const coins = (k: number) => Math.max(0, k - N / 2);
/** 25 steps with 50 balls is t = 0.5, so the pictures in steps and in time show the same moment. */
export const STEPS = 25;
/** The same picks for every start: each run is a list of balls, and a start k has balls 0 … k − 1 on the left. */
export function sameRun(picks: number[], k: number): number[] {
  const left = Array.from({ length: N }, (_, i) => i < k);
  let c = k;
  return [k, ...picks.map(i => { left[i] = !left[i]; return (c += left[i] ? 1 : -1); })];
}

// One cell is C high; the middle of count k, and of the position x = (k − 25)/√50, is at the same height on every screen.
export const C = 7, G = C * (N + 1), PT = 34, B = PT + G, H = B + 44, W = 580, THUMB = 18, K0 = 35;
const KY = (k: number) => B - (k + 0.5) * C;
/** The start, drawn as a dot the reader drags up and down: a slider standing on the line x = at, its thumb on the value. */
const dotSlider = (at: number, min: number, max: number, value: number, label: string) =>
  `<input class="gen-slider c4-over c4-up" type="range" min="${min}" max="${max}" step="1" value="${value}" disabled aria-label="${label}" style="left:${at - (C * N + THUMB) / 2}px;top:${PT + G / 2 - 13}px;width:${C * N + THUMB}px">`;
/** What the slider is: its name and value, and how to use it once it is free. */
const startLabel = (at: number, sym: string) => dotLabel(at, `the start, ${sym}`);
export const dotLabel = (at: number, what: string) => `<text class="c2-body c4-lab" x="${at}" y="${PT - 14}">${what} = <tspan class="c4-v"></tspan><tspan class="c4-how fade hide" dx="10">· drag the dot to change it</tspan></text>`;
export const free = (ctx: RCtx) => {
  ctx.el.querySelectorAll<HTMLInputElement>('.gen-slider').forEach(s => { s.disabled = false; });
  ctx.el.querySelectorAll('.c4-how').forEach(e => e.classList.remove('hide'));
};

// ---------- 1 · the start ----------
export const S1: RScreen = {
  title: 'The start',
  run(ctx) {
    const PL = 46, MID = 420, TM = STEPS / N, M = 250, RUNS = 30, dt = TM / M, r = Math.sqrt(N), TOP = N / 2 / r;
    const X = (t: number) => PL + (MID - PL) * t / TM, Y = (x: number) => KY(N / 2 + x * r), D = (p: number) => MID + 130 * p;
    // The equation is linear, so a run from x₀ is the run from 0 with the same random part, plus x₀e^(−2t): dragging x₀ keeps each run's chance.
    const keep = Math.exp(-2 * dt), kick = Math.sqrt(ouVar(dt));
    const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
    const noise = Array.from({ length: RUNS }, () => { const a = [0]; for (let i = 0; i < M; i++) a.push(a[i] * keep + kick * gauss()); return a; });
    const path = (a: number[], from: number) => 'M' + a.map((v, i) => `${X(i * dt).toFixed(1)},${Y(v + ouMean(from, i * dt)).toFixed(1)}`).join('L');
    ctx.el.innerHTML = tpl('Where does the start come in?', `
      <div class="two derive">
        <div class="col c4-pic">
          <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
            <defs><clipPath id="c4a"><rect x="${PL}" y="${PT}" width="0" height="${G}"/></clipPath></defs>
            <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${B}"/><line class="ax" x1="${PL}" x2="${MID}" y1="${B}" y2="${B}"/>
            <line class="c2-level" x1="${PL}" x2="${MID}" y1="${Y(0)}" y2="${Y(0)}"/>
            ${[-3, -2, -1, 0, 1, 2, 3].map(x => `<text class="tk" x="${PL - 16}" y="${Y(x) + 4}" text-anchor="end">${neg(x)}</text>`).join('')}
            ${[0, 0.25, 0.5].map(t => `<text class="tk" x="${X(t)}" y="${B + 18}" text-anchor="middle">${t}</text>`).join('')}
            <text class="tk" x="${(PL + MID) / 2}" y="${H - 6}" text-anchor="middle">time t</text>
            <text class="tk ylab" x="${PL - 16}" y="${PT - 14}" text-anchor="end">x</text>${startLabel(PL, svgSub('x', '0'))}
            <g clip-path="url(#c4a)"><g class="c4-many fade hide">${noise.slice(1).map(() => '<path/>').join('')}</g><path class="c4-one"/></g>
            <g class="c4-end fade hide"><path class="c3-fill"/><path class="c3-green"/><line class="ax" x1="${MID}" x2="${MID}" y1="${PT}" y2="${B}"/>
              <text class="tk" x="${(MID + W) / 2 + 6}" y="${H - 6}" text-anchor="middle">p(x, t) at t = 0.5</text></g>
          </svg>
          ${dotSlider(PL, -Math.round(TOP * 1000), Math.round(TOP * 1000), 1000, 'The start x₀')}
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!, slider = q<HTMLInputElement>('.gen-slider');
    const many = Array.from(ctx.el.querySelectorAll('.c4-many path'));
    const move = (v: number) => {
      slider.value = String(v);
      const from = Number(slider.value) / 1000, m = ouMean(from, TM), s2 = ouVar(TM), XM = (N + 1) / 2 / r;
      q('.c4-one').setAttribute('d', path(noise[0], from));
      many.forEach((p, i) => p.setAttribute('d', path(noise[i + 1], from)));
      const d = 'M' + Array.from({ length: 161 }, (_, i) => { const x = -XM + 2 * XM * i / 160; return `${D(normal(x, m, s2)).toFixed(1)},${Y(x).toFixed(1)}`; }).join('L');
      q('.c4-end .c3-green').setAttribute('d', d); q('.c4-end .c3-fill').setAttribute('d', `${d}H${MID}V${Y(-XM)}Z`);
      q('.c4-v').textContent = neg(from.toFixed(2));
    };
    bind(slider, 50, move);
    move(1000);
    stages(ctx, [
      { say: `In Chapter 3 one run was a path from its start <b>${x0}</b>, and many runs together made a curve.`,
        card: card(`${Xt} ~ Normal(<b>${x0}</b>e${sup('−2t')}, ¼ (1 − e${sup('−4t')}))`, `the position at time t, from the start ${x0}`),
        wait: 3000,
        then: () => run(ctx, 2000, u => {
          q('#c4a rect').setAttribute('width', String((MID - PL) * Math.min(1, u * 2)));
          if (u >= 0.5) q('.c4-many').classList.remove('hide');
          if (u >= 0.8) q('.c4-end').classList.remove('hide');
        }) },
      { say: 'Change the start, and the whole curve moves with it, though not as far: the pull makes each run forget where it began.',
        card: card(`mean = ${x0}e${sup('−2t')}`, 'what is left of the start at time t', `at t = 0.5 it is 0.37 ${x0}`),
        wait: 3400,
        then: () => run(ctx, 2500, u => move(1000 - 3500 * (1 - Math.cos(2 * Math.PI * u)) / 2), () => free(ctx)) },
      { say: `Chapters 1 and 2 have a place for the start too: <b>${pi0}</b>, the distribution at the very beginning. But we only ever put one thing there. <b>What if we start elsewhere?</b>`,
        card: two(parts([[pis, 'after<br>s steps'], '=', [`<b>${pi0}</b>`, '<b>the start</b>'], '·', [Ps, 's steps']], `in continuous time the start has the same place: π${sub('t')} = ${pi0} e${sup('tQ')}`), card(`${pi0} = (1.0, .0, …, .0)`, 'so far, always: no balls on the left, for certain')) },
    ]);
  },
};

/** The same picture in steps: the distribution of every step as a column of cells, one run over it, and the last column as bars.
 *  With `ask`, the coins stand at the end beside the bars, and the average win from each start builds up on the left. */
function steps(ctx: RCtx, ask: boolean) {
  const PL = ask ? 112 : 46, MID = 420, cw = (MID - PL) / (STEPS + 1), X = (s: number) => PL + (s + 0.5) * cw, TOP = 0.3, U = 5, UL = PL - 20;
  const ids = Array.from({ length: N + 1 }, (_, i) => i), cols = Array.from({ length: STEPS + 1 }, (_, i) => i), tick = ask ? UL - 52 : PL - 16;
  const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart c4-steps">
    <defs><clipPath id="c4b"><rect x="${PL}" y="${PT}" width="${cw}" height="${G}"/></clipPath></defs>
    <g clip-path="url(#c4b)">${cols.map(s => `<g class="c4-col ${s ? '' : 'on'}">${ids.map(k => `<rect x="${(PL + s * cw).toFixed(1)}" y="${B - (k + 1) * C}" width="${(cw - 1).toFixed(1)}" height="${C - 1}"/>`).join('')}</g>`).join('')}<path class="c4-one"/></g>
    <line class="ax" x1="${PL}" x2="${PL}" y1="${PT}" y2="${B}"/><line class="ax" x1="${PL}" x2="${MID}" y1="${B}" y2="${B}"/>
    ${[0, 10, 20, 25, 30, 40, 50].map(k => `<text class="tk" x="${tick}" y="${KY(k) + 4}" text-anchor="end">${k}</text>`).join('')}
    <text class="tk ylab" x="${tick}" y="${PT - 14}" text-anchor="end">k</text>${startLabel(PL, 'k')}
    ${[0, 5, 10, 15, 20, 25].map(s => `<text class="tk" x="${X(s)}" y="${B + 18}" text-anchor="middle">${s}</text>`).join('')}
    <text class="tk c2-at" x="${PL}" y="${H - 6}">${svgSub('π', '0')}</text><text class="tk" x="${(PL + MID) / 2}" y="${H - 6}" text-anchor="middle">step s</text>
    <g class="c4-end fade hide">${ids.map(k => `<rect class="c3-bars c4-b" x="${MID + 2}" y="${B - (k + 1) * C}" height="${C - 1}"/>`).join('')}<line class="ax" x1="${MID}" x2="${MID}" y1="${PT}" y2="${B}"/>
      <text class="tk c2-at" x="${MID + 8}" y="${H - 6}">${svgSub('π', String(STEPS))}</text></g>
    ${ask ? `<g class="c4-ask fade hide"><path class="c4-f" d="M${ids.map(k => `${MID + 2 + U * coins(k)},${KY(k)}`).join('L')}"/><text class="c4-amb" x="${MID + 56}" y="${KY(41)}" text-anchor="start">f</text>
      <text class="tk" x="${MID + 2 + U * 25}" y="${PT - 6}" text-anchor="end">25 coins</text></g>
      <g class="c4-u">${ids.map(k => `<rect y="${B - (k + 1) * C}" height="${C - 1}" x="${UL}" width="0"/>`).join('')}<line class="ax c4-ul fade hide" x1="${UL + 1}" x2="${UL + 1}" y1="${PT}" y2="${B}"/><text class="c4-amb c4-un fade hide" x="${UL - 22}" y="${H - 6}" text-anchor="middle">${svgSub('f', String(STEPS))}</text>
      <text class="c4-amb c4-un c4-ans fade hide" x="${UL + 2}" y="${B + 20}" text-anchor="end">the answers</text></g>` : ''}
  </svg>`;
  const html = svg + dotSlider(PL, 0, N, ask ? K0 : 0, 'The start k');
  const laws = ids.map(k => { const out: number[][] = [ids.map(j => (j === k ? 1 : 0))]; for (let s = 1; s <= STEPS; s++) out.push(stepDist(out[s - 1])); return out; });
  const picks = Array.from({ length: STEPS }, () => Math.floor(Math.random() * N));
  const win = (k: number) => laws[k][STEPS].reduce((a, p, j) => a + p * coins(j), 0);
  const el = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!;
  const draw = (k: number) => {
    ctx.el.querySelectorAll('.c4-col').forEach((g, s) => Array.from(g.children).forEach((c, j) => c.setAttribute('opacity', laws[k][s][j] < 5e-4 ? '0' : Math.min(1, Math.sqrt(laws[k][s][j] / TOP)).toFixed(2))));
    el('.c4-steps .c4-one').setAttribute('d', 'M' + sameRun(picks, k).map((c, s) => `${X(s).toFixed(1)},${KY(c)}`).join('L'));
    ctx.el.querySelectorAll('.c4-steps .c4-b').forEach((c, j) => c.setAttribute('width', (130 * laws[k][STEPS][j] / TOP).toFixed(1)));
    el('.c4-steps .c4-v').textContent = String(k);
    ctx.el.querySelectorAll('.c4-u rect').forEach((c, j) => c.classList.toggle('now', j === k));
  };
  /** Show the steps up to a share u of the way. */
  const reveal = (u: number) => el('#c4b rect').setAttribute('width', String(Math.max(cw, (MID - PL) * u)));
  const answer = (k: number) => { const w = U * win(k), c = ctx.el.querySelectorAll('.c4-u rect')[k]; c.setAttribute('x', (UL - w).toFixed(1)); c.setAttribute('width', w.toFixed(1)); };
  return { html, draw, reveal, answer, win };
}

// ---------- 2 · Chapter 1, from any start ----------
export const S2: RScreen = {
  title: 'Chapter 1, from any start',
  run(ctx) {
    const GX = 112, GY = 80, BT = GY + G + 12, BH = 58, BB = BT + BH, TOP = 0.3;
    const ids = Array.from({ length: N + 1 }, (_, i) => i), M = powRows(STEPS), most = Math.max(...M.flat()), pic = steps(ctx, false);
    ctx.el.innerHTML = tpl('Chapter 1 again, from any start.', `
      <div class="two derive">
        <div class="col c2-over">
          <div class="c4-pic fade c4-flow">${pic.html}</div>
          <div class="c4-pic fade hide c4-matrix picked">
            <svg width="${W}" height="${BB + 24}" viewBox="0 0 ${W} ${BB + 24}" class="chart">
              <text class="c2-body c4-lab" x="${GX}" y="10">the start, k = <tspan class="c4-v"></tspan><tspan dx="10">· drag the dot to change it</tspan></text>
              <g class="c4-start"><text class="tk c2-at" x="${GX - 12}" y="${GY - 27}" text-anchor="end">${svgSub('π', '0')}</text>
                ${ids.map(j => `<rect class="scell" x="${GX + j * C}" y="${GY - 38}" width="${C - 1}" height="14"/>`).join('')}</g>
              <text class="tk" x="${GX}" y="${GY - 8}">to j = 0</text><text class="tk" x="${GX + G}" y="${GY - 8}" text-anchor="end">50</text>
              <text class="tk" x="${GX - 12}" y="${GY + 9}" text-anchor="end">from k = 0</text><text class="tk" x="${GX - 12}" y="${GY + G}" text-anchor="end">50</text>
              <text class="c2-brl" x="${GX + G + 16}" y="${GY + 14}">P<tspan baseline-shift="super" font-size="0.72em">${STEPS}</tspan></text>
              <rect class="c4-frame" x="${GX}" y="${GY}" width="${G}" height="${G}"/>
              ${ids.map(k => `<g class="c4-row">${ids.map(j => `<rect x="${GX + j * C}" y="${GY + k * C}" width="${C - 1}" height="${C - 1}" opacity="${Math.sqrt(M[k][j] / most).toFixed(2)}"/>`).join('')}</g>`).join('')}
              <rect class="c4-box" x="${GX - 2}" width="${G + 3}" height="${C + 3}"/><text class="tk c2-at c4-at" x="${GX + G + 16}"></text>
              <text class="tk c2-at" x="${GX - 12}" y="${BB - 20}" text-anchor="end">${svgSub('π', String(STEPS))}</text>
              ${ids.map(j => `<rect class="c3-bars c4-mb" x="${GX + j * C}" width="${C - 1}"/>`).join('')}
              <line class="ax" x1="${GX}" x2="${GX + G}" y1="${BB}" y2="${BB}"/>
              ${[0, 25, 50].map(j => `<text class="tk" x="${GX + (j + 0.5) * C}" y="${BB + 16}" text-anchor="middle">${j}</text>`).join('')}
            </svg>
            <input class="gen-slider c4-over" type="range" min="0" max="${N}" step="1" value="0" disabled aria-label="The start k" style="left:${GX + C / 2 - THUMB / 2}px;top:12px;width:${C * N + THUMB}px">
          </div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!, sliders = Array.from(ctx.el.querySelectorAll<HTMLInputElement>('.gen-slider'));
    const rows = Array.from(ctx.el.querySelectorAll('.c4-row')), strip = Array.from(ctx.el.querySelectorAll('.c4-start .scell')), bars = Array.from(ctx.el.querySelectorAll('.c4-mb'));
    let at = -1;
    const move = (v: number) => {
      const k = Math.round(v);
      if (k === at) return;
      sliders.forEach(s => { s.value = String(k); });
      if (at >= 0) rows[at].classList.remove('on');
      at = k; rows[k].classList.add('on');
      pic.draw(k);
      strip.forEach((e, j) => e.setAttribute('opacity', j === k ? '1' : '0.08'));
      q('.c4-box').setAttribute('y', String(GY + k * C - 2));
      const lab = q('.c4-at'); lab.textContent = `row ${k}`; lab.setAttribute('y', String(Math.max(GY + 34, GY + k * C + 8)));
      bars.forEach((e, j) => { const h = BH * M[k][j] / TOP; e.setAttribute('y', (BB - h).toFixed(1)); e.setAttribute('height', h.toFixed(1)); });
      q('.c4-matrix .c4-v').textContent = String(k);
    };
    sliders.forEach(s => bind(s, 1, move));
    move(0);
    stages(ctx, [
      { say: `Here the start is ${pi0}: all the chance on a single count. Each step spreads it over more counts, and after s steps it has become ${pis}.`,
        card: card(`${pis} = <b>${pi0}</b> ${Ps}`, 'the start, then s steps', 'each column of cells is one step’s distribution: the stronger the cell, the likelier the count. 25 steps of 50 balls is t = 0.5, the same moment as before'),
        wait: 3000,
        then: () => run(ctx, 2000, u => { pic.reveal(Math.min(1, u * 1.25)); if (u >= 0.8) q('.c4-end').classList.remove('hide'); }) },
      { say: 'Move the start, and everything after it moves too. But the later the step, the less it moves: 35 balls more at the start are only 12.6 more, on average, after 25 steps.',
        card: card(`${E}[${Ks}] = N/2 + (<b>k</b> − N/2)(1 − 2/N)${sup('s')}`, 'the mean after s steps, from the start k', `the part of the start that is left shrinks at every step, as ${x0}e${sup('−2t')} does in time`),
        wait: 2900,
        then: () => run(ctx, 2000, u => move(K0 * ease(u)), () => free(ctx)) },
      { say: `One matrix holds all of this. With its 1 in place k, ${pi0} picks out <b>row k of ${Ps}</b>, and that row is the distribution from the start k. Chapter 1 only ever read the top one.`,
        card: card(`(${Ps})${sub('kj')} = P(${Ks} = j | K${sub(0)} = k)`, 'from k to j in s steps: 51 starts, 51 rows'),
        then: () => { q('.c4-flow').classList.add('hide'); ctx.after(ctx.reduced ? 0 : 500, () => q('.c4-matrix').classList.remove('hide')); } },
    ]);
  },
};

// ---------- 3 · one question, every start ----------
export const S3: RScreen = {
  title: 'One question, every start',
  run(ctx) {
    const pic = steps(ctx, true);
    ctx.el.innerHTML = tpl('One question about the end, asked from every start.', `
      <div class="two derive">
        <div class="col"><div class="c4-pic">${pic.html}</div>
          <div class="c3-size c4-win fade hide">from k = <b class="c4-wk"></b>, the average win is <b class="c4-wv"></b> coins</div></div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!, slider = q<HTMLInputElement>('.gen-slider');
    let at = -1;
    const move = (v: number) => {
      const k = Math.round(v);
      if (k === at) return;
      at = k; slider.value = String(k); pic.draw(k);
      q('.c4-wk').textContent = String(k); q('.c4-wv').textContent = pic.win(k).toFixed(2);
    };
    bind(slider, 1, move);
    move(K0);
    pic.reveal(1);
    q('.c4-end').classList.remove('hide');
    stages(ctx, [
      { say: `Now ask something about the end: say we win <b>one coin for each ball on the left above 25</b>. ${F} gives the coins for each count, and the column ${FV} lists them.`,
        card: card(`${E}[${F}(${Ks})] = ${pis} ${FV}`, 'the average win: each chance times its coins, added up', `here ${F}(k) = k − 25 above 25, and 0 below`),
        wait: 1600,
        then: () => ctx.after(ctx.reduced ? 0 : 700, () => { q('.c4-ask').classList.remove('hide'); q('.c4-win').classList.remove('hide'); }) },
      { say: 'A different start gives a different answer. Ask from every start in turn, and write each answer beside the start it belongs to.',
        card: card(`(row k of ${Ps}) · ${FV}`, 'the average win from the start k', 'both columns of coins are drawn to the same scale'),
        wait: 5200,
        then: () => {
          q('.c4-ul').classList.remove('hide');
          let done = -1;
          run(ctx, 4200, u => {
            const k = Math.round(N * Math.min(1, u / 0.8));
            while (done < k) pic.answer(++done);
            move(u <= 0.8 ? k : N - (N - K0) * ease((u - 0.8) / 0.2));
          }, () => free(ctx));
        } },
      { say: `The 51 answers make a column too. Each is a row of ${Ps} times ${FV}, so <b>one multiplication gives them all</b>, before any start is chosen.`,
        card: two(mark('ahead', card(`<span class="c2-new">${FS} = ${Ps} ${FV}</span>`, 'the answers from all the starts, as a column vector')), card(`f${sub('s')}(k) = ${E}[${F}(${Ks}) | K${sub(0)} = k]`, `entry k: the average of ${F} after s steps, from the start k`)),
        then: () => { q('.c4-steps').classList.add('quiet'); ctx.el.querySelectorAll('.c4-un').forEach(e => e.classList.remove('hide')); } },
    ]);
  },
};

// ---------- 4 · one step, by hand ----------
export const S4: RScreen = {
  title: 'One step, by hand',
  run(ctx) {
    const PL = 112, MID = 420, cw = (MID - PL) / (STEPS + 1), U = 5, k = 30, X = (s: number) => PL + (STEPS - s + 0.5) * cw;
    const ids = Array.from({ length: N + 1 }, (_, i) => i), to = Array.from({ length: STEPS + 1 }, (_, i) => i);
    const u = [ids.map(coins)];
    for (let s = 1; s <= STEPS; s++) u.push(stepBack(u[s - 1]));
    // One step, large: a box for where we are, and one for each place the step can lead to. Numbers first, then symbols.
    const LX = 84, RX = 330, MY = 190, BW = 148, BH = 74, HI = 86, LO = 294;
    // The column the boxes read from: its bars for the counts around k, one of them for each box.
    const CX = 462, RH = 24, cy = (j: number) => MY - (j - k) * RH, near = Array.from({ length: 13 }, (_, i) => k - 6 + i);
    const column = (v: number[], name: string, sym: boolean) => `<g class="fade ${sym ? 'hide' : ''} c4-${sym ? 'sym' : 'num'}"><text class="c4-amb c4-val" x="${CX}" y="24">${name}</text>`
      + near.map(j => { const on = Math.abs(j - k) === 1; return `<rect class="c4-fbar ${on ? 'on' : ''}" x="${CX}" y="${cy(j) - RH / 2 + 1}" width="${(9 * v[j]).toFixed(1)}" height="${RH - 2}"/><text class="tk ${on ? 'c2-at' : ''}" x="${CX - 8}" y="${cy(j) + 4}" text-anchor="end">${sym ? (on ? (j > k ? 'k+1' : 'k−1') : '') : j}</text>`; }).join('') + '</g>';
    const link = (y: number, j: number) => `<path class="c4-link" d="M${RX + BW / 2},${y}h8V${cy(j)}h9"/>`;
    const box = (x: number, y: number, num: [string, string], sym: [string, string]) => `<rect class="c2-node" x="${x - BW / 2}" y="${y - BH / 2}" width="${BW}" height="${BH}" rx="6"/>`
      + [num, sym].map(([a, b], i) => `<g class="fade ${i ? 'hide' : ''} c4-${i ? 'sym' : 'num'}"><text class="c2-k" x="${x}" y="${y - 12}" text-anchor="middle">${a}</text><text class="c4-amb c4-val" x="${x}" y="${y + 20}" text-anchor="middle">${b}</text></g>`).join('');
    const arrow = (y: number, num: string, sym: string) => {
      const up = y < MY, ly = (MY + y) / 2 + (up ? -16 : 28);
      return `<line class="c2-arrow" x1="${LX + BW / 2 + 6}" y1="${MY + (up ? -12 : 12)}" x2="${RX - BW / 2 - 10}" y2="${y}" marker-end="url(#c4h)"/>`
        + [num, sym].map((t, i) => `<text class="c2-k fade ${i ? 'hide' : ''} c4-${i ? 'sym' : 'num'}" x="${(LX + RX) / 2 - 8}" y="${ly}" text-anchor="end">${t}</text>`).join('');
    };
    const head = (x: number, num: string, sym: string) => [num, sym].map((t, i) => `<text class="c2-body fade ${i ? 'hide' : ''} c4-head c4-${i ? 'sym' : 'num'}" x="${x}" y="24" text-anchor="middle">${t}</text>`).join('');
    ctx.el.innerHTML = tpl('From one answer to the next: take one step.', `
      <div class="two derive">
        <div class="col c2-over">
          <div class="c4-pic fade c4-hand"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
            <defs><marker id="c4h" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="c2-ahead"/></marker></defs>
            ${head(LX, '1 step back', 's + 1 steps back')}${head(RX, 'at the end', 's steps back')}
            ${arrow(HI, `${N - k}/50`, '(N − k)/N')}${arrow(LO, `${k}/50`, 'k/N')}
            ${column(u[0], `${svgSub('f', '0')} = f`, false)}${column(u[10], svgSub('f', 's'), true)}${link(HI, k + 1)}${link(LO, k - 1)}
            ${box(RX, HI, [`at ${k + 1}`, `f(${k + 1}) = ${coins(k + 1)}`], ['at k + 1', `${svgSub('f', 's')}(k + 1)`])}
            ${box(RX, LO, [`at ${k - 1}`, `f(${k - 1}) = ${coins(k - 1)}`], ['at k − 1', `${svgSub('f', 's')}(k − 1)`])}
            ${box(LX, MY, [`at ${k}`, `${svgSub('f', '1')}(${k}) = ${u[1][k].toFixed(1)}`], ['at k', `${svgSub('f', 's+1')}(k)`])}
          </svg></div>
          <div class="c4-pic fade hide c4-walk"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="chart">
            ${to.map(s => `<g class="c4-back" opacity="0">${ids.map(j => `<rect x="${(X(s) - cw / 2).toFixed(1)}" y="${B - (j + 1) * C}" width="${(cw - 1).toFixed(1)}" height="${C - 1}" opacity="${u[s][j] < 0.02 ? 0 : Math.sqrt(u[s][j] / 25).toFixed(2)}"/>`).join('')}</g>`).join('')}
            <g class="c4-front">${ids.map(j => `<rect y="${B - (j + 1) * C}" height="${C - 1}"/>`).join('')}<line class="ax" y1="${PT}" y2="${B}"/></g>
            <line class="ax" x1="${PL}" x2="${MID}" y1="${B}" y2="${B}"/><line class="ax" x1="${MID}" x2="${MID}" y1="${PT}" y2="${B}"/>
            <path class="c4-f" d="M${ids.map(j => `${MID + 2 + U * coins(j)},${KY(j)}`).join('L')}"/><text class="c4-amb" x="${MID + 56}" y="${KY(41)}">f</text>
            ${[0, 10, 20, 25, 30, 40, 50].map(j => `<text class="tk" x="40" y="${KY(j) + 4}" text-anchor="end">${j}</text>`).join('')}<text class="tk ylab" x="40" y="${PT - 14}" text-anchor="end">k</text>
            ${[25, 20, 15, 10, 5, 0].map(s => `<text class="tk" x="${X(s)}" y="${B + 24}" text-anchor="middle">${s}</text>`).join('')}
            <text class="tk" x="${(PL + MID) / 2}" y="${H - 2}" text-anchor="middle">← steps back from the end, s</text>${dotLabel(PL, 'steps back from the end, s')}
          </svg>
          <input class="gen-slider c4-over" type="range" min="${-STEPS}" max="0" step="1" value="0" disabled aria-label="Steps back from the end, s" style="left:${PL + cw / 2 - THUMB / 2}px;top:${B - 13}px;width:${cw * STEPS + THUMB}px"></div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!, all = (s: string) => ctx.el.querySelectorAll(s), slider = q<HTMLInputElement>('.gen-slider');
    const cols = Array.from(all('.c4-back')), front = Array.from(all('.c4-front rect')), edge = q('.c4-front line');
    const move = (v: number) => {
      const s = Math.round(-v), x = X(s) - cw / 2;
      slider.value = String(-s); slider.setAttribute('aria-valuetext', String(s));
      cols.forEach((c, i) => c.setAttribute('opacity', i <= s ? '0.6' : '0'));
      front.forEach((c, j) => { const w = U * u[s][j]; c.setAttribute('x', (x - w).toFixed(1)); c.setAttribute('width', w.toFixed(1)); });
      edge.setAttribute('x1', String(x)); edge.setAttribute('x2', String(x));
      q('.c4-walk .c4-v').textContent = String(s);
    };
    bind(slider, 1, move);
    move(0);
    const fs = `f${sub('s')}`, fs1 = `f${sub('s+1')}`;
    stages(ctx, [
      { say: `At the end the answers are the coins themselves, the column ${FB(0)} = ${FV}. One step back from the end, at ${k}, we do not know which way it goes, but we know both chances, and both wins.`,
        card: card(`f${sub(1)}(${k}) = ${N - k}/50 · ${coins(k + 1)} + ${k}/50 · ${coins(k - 1)} = ${u[1][k].toFixed(1)}`, 'the average win at 30, one step back from the end') },
      { say: 'Further back it is the same. One step on from s + 1 steps back, we are s steps back, and <b>what happens next depends only on where we are</b>. So the average win from there is an answer we already have.',
        card: card(`${fs1}(k) = (N − k)/N · ${fs}(k + 1)<br>${'&nbsp;'.repeat(9)}+ k/N · ${fs}(k − 1)`, 'average the two neighbours’ answers, each with its chance'),
        then: () => { all('.c4-num').forEach(e => e.classList.add('hide')); ctx.after(ctx.reduced ? 0 : 400, () => all('.c4-sym').forEach(e => e.classList.remove('hide'))); } },
      { say: `The two chances are row k of P. So one multiplication does this at every k, and <b>each one takes the answers one step further back from the end</b>. They begin as ${FV}, and its sharp corner softens on the way.`,
        card: two(card(`<span class="c2-new">${FB('s+1')} = P ${FB('s')}</span>`, 'the answers one step further back'), card(`${FB('s')} = P · … · P ${FV} = ${Ps} ${FV}`, `s times, beginning with ${FB(0)} = ${FV}`)),
        wait: 5200,
        then: () => {
          q('.c4-hand').classList.add('hide');
          ctx.after(ctx.reduced ? 0 : 500, () => q('.c4-walk').classList.remove('hide'));
          run(ctx, 4300, v => move(-Math.round(STEPS * Math.max(0, v - 0.15) / 0.85)), () => free(ctx));
        } },
    ]);
  },
};

/** Forward and backward in one picture: π from the left and f from the right, meeting on a line the reader drags.
 *  pi[i] and f[i] are the columns after i of the n moves, each from its own end. `under` is drawn below the axis. */
export function meeting(ctx: RCtx, o: { n: number; pi: number[][]; f: number[][]; under: string; ticks: [number, string][]; axis: string; label: string; show: (s: number) => string }) {
  const { n, pi, f } = o, PL = MEET.PL, cw = MEET.W / n, X = (s: number) => PL + s * cw, U = 5, FULL = 60, HH = B + 66;
  const ids = Array.from({ length: N + 1 }, (_, i) => i), each = Array.from({ length: n }, (_, i) => i), gap = cw > 8 ? 1 : 0;
  const cells = (i: number, v: number[], top: number, cls: string) => `<g class="${cls}" opacity="0">${ids.map(j => (v[j] / top < 8e-4 ? '' : `<rect x="${X(i).toFixed(2)}" y="${B - (j + 1) * C}" width="${(cw - gap).toFixed(2)}" height="${C - 1}" opacity="${Math.min(1, Math.sqrt(v[j] / top)).toFixed(2)}"/>`)).join('')}</g>`;
  const bars = (cls: string) => `<g class="${cls}">${ids.map(j => `<rect y="${B - (j + 1) * C}" height="${C - 1}"/>`).join('')}</g>`;
  const html = `<div class="c4-pic"><svg width="${W}" height="${HH}" viewBox="0 0 ${W} ${HH}" class="chart c4-meet">
      ${each.map(i => cells(i, pi[i], 0.3, 'c4-gp')).join('')}${each.map(i => cells(i, f[n - 1 - i], 25, 'c4-gf')).join('')}
      <line class="ax" x1="${PL}" x2="${X(n)}" y1="${B}" y2="${B}"/>${bars('c4-bp')}${bars('c4-bf')}<line class="c4-edge" y1="${PT}" y2="${B}"/>
      ${[0, 10, 20, 25, 30, 40, 50].map(j => `<text class="tk" x="40" y="${KY(j) + 4}" text-anchor="end">${j}</text>`).join('')}<text class="tk ylab" x="40" y="${PT - 14}" text-anchor="end">k</text>
      <text class="c4-tok c4-tp" x="${PL - 8}" y="${B + 29}" text-anchor="end">${svgSub('π', '0')}</text>${o.under}<text class="c4-tok c4-tf" x="${X(n) + 8}" y="${B + 29}">f</text>
      ${o.ticks.map(([s, t]) => `<text class="tk" x="${X(s)}" y="${B + 50}" text-anchor="middle">${t}</text>`).join('')}<text class="tk" x="${(PL + X(n)) / 2}" y="${HH - 1}" text-anchor="middle">${o.axis}</text>
      ${dotLabel(PL, o.label)}
    </svg>
    <input class="gen-slider c4-over" type="range" min="0" max="${n}" step="1" value="0" disabled aria-label="Where they meet" style="left:${PL - THUMB / 2}px;top:${B - 13}px;width:${cw * n + THUMB}px"></div>`;
  let at = -1;
  /** Meet after s of the n moves; false if they are already there. */
  const draw = (s: number) => {
    if (s === at) return false;
    at = s;
    const q = (sel: string) => ctx.el.querySelector(sel)!, all = (sel: string) => ctx.el.querySelectorAll(sel), x = X(s), most = Math.max(...pi[s]), b = f[n - s];
    (q('.gen-slider') as HTMLInputElement).value = String(s);
    all('.c4-gp').forEach((g, i) => g.setAttribute('opacity', i < s ? '0.5' : '0'));
    all('.c4-gf').forEach((g, i) => g.setAttribute('opacity', i >= s ? '0.5' : '0'));
    all('.c4-bp rect').forEach((r, j) => { const w = FULL * pi[s][j] / most; r.setAttribute('x', (x - w).toFixed(1)); r.setAttribute('width', w.toFixed(1)); });
    all('.c4-bf rect').forEach((r, j) => { r.setAttribute('x', x.toFixed(1)); r.setAttribute('width', (U * b[j]).toFixed(1)); });
    q('.c4-edge').setAttribute('x1', String(x)); q('.c4-edge').setAttribute('x2', String(x));
    q('.c4-v').textContent = o.show(s);
    return true;
  };
  /** The answer, worked out where they meet now. */
  const answer = () => pi[at].reduce((a, p, j) => a + p * f[n - at][j], 0);
  return { html, draw, answer, X, cw };
}
/** Where the meeting picture stands: its left end and its width. */
export const MEET = { PL: 112, W: 308 };
export const fwd = (h: string) => `<span class="c4-fwd">${h}</span>`, PI = (s: string | number) => fwd(`π${sub(s)}`), FB = (s: string | number) => `${FV}${sub(s)}`;

// ---------- 5 · multiply from either end ----------
export const S5: RScreen = {
  title: 'Multiply from either end',
  run(ctx) {
    // Step s is the line between column s − 1 and column s, where the two sides meet. Under each step stands its P.
    const ids = Array.from({ length: N + 1 }, (_, i) => i), each = Array.from({ length: STEPS }, (_, i) => i), cw = MEET.W / STEPS;
    const pi: number[][] = [ids.map(j => (j === K0 ? 1 : 0))], f = [ids.map(coins)];
    each.forEach(i => { pi.push(stepDist(pi[i])); f.push(stepBack(f[i])); });
    const win = pi[STEPS].reduce((a, p, j) => a + p * f[0][j], 0);
    const pic = meeting(ctx, {
      n: STEPS, pi, f, axis: 'step s', label: 'they meet at step s', show: String, ticks: [0, 5, 10, 15, 20, 25].map(s => [s, String(s)]),
      under: `<rect class="c4-give fade hide" y="${B + 14}" width="${cw + 2}" height="20" rx="3"/>${each.map(i => `<text class="c4-tok c4-step" x="${(MEET.PL + (i + 0.5) * cw).toFixed(1)}" y="${B + 29}" text-anchor="middle">P</text>`).join('')}`,
    });
    ctx.el.innerHTML = tpl('The same answer, multiplied from either end.', `
      <div class="two derive">
        <div class="col">
          ${pic.html}
          <div class="c4-sum"><span>${fwd('π')} has taken<b class="c4-fwd c4-np"></b>steps forward</span><span>${FV} has taken<b class="c4-bwd c4-nf"></b>steps back</span><span class="c4-eq"></span></div>
        </div>
        ${side}
      </div>`);
    const q = <T extends Element>(s: string) => ctx.el.querySelector<T>(s)!, all = (s: string) => Array.from(ctx.el.querySelectorAll(s)), slider = q<HTMLInputElement>('.gen-slider');
    const ps = all('.c4-step');
    const move = (v: number) => {
      const s = Math.round(v);
      if (!pic.draw(s)) return;
      ps.forEach((p, i) => { p.classList.toggle('c4-tp', i < s); p.classList.toggle('c4-tf', i >= s); });
      // The P that changed hands last, when π gave it back.
      q('.c4-give').setAttribute('x', (pic.X(Math.min(s, STEPS - 1)) - 1).toFixed(1));
      q('.c4-np').textContent = String(s); q('.c4-nf').textContent = String(STEPS - s);
      q('.c4-eq').innerHTML = `${PI(s)} ${FB(STEPS - s)} = ${pic.answer().toFixed(2)} coins`;
    };
    bind(slider, 1, move);
    move(0);
    const L = STEPS - 1;
    stages(ctx, [
      { say: `From the start to the end there are 25 steps, so 25 P’s stand between ${PI(0)} and ${FV}. Give them all to ${fwd('π')}: it walks to the end, and meets ${FV} there.`,
        card: card(`(${PI(0)} P${sup(STEPS)}) ${FV} = ${PI(STEPS)} ${FB(0)}`, `the average win from k = ${K0}: ${win.toFixed(2)} coins`, 'the green bars are always drawn to the same length, so that their shape can be seen'),
        wait: 3300,
        then: () => run(ctx, 2300, u => move(STEPS * u)) },
      { say: `Now ${fwd('π')} gives its last P back, and ${FV} takes it. It is <b>the same P</b>: as ${fwd('π')} goes one step back, ${FV} moves one step on, and the product cannot change.`,
        card: `<div class="defn">${chain(`${PI(STEPS)} ${FB(0)}`, [[`(${PI(L)} <b class="c4-p">P</b>) ${FB(0)}`, 'π’s last step'], [`${PI(L)} (<b class="c4-p">P</b> ${FB(0)})`, 'move the brackets'], [`${PI(L)} ${FB(1)}`, 'now it is f’s first step']])}</div>`,
        wait: 1700,
        then: () => ctx.after(ctx.reduced ? 0 : 900, () => { move(L); q('.c4-give').classList.remove('hide'); ctx.sound.tick(); }) },
      { say: `Do it again and again. <b>Every step ${fwd('π')} gives back is a step ${FV} takes</b>, so together they always make 25, and wherever they meet the answer is the same.`,
        card: parts([[PI('s'), 'the chance of<br>each count, at step s'], '·', [FB('25−s'), 'the average win<br>from each count on'], '=', [win.toFixed(2), 'at every<br>step s']], `${fwd('π')} carries the start forward, ${FV} carries the question backward`),
        wait: 4900,
        then: () => run(ctx, 4000, u => move(u < 0.65 ? L * (1 - u / 0.65) : 10 * ease((u - 0.65) / 0.35)), () => free(ctx)) },
    ]);
  },
};
