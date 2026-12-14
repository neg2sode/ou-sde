// The ten v3 anchor screens (handoff/05-screens-v3.md), ported from reference/screens/T00–T09.
import { mount, page, PLAY_ICON, type Screen } from '../screen';
import * as M from '../lib/math';
import { crowdHTML, setCrowd } from '../lib/viz';

// ---------- coins ----------
type Metal = 'B' | 'S' | 'G';
const COIN_BG: Record<Metal, string> = { B: 'var(--coin-bronze)', S: 'var(--coin-silver)', G: 'var(--coin-gold)' };
const COIN_SH: Record<Metal, string> = { B: 'var(--coin-bronze-shadow)', S: 'var(--coin-silver-shadow)', G: 'var(--coin-gold-shadow)' };
export const coin = (m: Metal, size: number, extra = '') =>
  `<div style="width:${size}px;height:${size}px;border-radius:${size / 2}px;background:${COIN_BG[m]};box-shadow:${COIN_SH[m]};${extra}"></div>`;

// ---------- A1 · T00 · the urn, one pick at a time ----------
export const A1: Screen = ctx => {
  const { q, qa } = mount(ctx.el, page('Ten balls, two urns. Each pick, one ball at random switches urns.', `
    <div class="paper-area" style="overflow:hidden">
      <div style="position:absolute;left:50%;top:24px;width:940px;height:420px;transform:translateX(-50%)">
        <div style="position:absolute;left:150px;top:60px;width:300px;height:240px;border:3px solid var(--text);border-top:none;border-radius:0 0 28px 28px"></div>
        <div style="position:absolute;left:490px;top:60px;width:300px;height:240px;border:3px solid var(--text);border-top:none;border-radius:0 0 28px 28px"></div>
        <div style="position:absolute;left:150px;top:316px;width:300px;text-align:center;font-size:16px" class="muted">urn A · <span class="mono" style="color:var(--text);font-weight:600">k = <span class="k">3</span></span></div>
        <div style="position:absolute;left:490px;top:316px;width:300px;text-align:center;font-size:16px" class="muted">urn B</div>
        ${Array.from({ length: 10 }, () => '<div class="ball" style="position:absolute;width:38px;height:38px;border-radius:19px;background:var(--secondary-text);transition:left .7s ease,top .7s ease,background .4s"></div>').join('')}
        <div class="mono muted" style="position:absolute;left:0;right:0;top:372px;text-align:center;font-size:14px">pick <span class="n">0</span></div>
        <svg viewBox="0 0 120 120" aria-hidden="true" class="qmark" style="position:absolute;left:10px;top:150px;width:120px;height:120px;transition:opacity 1.6s ease">
          <path d="M30 40 C 30 16, 80 14, 80 40 C 80 60, 56 60, 56 78 M56 98 l0 1" fill="none" style="stroke:var(--secondary-text);stroke-dasharray:220;stroke-dashoffset:220;transition:stroke-dashoffset 1.8s ease-out" stroke-width="4" stroke-linecap="round"/>
        </svg>
      </div>
      <div class="serif question" style="position:absolute;left:0;right:0;bottom:40px;text-align:center;font-size:30px;opacity:0;transition:opacity 1.4s ease">Where will the balls be after n picks, and what will that be worth?</div>
    </div>`));
  const inA = [true, true, true, false, false, false, false, false, false, false];
  let n = 0, mv = -1;
  const balls = qa('.ball');
  const draw = () => {
    let ca = 0, cb = 0;
    inA.forEach((a, i) => {
      const j = a ? ca++ : cb++, L = a ? 150 : 490;
      Object.assign(balls[i].style, { left: `${L + 22 + (j % 5) * 52}px`, top: `${60 + 240 - 14 - 38 - Math.floor(j / 5) * 46}px`, background: i === mv ? 'var(--forward)' : 'var(--secondary-text)' });
    });
    q('.k').textContent = String(inA.filter(Boolean).length);
    q('.n').textContent = String(n);
    if (n >= 4) q('.question').style.opacity = '1';
  };
  draw();
  const path = q('.qmark path') as unknown as SVGPathElement;
  ctx.after(900, () => { path.style.strokeDashoffset = '0'; });
  ctx.after(4600, () => { q('.qmark').style.opacity = '0'; });
  ctx.every(1300, () => { const i = Math.floor(Math.random() * 10); inA[i] = !inA[i]; n++; mv = i; draw(); });
};

