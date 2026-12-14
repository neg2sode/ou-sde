// Section zoom-outs (reference/samples/ZoomForward.dc.html): the camera starts close on the
// last tile the reader saw, then eases out over 3.4 s to the whole section, joined in reading order.
import { mount, type Ctx, type Screen } from '../screen';
import * as M from '../lib/math';

const CW = 1280, CH = 644; // the content area
const TW = 720, TH = 560;

// ---------- tiles: the real visuals, drawn at world scale ----------
const head = (n: number, name: string) => `<div class="tt"><span class="n">${n}</span><span class="name">${name}</span></div>`;
const m = (s: string, c = '', size = 32) => `<div class="m" style="font-size:${size}px;${c ? `color:${c}` : ''}">${s}</div>`;
const note = (s: string) => `<div class="note">${s}</div>`;
const FW = 'var(--forward)', BW = 'var(--backward)';

function bars(p: number[], h: number, outline?: number[]) {
  const mx = Math.max(...p, ...(outline ?? []));
  return `<div style="position:relative;height:${h}px;display:flex;align-items:flex-end;gap:10px;border-bottom:3px solid var(--secondary-text)">${p.map((x, k) => `
    <div style="flex:1 1 0;height:${h}px;position:relative"><div style="position:absolute;left:0;right:0;bottom:0;height:${Math.max(1, Math.round((h * x) / mx))}px;background:var(--forward);border-radius:4px 4px 0 0"></div>${outline ? `<div style="position:absolute;left:-4px;right:-4px;bottom:${Math.round((h * outline[k]) / mx)}px;height:4px;background:var(--secondary-text)"></div>` : ''}</div>`).join('')}</div>`;
}
function ticks(times: number[], T: number) {
  return `<div style="position:relative;flex:1 1 auto;height:50px;border-radius:10px;background:var(--raised)">${times.map(x => `<div style="position:absolute;left:${(x / T) * 100}%;top:8px;width:4px;height:34px;background:var(--text)"></div>`).join('')}</div>`;
}
// a fixed, seeded rain so the tile looks the same each time
function seeded(n: number, rate: number, T: number) {
  let s = n;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const out: number[] = [];
  for (let x = -Math.log(1 - rnd()) / rate; x < T; x += -Math.log(1 - rnd()) / rate) out.push(x);
  return out;
}

