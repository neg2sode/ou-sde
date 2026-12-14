// The shell: paper, content, ink, and the bracket bar and footer around them.
import { createBoard, type Board } from '../../vendor/ink-board/ink-board.js';
import { ANCHORS, FLAT, indexOf, type Side } from './walkmap';
import { SCREENS, placeholder } from './screens';
import type { Ctx, CentreAction } from './screen';
import * as sound from './sound';

const W = 1280, H = 800, BAR = 64, FOOT = 92;
const POS_KEY = 'walk-pos';
const SEEN_KEY = 'walk-seen';

/** iPad and other touch-first devices: the Pencil writes, fingers operate, no pen button. */
const touchFirst = matchMedia('(any-pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const PEN_SVG = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16l1-4 8-8 3 3-8 8-4 1z" fill="none" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const muteSvg = (m: boolean) => `<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8h3l4-3v10l-4-3H3z" fill="none" stroke-width="1.6" stroke-linejoin="round"/>${m
  ? '<path d="M13 8l4 4M17 8l-4 4" fill="none" stroke-width="1.6" stroke-linecap="round"/>'
  : '<path d="M13 7c1.5 1.6 1.5 4.4 0 6M15.5 5c2.8 2.8 2.8 7.2 0 10" fill="none" stroke-width="1.6" stroke-linecap="round"/>'}</svg>`;

function bracketParts(side: Side): [string, string, number][] {
  const F = 'var(--forward)', B = 'var(--backward)', G = 'var(--secondary-text)', K = 'var(--text)', L = 'var(--hairline)';
  switch (side) {
    case 'F': return [['(', G, 400], ['π₀', F, 700], ['P', K, 600], [')', G, 400], ['f', G, 400]];
    case 'B': return [['π₀', G, 400], ['(', G, 400], ['P', K, 600], ['f', B, 700], [')', G, 400]];
    case 'P': return [['π₀', G, 400], ['P', K, 700], ['f', G, 400]];
    case 'none': return [['π₀', L, 400], ['P', L, 400], ['f', L, 400]];
    default: return [['π₀', F, 700], ['P', K, 600], ['f', B, 700]];
  }
}

export function startShell(root: HTMLElement): void {
  root.innerHTML = `
    <div class="viewport">
      <div class="stage">
        <div class="bar">
          <button class="bracket" aria-expanded="false" aria-label="The bracket: tap to explain"></button>
          <div class="bar-where"></div>
          <nav class="progress" aria-label="Progress"></nav>
          <span class="progress-label"></span>
          <div class="bar-tools">
            <span class="sound-note" hidden>This walk has sound.</span>
            ${touchFirst ? '' : `<button class="round pen" aria-label="Write on the page (P)" aria-pressed="false">${PEN_SVG}</button>`}
            <button class="round mute"></button>
          </div>
          <div class="panel" hidden></div>
        </div>
        <div class="content-host"></div>
        <div class="footer">
          <div><button class="btn-back">← Back</button></div>
          <div class="mid"></div>
          <div class="end"><button class="btn-next">Next →</button></div>
        </div>
      </div>
    </div>
    <div class="ink-layer${touchFirst ? ' on' : ''}"></div>`;

  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector(sel) as T;
  const stage = $('.stage'), host = $('.content-host'), ink = $('.ink-layer');
  const bracket = $('.bracket'), panel = $('.panel'), where = $('.bar-where');
  const progress = $('.progress'), progressLabel = $('.progress-label');
  const note = $('.sound-note'), pen = root.querySelector<HTMLButtonElement>('.pen'), mute = $('.mute');
  const back = $<HTMLButtonElement>('.btn-back'), next = $<HTMLButtonElement>('.btn-next'), mid = $('.mid');

  // ---------- scale the 1280 × 800 frame to the window ----------
  let scale = 1;
  function fit() {
    const vw = window.innerWidth, vh = window.innerHeight;
    scale = Math.min(vw / W, vh / H);
    const left = (vw - W * scale) / 2, top = (vh - H * scale) / 2;
    stage.style.transform = `translate(${left}px, ${top}px) scale(${scale})`;
    Object.assign(ink.style, {
      left: `${left}px`, top: `${top + BAR * scale}px`,
      width: `${W * scale}px`, height: `${(H - BAR - FOOT) * scale}px`,
    });
    queueHoles();
  }
  window.addEventListener('resize', fit);

  // ---------- sound ----------
  const unlock = () => sound.unlock();
  window.addEventListener('pointerdown', unlock, { capture: true });
  window.addEventListener('keydown', unlock, { capture: true });
  function renderMute(m: boolean) {
    mute.innerHTML = muteSvg(m);
    mute.setAttribute('aria-pressed', String(m));
    mute.setAttribute('aria-label', m ? 'Sound is off. Turn it on' : 'Sound is on. Mute it');
  }
  renderMute(sound.isMuted());
  sound.onMute(renderMute);
  mute.addEventListener('click', () => sound.setMuted(!sound.isMuted()));

  // ---------- pen (Mac): the trackpad writes until toggled off ----------
  let penOn = false;
  function setPen(on: boolean) {
    if (touchFirst) return;
    penOn = on;
    ink.classList.toggle('on', on);
    pen?.setAttribute('aria-pressed', String(on));
  }
  pen?.addEventListener('click', () => setPen(!penOn));

  // ---------- the bracket panel ----------
  let panelOpen = false;
  function setPanel(open: boolean) {
    panelOpen = open;
    panel.hidden = !open;
    bracket.setAttribute('aria-expanded', String(open));
    queueHoles();
  }
  bracket.addEventListener('click', () => setPanel(!panelOpen));
  host.addEventListener('pointerdown', () => panelOpen && setPanel(false));

  // ---------- ink: one board per sub-screen, cut around raised things ----------
  let board: Board | null = null;
  function openBoard(id: string) {
    const old = board;
    board = null;
    if (old) void old.destroy();
    ink.replaceChildren();
    try {
      board = createBoard(ink, { id: `walk-${id}`, toolbar: false, input: 'auto', transparent: true, fixed: true, label: 'Ink on this page' });
    } catch (e) {
      console.warn('ink board unavailable', e);
    }
  }

  let holesQueued = false;
  function queueHoles() {
    if (holesQueued) return;
    holesQueued = true;
    requestAnimationFrame(() => { holesQueued = false; cutHoles(); });
  }
  function cutHoles() {
    const r = ink.getBoundingClientRect();
    if (!r.width) return;
    const SEL = '.raised, button, [data-control]';
    const els = [
      ...host.querySelectorAll<HTMLElement>(SEL),
      ...(panelOpen ? [panel] : []),
    ];
    // Cut only the outermost ones: with the even-odd rule a hole inside a hole is filled again.
    let d = `M0 0H${r.width}V${r.height}H0Z`;
    for (const el of els) {
      if (el.closest('.no-hole') || el.parentElement?.closest(SEL)) continue;
      const b = el.getBoundingClientRect();
      if (!b.width || !b.height) continue;
      const x0 = Math.max(0, b.left - r.left - 4), y0 = Math.max(0, b.top - r.top - 4);
      const x1 = Math.min(r.width, b.right - r.left + 4), y1 = Math.min(r.height, b.bottom - r.top + 4);
      if (x1 <= x0 || y1 <= y0) continue;
      d += `M${x0.toFixed(1)} ${y0.toFixed(1)}H${x1.toFixed(1)}V${y1.toFixed(1)}H${x0.toFixed(1)}Z`;
    }
    ink.style.clipPath = `path(evenodd, "${d}")`;
  }
  new MutationObserver(queueHoles).observe(host, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden'] });

  // ---------- progress ----------
  function renderProgress(i: number) {
    const f = FLAT[i];
    progress.innerHTML = ANCHORS.map((a, ai) => {
      if (ai !== f.ai) {
        return `<button class="anchor${ai < f.ai ? ' done' : ''}" data-anchor="${ai}" aria-label="Jump to ${a.name}"><i></i></button>`;
      }
      const segs = a.subs.map((_, si) => `<i class="${si < f.si ? 'done' : si === f.si ? 'now' : ''}"></i>`).join('');
      return `<button class="anchor" data-anchor="${ai}" aria-label="${a.name}, ${f.si + 1} of ${a.subs.length}" aria-current="step"><span class="segs">${segs}</span></button>`;
    }).join('');
    progressLabel.textContent = `${f.si + 1} of ${f.anchor.subs.length}`;
    progress.setAttribute('aria-label', `${f.anchor.name} · ${f.si + 1} of ${f.anchor.subs.length}`);
  }
  progress.addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-anchor]');
    if (!b) return;
    const ai = Number(b.dataset.anchor);
    if (ai === FLAT[current].ai) return;
    go(indexOf(ANCHORS[ai].subs[0].id));
  });

  // ---------- bar per screen ----------
  function renderBar(i: number) {
    const f = FLAT[i], side = f.sub.side ?? 'both';
    bracket.innerHTML = bracketParts(side).map(([t, c, w]) => `<span style="color:${c};font-weight:${w}">${t}</span>`).join('')
      + '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="var(--secondary-text)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const known = side !== 'none';
    panel.innerHTML = `
      <div class="big">𝔼[f(Xₜ)] = <span style="color:var(--panel-forward)">π₀</span> P(t) <span style="color:var(--panel-backward)">f</span></div>
      <div class="intro">${known
        ? 'A start, an evolution, a price. Every expected value is these three, multiplied, and the brackets can go either way.'
        : 'A start, an evolution, a price. Every expected value is these three, multiplied. You will meet each of them in a moment.'}</div>
      ${known ? `
      <div class="row"><b style="color:var(--panel-forward)">(π₀P) f</b><span>Push what you hold forward, then price it. Fokker–Planck.</span></div>
      <div class="row"><b style="color:var(--panel-backward)">π₀ (P f)</b><span>Pull the prices back, then count. Backward Kolmogorov.</span></div>` : ''}`;
    where.textContent = f.anchor.where;
    note.hidden = i !== 0;
    renderProgress(i);
  }

  // ---------- footer ----------
  function setNextPrimary(on: boolean) { next.classList.toggle('primary', on); }
  function setCentre(a: CentreAction | null) {
    mid.replaceChildren();
    if (!a) return;
    const b = document.createElement('button');
    b.className = a.primary ? 'btn-primary' : 'btn-quiet';
    b.textContent = a.label;
    b.addEventListener('click', a.onClick);
    mid.append(b);
  }
  back.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));

  // ---------- keys ----------
  window.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target as HTMLElement;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
    else if (e.key === 'p' || e.key === 'P') setPen(!penOn);
    else if (e.key === 'Escape' && panelOpen) setPanel(false);
  });

  // ---------- navigation ----------
  let current = -1;
  let cleanups: (() => void)[] = [];

  function leave() {
    cleanups.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
    cleanups = [];
  }

  function go(i: number) {
    if (i < 0 || i >= FLAT.length || i === current) return;
    leave();
    current = i;
    const f = FLAT[i];
    try {
      localStorage.setItem(POS_KEY, f.sub.id);
      const seen = new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]'));
      seen.add(f.sub.id);
      localStorage.setItem(SEEN_KEY, JSON.stringify([...seen]));
    } catch { /* private mode: progress lives for this visit only */ }

    setPanel(false);
    renderBar(i);
    setCentre(null);
    setNextPrimary(true);
    back.hidden = i === 0;
    next.textContent = i === FLAT.length - 1 ? 'The end' : 'Next →';

    const el = document.createElement('div');
    el.className = 'content';
    host.replaceChildren(el);

    let alive = true;
    cleanups.push(() => { alive = false; });
    const ctx: Ctx = {
      el, sub: f.sub, reduced, sound,
      nextPrimary: setNextPrimary,
      centre: a => { if (alive) setCentre(a); },
      after: (ms, fn) => { const t = setTimeout(() => alive && fn(), ms); cleanups.push(() => clearTimeout(t)); },
      every: (ms, fn) => { const t = setInterval(() => alive && fn(), ms); cleanups.push(() => clearInterval(t)); },
      frame: fn => {
        let id = 0;
        const loop = (now: number) => { if (!alive) return; if (fn(now) === false) return; id = requestAnimationFrame(loop); };
        id = requestAnimationFrame(loop);
        cleanups.push(() => cancelAnimationFrame(id));
      },
      onLeave: fn => cleanups.push(fn),
      holes: queueHoles,
    };
    (SCREENS[f.sub.id] ?? placeholder)(ctx);
    openBoard(f.sub.id);
    queueHoles();
    // Animated content moves; keep the cut-outs honest for the first seconds.
    let n = 0;
    const settle = setInterval(() => { queueHoles(); if (++n > 12) clearInterval(settle); }, 250);
    cleanups.push(() => clearInterval(settle));
  }

  fit();
  let start = 0;
  try {
    const url = new URLSearchParams(location.search).get('at');
    const saved = url || localStorage.getItem(POS_KEY);
    if (saved && indexOf(saved) >= 0) start = indexOf(saved);
  } catch { /* ignore */ }
  go(start);
}