// ---------- B1 · T01 · three coins, one night ----------
export const B1: Screen = ctx => {
  const { q, qa } = mount(ctx.el, page('Overnight, each coin may stay, or change to the metal next to it.', `
    <div class="paper-area" style="overflow:hidden">
      <div style="position:absolute;left:50%;top:20px;width:1000px;height:470px;transform:translateX(-50%)">
        <svg viewBox="0 0 1000 120" style="position:absolute;left:0;top:120px;width:1000px;height:120px" aria-hidden="true">
          <path d="M260 100 C 330 30, 430 30, 480 90" fill="none" style="stroke:var(--secondary-text)" stroke-width="2" stroke-dasharray="5 5"/>
          <path d="M520 90 C 570 30, 670 30, 740 100" fill="none" style="stroke:var(--secondary-text)" stroke-width="2" stroke-dasharray="5 5"/>
          <text x="370" y="36" font-family="JetBrains Mono" font-size="15" style="fill:var(--secondary-text)" text-anchor="middle">0.4 → · ← 0.2</text>
          <text x="630" y="36" font-family="JetBrains Mono" font-size="15" style="fill:var(--secondary-text)" text-anchor="middle">0.3 → · ← 0.3</text>
        </svg>
        ${Array.from({ length: 20 }, () => '<div class="coin" style="position:absolute;width:32px;height:32px;border-radius:16px;transition:left 1s ease,top 1s ease"></div>').join('')}
        ${['bronze', 'silver', 'gold'].map((name, i) => `<div style="position:absolute;left:${[250, 500, 750][i] - 80}px;top:400px;width:160px;text-align:center;display:flex;flex-direction:column;gap:4px"><span class="muted" style="font-size:16px">${name}</span><span class="mono fw cnt" style="font-size:22px;font-weight:600"></span></div>`).join('')}
      </div>
      <div style="position:absolute;left:28px;top:24px;display:flex;flex-direction:column;gap:4px">
        <span class="fw hold" style="font-size:14px;font-weight:600"></span>
        <span class="mono fw sym" style="font-size:26px;font-weight:600"></span>
      </div>
      <div class="mono table" style="position:absolute;right:28px;top:24px;font-size:15px;display:flex;flex-direction:column;gap:4px;align-items:flex-end;opacity:0;transition:opacity .8s">
        <span style="font-family:var(--font-body);font-size:14px;font-weight:600">one night · P</span>
        <span>.6 .4 &nbsp;0</span><span>.2 .5 .3</span><span>&nbsp;0 .3 .7</span>
      </div>
    </div>`));
  const coins = qa('.coin'), cnt = qa('.cnt');
  const start = (i: number): Metal => (i < 10 ? 'B' : 'S');
  const end = (i: number): Metal => (i < 6 ? 'B' : i < 10 ? 'S' : i < 12 ? 'B' : i < 17 ? 'S' : 'G');
  const cx: Record<Metal, number> = { B: 250, S: 500, G: 750 };
  const draw = (night: boolean) => {
    const where = night ? end : start;
    const order: Record<Metal, number[]> = { B: [], S: [], G: [] };
    const ids = night ? [0, 1, 2, 3, 4, 5, 10, 11, 6, 7, 8, 9, 12, 13, 14, 15, 16, 17, 18, 19] : [...Array(20).keys()];
    ids.forEach(i => order[where(i)].push(i));
    (Object.keys(order) as Metal[]).forEach(m => order[m].forEach((i, j) => {
      Object.assign(coins[i].style, { left: `${cx[m] - 34 + (j % 2) * 36}px`, top: `${352 - Math.floor(j / 2) * 36}px`, background: COIN_BG[m], boxShadow: COIN_SH[m] });
    }));
    (['B', 'S', 'G'] as Metal[]).forEach((m, i) => { cnt[i].textContent = String(order[m].length); });
    q('.hold').textContent = night ? 'what you hold tomorrow' : 'what you hold today';
    q('.sym').textContent = night ? 'π₀P = (.4, .45, .15)' : 'π₀ = (½, ½, 0)';
    q('.table').style.opacity = night ? '1' : '0';
  };
  draw(false);
  const night = (ms: number) => ctx.after(ms, () => { draw(true); ctx.sound.tick(); });
  night(1800);
  ctx.centre({ label: '↺ Replay the night', onClick: () => { draw(false); night(1200); } });
};