const TILES: Record<string, (n: number) => string> = {
  E2: n => head(n, 'Metronome, then rain')
    + `<div style="display:flex;align-items:center;gap:16px"><span class="note" style="width:170px">metronome</span>${ticks(Array.from({ length: 19 }, (_, i) => (i + 1) / 10), 2)}</div>`
    + `<div style="display:flex;align-items:center;gap:16px"><span class="note" style="width:170px">rain</span>${ticks(seeded(7, 10, 2), 2)}</div>`
    + `<div style="display:grid;grid-template-columns:170px 1fr;gap:16px;align-items:center"><span class="note">odd picks</span><div style="height:20px;border-radius:10px;background:var(--sunken)"><div style="height:20px;width:50%;border-radius:10px;background:var(--text)"></div></div></div>`
    + note('Rain mixes odd and even. The metronome never does.'),
  E5: n => head(n, 'N clocks, one clock')
    + `<div style="display:flex;gap:10px;flex-wrap:wrap;width:220px">${Array.from({ length: 10 }, () => '<span style="width:30px;height:30px;border-radius:15px;background:var(--secondary-text)"></span>').join('')}</div>`
    + m('10 clocks × rate 1') + m('= 1 clock × rate 10') + m('λ = N', '', 36) + note('and the ball that rings is a random pick'),
  E6: n => head(n, 'From P to Q')
    + m('P(dt) ≈ (1 − λdt) I + λdt P', '', 34) + m('&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= I + λ(P − I) dt', '', 34)
    + m('Q = λ(P − I) = P′(0)', '', 38) + note('jumps i → j per unit time spent in i'),
  E7: n => {
    const Q = M.urnQ(10);
    const grid = `<div style="width:300px;height:300px;display:grid;grid-template-columns:repeat(11,1fr);grid-template-rows:repeat(11,1fr);gap:3px">${Q.flatMap((r, k) => r.map((x, j) => `<div style="background:${j === k ? 'var(--text)' : x ? 'var(--forward)' : 'var(--sunken)'};border-radius:3px"></div>`)).join('')}</div>`;
    return head(n, 'The urn’s Q') + `<div style="display:flex;gap:30px;align-items:center">${grid}<div style="display:flex;flex-direction:column;gap:14px">${m('aₖ = N − k', FW)}${m('bₖ = k', FW)}${m('Qₖₖ = −N')}${note('only neighbours')}</div></div>`;
  },
  E12: n => head(n, 'Inflow − outflow')
    + `<div style="display:flex;align-items:center;justify-content:space-between;font-family:var(--font-maths);font-size:30px">
        <div style="width:90px;height:90px;border-radius:45px;border:3px solid var(--secondary-text);display:flex;align-items:center;justify-content:center">k−1</div>
        <span style="color:var(--forward)">→</span>
        <div style="width:120px;height:120px;border-radius:60px;background:var(--forward);color:var(--background);display:flex;align-items:center;justify-content:center">k</div>
        <span style="color:var(--forward)">←</span>
        <div style="width:90px;height:90px;border-radius:45px;border:3px solid var(--secondary-text);display:flex;align-items:center;justify-content:center">k+1</div></div>`
    + m('dpₖ/dt = (N−k+1)pₖ₋₁ + (k+1)pₖ₊₁ − N pₖ', '', 26) + note('in from the neighbours, at their rates; out at your own'),
  E14: n => {
    const p = M.binom(10, 1 - M.qStay(0.35)), J = M.wallFlux(p);
    return head(n, 'The walls go quiet')
      + `<div style="position:relative;height:44px">${J.map((j, k) => `<span style="position:absolute;left:${((k + 1) / 11) * 100}%;transform:translateX(-50%);font-family:var(--font-maths);font-size:${Math.round(14 + 30 * Math.min(1, Math.abs(j) / 2))}px;color:var(--forward);opacity:${Math.abs(j) < 0.05 ? 0.15 : 1}">→</span>`).join('')}</div>`
      + bars(p, 220) + note('flow across every wall, shrinking to nothing');
  },
  E15: n => head(n, 'Zero flux → binomial') + bars(M.binomHalf(10), 240, M.binomHalf(10))
    + m('πₖ(N − k) = πₖ₊₁(k + 1)', '', 28) + m('→ πₖ = C(N, k) / 2ᴺ', FW, 28),
  E16: n => head(n, 'Why binomial') + m('one ball:', 'var(--secondary-text)', 28) + m('Q = [ −1 1 ; 1 −1 ]')
    + m('half its time in each urn', '', 30) + note('ten independent fair coins → Binomial(10, ½)'),
  E18: n => {
    const f = Array.from({ length: 11 }, (_, k) => (k >= 7 ? 10 : 0)), u = M.priceBack(10, f, 0.4);
    return head(n, 'Backward: du/dt = Qu')
      + `<div style="display:flex;align-items:flex-end;gap:8px;height:200px;border-bottom:3px solid var(--secondary-text)">${u.map(x => `<div style="flex:1 1 0;height:${Math.max(2, (x / 10) * 190)}px;background:var(--backward-fill);border:3px solid var(--backward);border-bottom:none;border-radius:4px 4px 0 0"></div>`).join('')}</div>`
      + m('du/dτ = Qu', BW, 38) + note('worth from here, with τ to go: look ahead with your own rates');
  },
  E19: n => head(n, 'The mean, rate 2') + m('(Qf)ₖ = N − 2k', BW, 34) + m('dm/dt = N − 2m') + m('m(t) = N/2 + (k₀ − N/2)e^{−2t}', '', 28)
    + note('rate 2: one ball’s eigenvalue'),
  E20: n => head(n, 'The variance, N/4')
    + `<div style="display:grid;grid-template-columns:200px 1fr;gap:18px;align-items:center"><span class="note">squeeze · 4V</span><div style="height:24px;border-radius:12px;background:var(--text);width:83%"></div><span class="note">widen · N</span><div style="height:24px;border-radius:12px;background:var(--backward);width:83%"></div></div>`
    + m('dV/dt = −4V + N', '', 34) + m('V* = N/4', BW, 34) + note('imbalance squeezes, churn widens: they balance'),
  E21: n => {
    const rows = [0, 1, 2, 3].map(k => M.qOnMonomial(10, k));
    return head(n, 'Why the moments close')
      + `<div style="display:grid;grid-template-columns:repeat(4,90px);gap:8px;font-family:var(--font-maths);font-size:28px;text-align:center">${rows.flatMap((c, r) => [0, 1, 2, 3].map(i => `<div style="height:60px;display:flex;align-items:center;justify-content:center;border-radius:8px;${i === r ? 'background:var(--text);color:var(--background)' : i > r ? 'color:var(--hairline)' : 'background:var(--raised)'}">${i <= r ? c[i] : 0}</div>`)).join('')}</div>`
      + note('degree n → degree ≤ n; the n-th moment relaxes at rate 2n');
  },
};

interface Placed { id: string; n: number; x: number; y: number }
interface Arrow { x: number; y: number; ch: string }