// ---------- B3 · T02 · two brackets, one number ----------
export const B3: Screen = ctx => {
  const { q, qa } = mount(ctx.el, page('Each metal has a price. What are your coins worth tomorrow?', `
    <div class="raised card" style="padding:26px 30px;gap:18px">
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;height:260px">
        ${(['B', 'S', 'G'] as Metal[]).map((m, i) => `
          <div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:10px">
            <span class="tag"><span class="t tagv" style="height:38px;font-size:20px;padding:0 16px 0 14px"></span><span class="p" style="border-top-width:21px;border-bottom-width:21px;border-left-width:14px"></span></span>
            <div class="pile" style="display:flex;flex-wrap:wrap-reverse;justify-content:center;gap:4px;width:116px;min-height:30px" data-m="${m}"></div>
            <div class="muted" style="font-size:15px">${['bronze', 'silver', 'gold'][i]} · <span class="mono fw cnt" style="font-weight:600"></span></div>
          </div>`).join('')}
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;min-height:76px">
        <div class="mono lineF" style="display:none;justify-content:space-between;align-items:baseline"><span style="font-size:17px"><span class="fw" style="font-weight:600">(π₀P) f</span> &nbsp;8×1 + 9×3 + 3×10</span><span style="font-size:26px;font-weight:600">= 65</span></div>
        <div class="mono lineB" style="display:none;justify-content:space-between;align-items:baseline"><span style="font-size:17px"><span class="bw" style="font-weight:600">π₀ (P f)</span> &nbsp;10×1.8 + 10×4.7 + 0×7.9</span><span style="font-size:26px;font-weight:600">= 65</span></div>
        <div class="muted both" style="display:none;font-size:15px">Per coin, 65 ÷ 20 = 3.25 either way.</div>
      </div>
      <div style="display:flex;justify-content:center"><button class="btn-primary act"></button></div>
    </div>`));
  const today = [10, 10, 0];
  const tom = M.rowTimes(today, M.COIN_P);
  const Pf = M.matTimesCol(M.COIN_P, M.COIN_F);
  let st = 0;
  const fm = (x: number) => String(M.tidy(x, 2));
  const draw = () => {
    const counts = st === 1 ? tom : today, tags = st === 2 ? Pf : M.COIN_F;
    qa('.pile').forEach((el, i) => { const m = el.dataset.m as Metal; el.innerHTML = Array.from({ length: Math.round(counts[i]) }, () => coin(m, 26)).join(''); });
    qa('.cnt').forEach((el, i) => { el.textContent = fm(counts[i]); });
    qa('.tagv').forEach((el, i) => { el.textContent = fm(tags[i]); });
    q('.lineF').style.display = st >= 1 ? 'flex' : 'none';
    q('.lineB').style.display = st >= 2 ? 'flex' : 'none';
    q('.both').style.display = st >= 2 ? 'block' : 'none';
    const act = q<HTMLButtonElement>('.act');
    act.style.display = st < 2 ? '' : 'none';
    act.textContent = st === 0 ? 'Move the coins to tomorrow' : 'Now keep the coins, move the prices back';
    ctx.nextPrimary(st >= 2);
  };
  q('.act').addEventListener('click', () => { st++; ctx.sound.tick(); draw(); });
  draw();
};

// ---------- C1 · T03 · the farmer ----------
export const C1: Screen = ctx => {
  const caps = [
    'A farmer plants a seed.',
    'Seasons pass. It may grow small, medium or big.',
    'At harvest, the market pays for what it became.',
    'An appraiser, standing at harvest, works back and prices the seed: 4.7.',
    'Grow it forward or price it back: the farmer earns the same.',
  ];
  const T = 'style="stroke:var(--text)"';
  const plant = (y0: number, y1: number, w: number, leaves: string, fy: number, fr: number) =>
    `<g class="dim-able"><line x1="560" y1="${y0}" x2="560" y2="${y1}" style="stroke:var(--plant-stem)" stroke-width="${w}"/>${leaves}<circle cx="560" cy="${fy}" r="${fr}" style="fill:var(--fruit)"/></g>`;
  const leaf = (cx: number, cy: number, rx: number, ry: number) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" style="fill:var(--leaf)"/>`;
  const { q, qa } = mount(ctx.el, page('', `
    <div style="flex:1 1 auto;position:relative;background-color:var(--raised);background-image:radial-gradient(var(--hairline) 1px,transparent 1.2px);background-size:24px 24px;border-radius:6px;box-shadow:0 1px 0 var(--hairline);display:flex;flex-direction:column;align-items:center;padding:8px 0 14px;gap:6px">
      <svg viewBox="0 0 1152 540" style="width:1000px;height:469px" role="img" class="pic">
        <line x1="40" y1="430" x2="1112" y2="430" style="stroke:var(--soil)" stroke-width="4" stroke-linecap="round" class="dim-able"/>
        <g aria-hidden="true" class="dim-able">
          <circle cx="70" cy="318" r="16" style="fill:var(--skin);stroke:var(--text)" stroke-width="2"/>
          <path d="M40 310 h60 M52 310 q18 -26 36 0" style="fill:var(--straw-hat);stroke:var(--text)" stroke-width="2" stroke-linejoin="round"/>
          <path d="M70 334 v52 M70 386 l-14 42 M70 386 l14 42 M70 350 l-22 24 M70 350 l40 30" fill="none" ${T} stroke-width="3" stroke-linecap="round"/>
        </g>
        <g data-from="0"><ellipse cx="180" cy="420" rx="26" ry="16" style="fill:var(--forward)"/><path d="M170 414 q10 -8 20 0" fill="none" style="stroke:var(--forward-fill)" stroke-width="2"/></g>
        <g data-from="1">
          <path d="M215 405 C 320 300, 400 260, 470 250" fill="none" style="stroke:var(--secondary-text)" stroke-width="2.5" stroke-dasharray="7 7"/>
          <path d="M215 410 C 330 360, 400 350, 470 345" fill="none" style="stroke:var(--secondary-text)" stroke-width="2.5" stroke-dasharray="7 7"/>
          <path d="M215 418 C 330 410, 400 420, 470 420" fill="none" style="stroke:var(--secondary-text)" stroke-width="2.5" stroke-dasharray="7 7"/>
          ${plant(430, 384, 5, leaf(548, 396, 12, 6), 378, 9)}<text x="600" y="420" font-family="JetBrains Mono" font-size="18" style="fill:var(--secondary-text)">small · 0.2</text>
          ${plant(350, 290, 6, leaf(544, 315, 16, 7) + leaf(576, 305, 16, 7), 280, 14)}<text x="600" y="330" font-family="JetBrains Mono" font-size="18" style="fill:var(--secondary-text)">medium · 0.5</text>
          ${plant(262, 170, 7, leaf(540, 220, 20, 8) + leaf(580, 200, 20, 8), 155, 20)}<text x="600" y="235" font-family="JetBrains Mono" font-size="18" style="fill:var(--secondary-text)">big · 0.3</text>
        </g>
        <g data-from="2">
          <g style="fill:var(--backward-fill);stroke:var(--backward)" stroke-width="2.5"><path d="M820 365h70l14 16-14 16h-70z"/><path d="M820 268h70l14 16-14 16h-70z"/><path d="M820 140h70l14 16-14 16h-70z"/></g>
          <g font-family="JetBrains Mono" font-size="22" font-weight="600" style="fill:var(--text)"><text x="842" y="389">1</text><text x="842" y="292">3</text><text x="836" y="164">10</text></g>
          <path d="M720 381h86M720 284h86M720 156h86" style="stroke:var(--backward)" stroke-width="1.5" stroke-dasharray="3 5"/>
        </g>
        <g data-from="3">
          <path d="M800 470 C 600 520, 360 520, 210 462" fill="none" style="stroke:var(--backward)" stroke-width="3.5"/>
          <path d="M222 450 l-14 12 18 6" fill="none" style="stroke:var(--backward)" stroke-width="3.5" stroke-linejoin="round"/>
          <g style="fill:var(--backward-fill);stroke:var(--backward)" stroke-width="2.5"><path d="M130 316h70l14 16-14 16h-70z"/></g>
          <text x="144" y="340" font-family="JetBrains Mono" font-size="22" font-weight="600" style="fill:var(--text)">4.7</text>
          <line x1="172" y1="348" x2="180" y2="402" style="stroke:var(--backward)" stroke-width="1.5" stroke-dasharray="3 4"/>
          <g aria-hidden="true" class="dim-able">
            <circle cx="1060" cy="318" r="16" style="fill:var(--skin);stroke:var(--text)" stroke-width="2"/>
            <rect x="1046" y="276" width="28" height="26" style="fill:var(--text)"/><path d="M1038 302 h44" ${T} stroke-width="4"/>
            <rect x="1014" y="352" width="22" height="28" rx="2" style="fill:var(--card);stroke:var(--text)" stroke-width="2"/><path d="M1019 362h12M1019 369h12" style="stroke:var(--backward)" stroke-width="1.5"/>
            <path d="M1060 334 v52 M1060 386 l-14 42 M1060 386 l14 42 M1060 350 l-30 18 M1060 350 l18 26" fill="none" ${T} stroke-width="3" stroke-linecap="round"/>
          </g>
        </g>
        <g data-from="4" font-family="JetBrains Mono" font-weight="600">
          <text x="160" y="490" font-size="34" style="fill:var(--forward)">π₀</text>
          <text x="350" y="245" font-size="34" style="fill:var(--text)">P</text>
          <text x="930" y="292" font-size="34" style="fill:var(--backward)">f</text>
        </g>
      </svg>
      <div style="display:flex;align-items:center;gap:28px;width:960px">
        <button class="prev" aria-label="Previous page" style="width:44px;height:44px;border-radius:22px;border:none;background:transparent;color:var(--secondary-text);font-size:18px">←</button>
        <p class="serif cap" style="margin:0;flex:1 1 auto;text-align:center;font-size:28px;line-height:1.25"></p>
        <button class="turn btn-primary" aria-label="Turn the page" style="width:52px;height:52px;padding:0;justify-content:center;font-size:18px">→</button>
      </div>
    </div>`));
  let pg = 0;
  const draw = () => {
    q('.cap').textContent = caps[pg];
    q('.pic').setAttribute('aria-label', caps[pg]);
    qa('[data-from]').forEach(g => { g.style.transition = 'opacity 1s ease'; g.style.opacity = pg >= Number(g.dataset.from) ? '1' : '0'; });
    qa('.dim-able').forEach(g => g.classList.toggle('dimmed', pg >= 4));
    q('.prev').style.visibility = pg === 0 ? 'hidden' : 'visible';
    q('.turn').style.visibility = pg < 4 ? 'visible' : 'hidden';
    ctx.nextPrimary(pg === 4);
  };
  q('.prev').addEventListener('click', () => { pg = Math.max(0, pg - 1); draw(); });
  q('.turn').addEventListener('click', () => { pg = Math.min(4, pg + 1); draw(); });
  draw();
};