function zoomOut(ctx: Ctx, o: { title: string; bracket: string; bracketColour: string; tiles: Placed[]; arrows: Arrow[]; extra?: string; W: number; H: number; start: string }) {
  const tiles = o.tiles.map(t => `<div class="tile" style="left:${t.x}px;top:${t.y}px">${TILES[t.id](t.n)}</div>`).join('');
  const arrows = o.arrows.map(a => `<div class="arrow" style="left:${a.x}px;top:${a.y}px">${a.ch}</div>`).join('');
  const { q } = mount(ctx.el, `
    <div style="position:absolute;inset:0;overflow:hidden">
      <div class="world" style="width:${o.W}px;height:${o.H}px">
        <div class="late" style="position:absolute;left:80px;top:50px;display:flex;align-items:baseline;gap:30px;transition:opacity 1.2s ease .3s">
          <span style="font-family:var(--font-display);font-size:64px;font-weight:700">${o.title}</span>
          <span class="mono" style="font-size:48px;color:${o.bracketColour}">${o.bracket}</span>
        </div>
        ${tiles}
        <div class="late" style="transition:opacity 1.2s ease .6s">${arrows}${o.extra ?? ''}</div>
      </div>
    </div>`);
  const world = q('.world'), lates = Array.from(ctx.el.querySelectorAll<HTMLElement>('.late'));
  const last = o.tiles.find(t => t.id === o.start)!;
  const fit = Math.min(CW / (o.W + 40), CH / (o.H + 40));
  const cam = (sc: number, cx: number, cy: number, animate: boolean) => {
    world.style.transition = animate ? '' : 'none';
    world.style.transform = `translate(${(CW / 2 - cx * sc).toFixed(1)}px, ${(CH / 2 - cy * sc).toFixed(1)}px) scale(${sc})`;
  };
  const go = () => {
    cam(Math.min(1.05, CH / (TH + 60)), last.x + TW / 2, last.y + TH / 2, false);
    lates.forEach(l => { l.style.opacity = '0'; });
    void world.offsetWidth; // commit the close-up before easing out
    ctx.after(ctx.reduced ? 0 : 1400, () => {
      cam(fit, o.W / 2, o.H / 2, true);
      lates.forEach(l => { l.style.opacity = '1'; });
    });
  };
  ctx.centre({ label: '↺ Zoom again', onClick: go });
  go();
}

// the forward chain: two rows of four, snaking (1 2 3 4 / 8 7 6 5)
const FORWARD: Placed[] = [
  { id: 'E2', n: 1, x: 80, y: 190 }, { id: 'E5', n: 2, x: 880, y: 190 }, { id: 'E6', n: 3, x: 1680, y: 190 }, { id: 'E7', n: 4, x: 2480, y: 190 },
  { id: 'E12', n: 5, x: 2480, y: 850 }, { id: 'E14', n: 6, x: 1680, y: 850 }, { id: 'E15', n: 7, x: 880, y: 850 }, { id: 'E16', n: 8, x: 80, y: 850 },
];
const FORWARD_ARROWS: Arrow[] = [
  { x: 800, y: 430, ch: '→' }, { x: 1600, y: 430, ch: '→' }, { x: 2400, y: 430, ch: '→' },
  { x: 2800, y: 752, ch: '↓' },
  { x: 2400, y: 1090, ch: '←' }, { x: 1600, y: 1090, ch: '←' }, { x: 800, y: 1090, ch: '←' },
];

export const E17: Screen = ctx => zoomOut(ctx, {
  title: 'Level 2, the forward side', bracket: '(π₀ e^{tQ}) f', bracketColour: FW,
  tiles: FORWARD, arrows: FORWARD_ARROWS, W: 3280, H: 1460, start: 'E16',
});

export const E22: Screen = ctx => {
  const yQ = 1450, yB = 1760;
  const backward: Placed[] = [
    { id: 'E18', n: 9, x: 80, y: yB }, { id: 'E19', n: 10, x: 880, y: yB }, { id: 'E20', n: 11, x: 1680, y: yB }, { id: 'E21', n: 12, x: 2480, y: yB },
  ];
  const extra = `
    <div style="position:absolute;left:80px;top:${yQ}px;width:3120px;height:260px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:60px">
      <div style="text-align:right;display:flex;flex-direction:column;gap:10px;align-items:flex-end">
        <span class="mono" style="font-size:72px;color:${FW}">↑ dp/dt = pQ</span>
        <span style="font-size:40px;color:var(--secondary-text)">forward: the crowd · Q acts from the right</span>
      </div>
      <span class="mono" style="font-size:180px;font-weight:600;line-height:1">Q</span>
      <div style="display:flex;flex-direction:column;gap:10px">
        <span class="mono" style="font-size:72px;color:${BW}">du/dt = Qu ↓</span>
        <span style="font-size:40px;color:var(--secondary-text)">backward: the prices · Q acts from the left</span>
      </div>
    </div>`;
  zoomOut(ctx, {
    title: 'Level 2', bracket: '(π₀ e^{tQ}) f = π₀ (e^{tQ} f)', bracketColour: 'var(--text)',
    tiles: [...FORWARD, ...backward],
    arrows: [...FORWARD_ARROWS, { x: 800, y: yB + 240, ch: '→' }, { x: 1600, y: yB + 240, ch: '→' }, { x: 2400, y: yB + 240, ch: '→' }],
    extra, W: 3280, H: yB + TH + 40, start: 'E21',
  });
};