// ---------- D2 · T04 · the crowd of urns ----------
export const D2: Screen = ctx => {
  const { q } = mount(ctx.el, page('Back to the urn. Run a thousand of them at once, and watch the crowd.', `
    <div class="paper-area" style="padding:28px 40px 24px;display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;justify-content:space-between;align-items:baseline">
        <span class="fw" style="font-size:15px;font-weight:600">the crowd: a thousand urns, all started with every ball in B · <span class="mono">π₀Pⁿ</span></span>
        <span class="mono muted" style="font-size:15px">pick <span class="n">0</span></span>
      </div>
      <div class="cw">${crowdHTML(10, 330, 10)}</div>
      <div class="muted" style="font-size:14px">k = balls in urn A. From k, one pick lands on k − 1 or k + 1, never further.</div>
    </div>`));
  let n = 0;
  const draw = () => { setCrowd(q('.cw'), M.picks(10, n), { height: 330 }); q('.n').textContent = String(n); };
  draw();
  ctx.every(1100, () => { n = n >= 24 ? 0 : n + 1; if (n) ctx.sound.tick(); draw(); });
};

// ---------- D8 · T05 · odd and even (demoted to an aside) ----------
export const D8: Screen = ctx => {
  const { q } = mount(ctx.el, page('The crowd keeps jumping between these two. Why does it never settle?', `
    <div class="paper-area" style="padding:28px 40px;display:flex;gap:48px">
      <div style="flex:1 1 0;display:flex;flex-direction:column;gap:10px"><span class="mono fw" style="font-size:15px">after 7 picks · π₀P⁷</span><div class="c7">${crowdHTML(10, 220)}</div></div>
      <div style="flex:1 1 0;display:flex;flex-direction:column;gap:10px"><span class="mono fw" style="font-size:15px">after 8 picks · π₀P⁸</span><div class="c8">${crowdHTML(10, 220)}</div></div>
      <div class="answer ans" style="position:absolute;left:24px;right:24px;bottom:24px;display:none">
        <div class="kicker">Our answer · if you got the idea, you got it</div>
        <div class="main">Each pick moves k by exactly one. After an odd number of picks k is odd; after an even number, even. The crowd can never spread over both, so it never settles.</div>
        <div class="sub">The urn is fine. The clock is wrong: it ticks in whole picks.</div>
      </div>
    </div>`));
  const a = M.picks(10, 7), b = M.picks(10, 8), mx = Math.max(...a, ...b);
  setCrowd(q('.c7'), a, { height: 220, max: mx });
  setCrowd(q('.c8'), b, { height: 220, max: mx });
  let shown = false;
  const draw = () => {
    q('.ans').style.display = shown ? 'flex' : 'none';
    ctx.centre({ label: shown ? 'Hide our answer' : 'Show our answer', primary: !shown, onClick: () => { shown = !shown; draw(); } });
    ctx.nextPrimary(shown);
  };
  draw();
};

// ---------- E2 · T06 · a clock per ball, with sound ----------
export const E2: Screen = ctx => {
  const { q } = mount(ctx.el, page('Give every ball its own clock. Listen, then watch the crowd.', `
    <div class="raised card">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:52px">
        <span class="clock" style="font-family:var(--font-display);font-size:22px;font-weight:700"></span>
        <button class="btn-primary act">${PLAY_ICON}<span></span></button>
      </div>
      <div class="ticks" style="position:relative;height:36px;border-radius:8px;background:var(--raised);overflow:hidden" aria-label="Ticks so far"><div class="head" style="position:absolute;left:0;top:0;bottom:0;width:2px;background:var(--forward)"></div></div>
      <div class="cw">${crowdHTML(10, 220)}</div>
      <div style="display:flex;flex-direction:column;gap:6px">
        <div class="muted" style="display:flex;justify-content:space-between;font-size:14px"><span>urns with an odd number of picks so far</span><span class="mono odd">0%</span></div>
        <div style="height:14px;border-radius:7px;background:var(--sunken);overflow:hidden"><div class="oddbar" style="height:14px;width:0;background:var(--text);transition:width .2s"></div></div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:baseline;min-height:24px">
        <span class="mono fw sym fade hide" style="font-size:16px">N clocks of rate 1 = one clock of rate N &nbsp;→&nbsp; Q = N(P − I)</span>
        <span class="mono muted" style="font-size:14px">t = <span class="t">0.00</span> · <span class="nt">0</span> ticks</span>
      </div>
    </div>`));
  const N = 10, T = 2, SEC = 4, eq = M.binomHalf(N);
  let phase = 0, running = false, rain = false, t = 0, fired = 0, times: number[] = [];
  const ticks = q('.ticks');
  const draw = () => {
    q('.clock').textContent = rain ? 'Rain: every ball on its own clock' : 'Metronome: one pick per beat';
    const act = q('.act');
    act.style.display = !running && phase < 2 ? '' : 'none';
    act.querySelector('span')!.textContent = phase === 0 ? 'Play the metronome' : 'Now let it rain';
    const p = rain ? M.binom(N, 1 - M.qStay(t)) : M.picks(N, fired);
    const restDone = rain && phase >= 2;
    setCrowd(q('.cw'), p, { height: 220, max: Math.max(...p, ...eq), outline: eq, outlineOn: restDone });
    const odd = rain ? (1 - Math.exp(-2 * N * t)) / 2 : fired % 2;
    q('.odd').textContent = `${Math.round(odd * 100)}%`;
    q('.oddbar').style.width = `${Math.round(odd * 100)}%`;
    q('.sym').classList.toggle('hide', !restDone);
    q('.head').style.left = `${(t / T) * 100}%`;
    q('.t').textContent = t.toFixed(2);
    q('.nt').textContent = String(fired);
    ctx.nextPrimary(phase >= 2);
  };
  const run = () => {
    rain = phase === 1;
    times = [];
    if (rain) { let x = 0; for (;;) { x += -Math.log(1 - Math.random()) / N; if (x > T) break; times.push(x); } }
    else for (let k = 1; k <= N * T; k++) times.push(k / N);
    ticks.querySelectorAll('.mk').forEach(m => m.remove());
    t = 0; fired = 0; running = true;
    const t0 = performance.now();
    ctx.frame(now => {
      t = Math.min(T, (now - t0) / 1000 / SEC);
      while (fired < times.length && times[fired] <= t) {
        rain ? ctx.sound.rain() : ctx.sound.metronome();
        const m = document.createElement('div');
        m.className = 'mk';
        m.style.cssText = `position:absolute;left:${(times[fired] / T) * 100}%;top:7px;width:2px;height:22px;background:var(--text)`;
        ticks.append(m);
        fired++;
      }
      if (t >= T) { running = false; phase++; }
      draw();
      return running;
    });
  };
  q('.act').addEventListener('click', run);
  draw();
};

// ---------- E14 · T07 · the walls go quiet ----------
export const E14: Screen = ctx => {
  const N = 10;
  const { q, qa } = mount(ctx.el, page('Watch the flow across each wall.', `
    <div class="paper-area" style="padding:26px 40px 22px;display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;justify-content:space-between;align-items:baseline">
        <span class="fw" style="font-size:15px;font-weight:600">the crowd, flowing across each wall between k and k + 1</span>
        <span class="mono muted" style="font-size:15px">t = <span class="t">0.00</span></span>
      </div>
      <div style="position:relative;height:40px">${Array.from({ length: N }, (_, k) => `<div class="wall mono fw" style="position:absolute;left:${((k + 1) / (N + 1)) * 100}%;top:4px;transform:translateX(-50%);line-height:1;transition:font-size .4s,opacity .4s"></div>`).join('')}</div>
      <div class="cw">${crowdHTML(N, 280)}</div>
      <div style="display:flex;justify-content:space-between;align-items:baseline;min-height:26px">
        <span class="mono muted end fade hide" style="font-size:16px">every wall: πₖ (N − k) = πₖ₊₁ (k + 1) &nbsp;→&nbsp; πₖ₊₁ / πₖ = (N − k)/(k + 1)</span>
        <span class="mono fw end fade hide" style="font-size:16px;transition-delay:.6s">πₖ = C(N, k) / 2ᴺ</span>
      </div>
    </div>`));
  let t = 0;
  const draw = () => {
    const tt = Math.min(t, 3), p = M.binom(N, 1 - M.qStay(tt));
    setCrowd(q('.cw'), p, { height: 280 });
    M.wallFlux(p).forEach((j, k) => {
      const a = Math.min(1, Math.abs(j) / 2), w = qa('.wall')[k];
      w.textContent = j >= 0 ? '→' : '←';
      w.style.fontSize = `${Math.round(12 + 26 * a)}px`;
      w.style.opacity = String(a < 0.02 ? 0 : 0.35 + 0.65 * a);
    });
    q('.t').textContent = tt.toFixed(2);
    qa('.end').forEach(e => e.classList.toggle('hide', tt < 2.4));
  };
  draw();
  ctx.every(120, () => { t = t >= 3.4 ? 0 : Math.round((t + 0.05) * 100) / 100; draw(); });
};

// ---------- F1 · T08 · more balls ----------
export const F1: Screen = ctx => {
  const { q } = mount(ctx.el, page('Same urn, more balls.', `
    <div class="raised card" style="gap:14px">
      <div style="display:flex;align-items:center;justify-content:space-between;min-height:52px">
        <span class="mono" style="font-size:22px;font-weight:600">N = <span class="N"></span></span>
        <button class="btn-primary act"></button>
      </div>
      <svg viewBox="0 0 800 280" style="width:100%;height:280px" role="img" aria-label="The crowd at rest for the chosen number of balls">
        <line x1="0" y1="270" x2="800" y2="270" style="stroke:var(--secondary-text)" stroke-width="1.5"/>
        <path class="crowdpath" style="fill:var(--forward)" opacity="0.9"/>
      </svg>
      <div class="mono muted" style="display:flex;justify-content:space-between;font-size:13px"><span>k = 0</span><span>N/2</span><span>k = N</span></div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">
        <div style="background:var(--raised);border-radius:12px;padding:12px 16px;display:flex;justify-content:space-between;align-items:baseline"><span class="muted" style="font-size:14px">one step · 1/N of the width</span><span class="mono step" style="font-size:20px;font-weight:600"></span></div>
        <div style="background:var(--raised);border-radius:12px;padding:12px 16px;display:flex;justify-content:space-between;align-items:baseline"><span class="muted" style="font-size:14px">crowd's width · √N/N of the width</span><span class="mono spread" style="font-size:20px;font-weight:600"></span></div>
      </div>
    </div>`));
  const Ns = [10, 50, 100, 400];
  let i = 0;
  const pct = (x: number) => (x * 100 < 1 ? (x * 100).toFixed(2) : (x * 100).toFixed(1)) + '%';
  const draw = () => {
    const N = Ns[i], p = M.binomHalf(N), mx = Math.max(...p), w = 800 / (N + 1), gap = N <= 20 ? w * 0.18 : 0;
    let d = '';
    p.forEach((x, k) => { const h = (260 * x) / mx; if (h < 0.3) return; d += `M${(k * w + gap / 2).toFixed(2)} 270h${(w - gap).toFixed(2)}v${(-h).toFixed(2)}h${(-(w - gap)).toFixed(2)}z`; });
    q('.crowdpath').setAttribute('d', d);
    q('.N').textContent = String(N);
    q('.step').textContent = pct(1 / N);
    q('.spread').textContent = pct(Math.sqrt(N) / N);
    const act = q('.act');
    act.style.display = i < 3 ? '' : 'none';
    act.textContent = `Add balls: N = ${Ns[i + 1] ?? ''}`;
    ctx.nextPrimary(i >= 3);
  };
  q('.act').addEventListener('click', () => { i++; ctx.sound.tick(); draw(); });
  draw();
};

// ---------- G5 · T09 · the zoom, and both brackets ----------
export const G5: Screen = ctx => {
  const { q } = mount(ctx.el, page('Zoom until the pull and the jiggle are the same size.', `
    <div class="raised card" style="padding:20px 28px;gap:10px">
      <div style="display:flex;align-items:center;justify-content:space-between;min-height:52px">
        <span class="mono" style="font-size:18px">x = (k − N/2) / s, &nbsp;N = 400, &nbsp;s = <span class="s" style="font-weight:600">?</span></span>
        <button class="btn-primary act"></button>
      </div>
      <svg viewBox="0 0 800 200" style="width:100%;height:200px" role="img" aria-label="The crowd in x against a smooth curve">
        <line x1="0" y1="190" x2="800" y2="190" style="stroke:var(--secondary-text)" stroke-width="1.5"/>
        <polyline class="g" fill="none" style="stroke:var(--secondary-text)" stroke-width="2" stroke-dasharray="6 5"/>
        <polyline class="c" fill="none" style="stroke:var(--forward)" stroke-width="3" stroke-linejoin="round"/>
      </svg>
      <div style="display:grid;grid-template-columns:170px minmax(0,1fr) 110px;gap:8px 14px;align-items:center;font-size:14px">
        <span class="muted">pull · drift μ = −2x</span><div style="height:12px;border-radius:6px;background:var(--sunken)"><div style="height:12px;border-radius:6px;width:50%;background:var(--text)"></div></div><span class="mono">2 at x = 1</span>
        <span class="muted">jiggle · σ² = N / s²</span><div style="height:12px;border-radius:6px;background:var(--sunken)"><div class="jw" style="height:12px;border-radius:6px;width:0;background:var(--forward);transition:width .8s"></div></div><span class="mono sig"></span>
      </div>
      <div class="fit" style="display:none;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">
        <div class="box-fw" style="padding:10px 14px;display:flex;flex-direction:column;gap:4px"><span class="fw" style="font-size:13px;font-weight:600">(π₀P) f · the crowd, forward · Fokker–Planck</span><span class="mono" style="font-size:17px">∂ₜρ = ∂ₓ(2xρ) + ½∂ₓ²ρ</span></div>
        <div class="box-bw" style="padding:10px 14px;display:flex;flex-direction:column;gap:4px"><span class="bw" style="font-size:13px;font-weight:600">π₀ (P f) · the prices, backward · Kolmogorov</span><span class="mono" style="font-size:17px">∂ₜu = −2x ∂ₓu + ½∂ₓ²u</span></div>
      </div>
    </div>`));
  const N = 400, lg = M.logFactorials(N);
  const X = (x: number) => ((x + 2) / 4) * 800, Y = (d: number) => 190 - (Math.min(d, 1.05) / 1.05) * 180;
  const g: string[] = [];
  for (let i = 0; i <= 80; i++) { const x = -2 + i * 0.05; g.push(`${X(x).toFixed(1)},${Y(Math.sqrt(2 / Math.PI) * Math.exp(-2 * x * x)).toFixed(1)}`); }
  q('.g').setAttribute('points', g.join(' '));
  let st = 0;
  const draw = () => {
    const mode = [null, '1', 'N', 'r'][st];
    const s = mode === '1' ? 1 : mode === 'N' ? N : Math.sqrt(N);
    const pts: string[] = [];
    if (mode) for (let k = 0; k <= N; k++) {
      const x = (k - N / 2) / s;
      if (x < -2.02 || x > 2.02) continue;
      pts.push(`${X(x).toFixed(1)},${Y(Math.exp(lg[N] - lg[k] - lg[N - k] - N * Math.log(2)) * s).toFixed(1)}`);
    }
    q('.c').setAttribute('points', pts.join(' '));
    q('.s').textContent = mode ? ({ '1': '1', N: 'N', r: '√N' } as Record<string, string>)[mode] : '?';
    const sig = mode ? N / (s * s) : null;
    q('.sig').textContent = sig === null ? '' : sig >= 1 ? String(sig) : sig.toPrecision(2);
    q('.jw').style.width = `${sig === null ? 0 : Math.max(2, Math.min(100, 50 + 16 * Math.log10(sig))).toFixed(1)}%`;
    q('.fit').style.display = mode === 'r' ? 'grid' : 'none';
    const act = q('.act');
    act.style.display = st < 3 ? '' : 'none';
    act.textContent = ['Zoom: s = 1', 'Zoom: s = N', 'Zoom: s = √N'][st] ?? '';
    ctx.nextPrimary(st >= 3);
  };
  q('.act').addEventListener('click', () => { st++; draw(); });
  draw();
};
