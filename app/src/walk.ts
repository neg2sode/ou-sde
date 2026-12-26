// The frame: progress, sound, a whiteboard, Back / Next, tap anywhere.
import { createBoard, type Board } from '../vendor/ink-board/ink-board.js';
import { loadBoard } from '../vendor/ink-board/store.js';
import { shelfFor, keepsAt, markAt, MARKS } from './shelf';
import * as sound from './sound';
import { CHAPTER_SCREENS } from './screens';
import { chapter } from './chapters';
import { fontsReady } from './fonts';

export interface Btn { label: string; onClick: () => void; primary?: boolean }
export interface RCtx {
  el: HTMLElement;
  nextPrimary(on: boolean): void;
  /** A quiet action in the middle of the footer; returns its button so a screen can relabel it. */
  centre(a: Btn | null): HTMLButtonElement | null;
  /** Make the whole screen tappable (also Space). The hint shows in the footer until the first tap. */
  tap(fn: (() => void) | null, hint?: string): void;
  /** Taps wait for at least this long, so quick tapping cannot run ahead of the text and the motion. */
  hold(ms: number): void;
  after(ms: number, fn: () => void): void;
  wait(ms: number): Promise<void>;
  frame(fn: (now: number) => boolean | void): void;
  onLeave(fn: () => void): void;
  alive(): boolean;
  sound: typeof sound;
  reduced: boolean;
}
export type RScreen = { title: string; run: (ctx: RCtx) => void };

const W = 1280, H = 800;
// Which chapter this page is (app/<n>/index.html sets data-chapter), and its screens.
const CH = Number.isFinite(parseInt(document.body.dataset.chapter ?? '', 10)) ? parseInt(document.body.dataset.chapter!, 10) : 1;
const SCREENS = CHAPTER_SCREENS[CH] ?? CHAPTER_SCREENS[1];
const NEXT_CH = chapter(CH + 1);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
// The round buttons' ring is a vector circle, not a CSS border: at the frame's fractional scale a border is
// forced onto whole pixels, and its top and bottom come out stepped.
const RING = '<svg class="ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="21.25"/></svg>';
const PEN_SVG = RING + '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16l1-4 8-8 3 3-8 8-4 1z" fill="none" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const muteSvg = (m: boolean) => `${RING}<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8h3l4-3v10l-4-3H3z" fill="none" stroke-width="1.6" stroke-linejoin="round"/>${m
  ? '<path d="M13 8l4 4M17 8l-4 4" fill="none" stroke-width="1.6" stroke-linecap="round"/>'
  : '<path d="M13 7c1.5 1.6 1.5 4.4 0 6M15.5 5c2.8 2.8 2.8 7.2 0 10" fill="none" stroke-width="1.6" stroke-linecap="round"/>'}</svg>`;

const app = document.getElementById('app')!;
app.innerHTML = `
  <div class="viewport r-viewport">
    <div class="stage r-stage-frame">
      <div class="bar">
        <div class="bar-where" style="text-align:left"></div>
        <nav class="progress r-dots" aria-label="Progress"></nav>
        <div class="bar-tools">
          <span class="sound-note">This walk has sound.</span>
          <button class="round pen" aria-label="Whiteboard and kept formulae (P)" aria-pressed="false">${PEN_SVG}</button>
          <button class="round mute"></button>
        </div>
      </div>
      <div class="content-host"></div>
      <div class="footer">
        <div><button class="btn-back">← Back</button></div>
        <div class="mid"></div>
        <div class="end"><button class="btn-next">Next →</button></div>
      </div>
    </div>
  </div>
  <aside class="wb" aria-label="Whiteboard" aria-hidden="true">
    <div class="wb-head">
      <span class="label">Whiteboard</span>
      <span class="small muted wb-where"></span>
      <button class="round wb-close" aria-label="Close the whiteboard (P)">${RING}<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke-width="1.8" stroke-linecap="round"/></svg></button>
    </div>
    <div class="wb-body">
      <div class="shelf" aria-label="Kept formulae"><div class="shelf-head label">Formulae</div><div class="shelf-list"></div></div>
      <div class="wb-board"></div>
      <div class="keep-big" hidden></div>
    </div>
  </aside>`;

const $ = <T extends HTMLElement = HTMLElement>(s: string) => app.querySelector(s) as T;
const viewport = $('.viewport'), stage = $('.stage'), host = $('.content-host'), dots = $('.r-dots'), mid = $('.mid'), mute = $('.mute');
const back = $<HTMLButtonElement>('.btn-back'), next = $<HTMLButtonElement>('.btn-next');
const pen = $('.pen'), wb = $('.wb'), wbBoard = $('.wb-board'), wbWhere = $('.wb-where');
const shelfList = $('.shelf-list'), keepBig = $('.keep-big');

// Scale the 1280 × 800 frame with CSS zoom rather than a transform: the page is laid out
// at the real size, so text stays crisp and there are no seams from a scaled layer.
function fit() {
  stage.style.setProperty('zoom', String(Math.min(innerWidth / W, innerHeight / H)));
}
addEventListener('resize', fit);
fit();

// ---------- sound ----------
addEventListener('pointerdown', () => sound.unlock(), { capture: true });
addEventListener('keydown', () => sound.unlock(), { capture: true });
function renderMute(m: boolean) {
  mute.innerHTML = muteSvg(m);
  mute.setAttribute('aria-pressed', String(m));
  mute.setAttribute('aria-label', m ? 'Sound is off. Turn it on' : 'Sound is on. Mute it');
}
renderMute(sound.isMuted());
sound.onMute(renderMute);
mute.addEventListener('click', () => sound.setMuted(!sound.isMuted()));

// ---------- the whiteboard: its own paper beside the presentation, one per chapter ----------
// The reader scrolls it; workings from one screen are still there on the next.
const BOARD = `ch${CH}`;
let board: Board | null = null, wbOpen = false;
async function closeBoard() {
  const b = board;
  board = null;
  if (b) { await b.flush().catch(() => {}); await b.destroy(); }
}
async function openBoard() {
  if (board) return;
  wbBoard.replaceChildren();
  wbWhere.textContent = chapter(CH)?.title ?? '';
  try {
    board = createBoard(wbBoard, { id: BOARD, toolbar: true, input: 'auto', label: `Whiteboard for chapter ${CH}` });
    void mergeScreenBoards(board);
  } catch (e) { console.warn('whiteboard unavailable', e); }
}

// Boards used to be one per screen (ch1-s0, ch1-s1, …). Copy that ink, once, into the
// chapter's board, stacked in screen order. The old boards stay saved, untouched.
async function mergeScreenBoards(b: Board) {
  const flag = `${BOARD}-merged`;
  try { if (localStorage.getItem(flag)) return; } catch { return; }
  await b.ready;
  const strokes: { id: string; t: number; c: string; w: number; p: number[] }[] = [];
  let y0 = 0, t = 0;
  for (let i = 0; i < SCREENS.length; i++) {
    const old = (await loadBoard(`ch${CH}-s${i}`)).strokes.sort((a: { t: number }, c: { t: number }) => a.t - c.t);
    if (!old.length) continue;
    let maxY = 0;
    for (const s of old) {
      const p = s.p.slice();
      for (let j = 1; j < p.length; j += 3) { maxY = Math.max(maxY, p[j]); p[j] = Math.round((p[j] + y0) * 100) / 100; }
      strokes.push({ id: s.id, t: ++t, c: s.c.toLowerCase(), w: s.w, p });
    }
    y0 += maxY + 120;
  }
  try {
    if (strokes.length) await b.importJSON({ format: 'ink-board', v: 1, board: { id: BOARD, clock: t }, strokes, gone: [] });
    localStorage.setItem(flag, '1');
  } catch (e) { console.warn('could not copy the old screen boards', e); }
}

// ---------- the shelf: kept formulae, beside the board, opened by the same button ----------
// No badge or count on the button (too distracting): a kept formula is marked by its highlight on
// the screen and one pulse of the button. Formulae kept since the shelf was last open show as new.
const UNSEEN = 'shelf-unseen';
let unseen: string[] = [];
try { unseen = JSON.parse(localStorage.getItem(UNSEEN) ?? '[]'); } catch { /* private mode */ }
const saveUnseen = () => { try { localStorage.setItem(UNSEEN, JSON.stringify(unseen)); } catch { /* private mode */ } };
function renderShelf(fresh: string[] = []) {
  const items = shelfFor(CH, done);
  let lastCh = 0;
  shelfList.innerHTML = items.length ? items.map(k => {
    const head = k.ch !== lastCh && (items[0].ch !== CH) ? `<div class="shelf-ch small muted">Chapter ${k.ch}</div>` : '';
    lastCh = k.ch;
    return `${head}<button class="keep${fresh.includes(k.id) ? ' fresh' : ''}" data-id="${k.id}"><span class="eq">${k.eq}</span><span class="small muted">${k.means}</span></button>`;
  }).join('') : '<p class="small muted shelf-empty">The formulae you will need again collect here as you go.</p>';
}
shelfList.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('.keep');
  const k = b && shelfFor(CH, done).find(x => x.id === b.dataset.id);
  if (!k) return;
  const title = CHAPTER_SCREENS[k.ch]?.[k.screen - 1]?.title ?? '';
  keepBig.innerHTML = `<div class="defn">
    <div class="eq big">${k.eq}</div><div>${k.means}</div><div class="more">${k.more}</div>
    <button class="btn-next keep-go" data-ch="${k.ch}" data-screen="${k.screen}">See it on “${title}” →</button></div>`;
  keepBig.hidden = false;
});
keepBig.addEventListener('click', e => {
  const go_ = (e.target as HTMLElement).closest<HTMLElement>('.keep-go');
  keepBig.hidden = true;
  if (!go_) return;
  const ch = Number(go_.dataset.ch), screen = Number(go_.dataset.screen);
  setWhiteboard(false);
  if (ch === CH) go(screen - 1); else location.href = `../${ch}/#${screen}`;
});

// A kept formula stays highlighted on its screen. Cards can appear late (or be swapped in),
// so watch the screen and mark any card whose formula is on the shelf.
function markKept(el: HTMLElement) {
  const kept = new Set(MARKS.filter(m => m.ch === CH && done.has(m.screen - 1)).map(m => m.id));
  const mark = () => el.querySelectorAll<HTMLElement>('[data-mark]:not(.kept)').forEach(c => { if (kept.has(c.dataset.mark!)) setKept(c, false); });
  mark();
  const mo = new MutationObserver(mark);
  mo.observe(el, { childList: true, subtree: true });
  cleanups.push(() => mo.disconnect());
}

/** Mark a card as kept: the highlighter band, and a hand-drawn loop around its formula. */
function setKept(card: HTMLElement, animate: boolean) {
  card.classList.add('kept');
  const eqs = card.querySelectorAll<HTMLElement>('.eq');
  const target = eqs.length === 1 ? eqs[0] : card;
  if (target.querySelector(':scope > .loop')) return;
  target.classList.add('has-loop');
  target.insertAdjacentHTML('beforeend', `<svg class="loop${animate && !reduced ? ' draw' : ''}" aria-hidden="true"><path pathLength="1"/></svg>`);
  const svg = target.lastElementChild as SVGSVGElement, path = svg.firstElementChild!;
  // Drawn in the loop's own pixels, so the line keeps one width however wide the formula is.
  const fit = () => {
    const w = target.offsetWidth + 40, h = target.offsetHeight + 24;
    if (w < 40) return;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    path.setAttribute('d', loopPath(card.dataset.mark ?? '', w, h));
  };
  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(target);
  cleanups.push(() => ro.disconnect());
}

/** A loop like one drawn by hand: a little more than one turn, slightly uneven, the end overshooting the start. */
function loopPath(seed: string, w: number, h: number) {
  let hash = 7;
  for (const c of seed) hash = (hash * 31 + c.charCodeAt(0)) % 9973;
  const a = (hash % 100) / 100, b = ((hash >> 3) % 100) / 100;
  const t0 = -Math.PI * (0.62 + 0.1 * a), turn = 2 * Math.PI * 1.1, n = 90;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, t = t0 - turn * u;
    const r = 1 + 0.035 * Math.sin(2 * t + 6 * a) + 0.02 * Math.sin(3 * t + 6 * b) + 0.06 * (u - 0.5);
    // a squarish ellipse (superellipse), so a wide formula's corners stay inside the loop
    const sq = (v: number) => Math.sign(v) * Math.abs(v) ** 0.72;
    const x = w / 2 + (w / 2 - 4) * r * sq(Math.cos(t)) + 3 * Math.sin(t * 0.5 + b);
    const y = h / 2 + (h / 2 - 3) * r * sq(Math.sin(t)) - 4 * u;
    pts.push(`${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return pts.join('');
}

/** A screen's keeps, collected the first time it is finished: the highlight sweeps over the formula
 *  and stays, then a copy flies to the button, which pulses once. */
function collect(src: HTMLElement) {
  // The screen's highlight (if it has one) is looped first. Its keeps then join the shelf together;
  // if one of them is the highlighted formula, its copy flies to the button. The button pulses.
  const m = markAt(CH, at), keeps = keepsAt(CH, at);
  if (!m && !keeps.length) return;
  setTimeout(() => {
    const marked = m ? src.querySelector<HTMLElement>(`[data-mark="${m.id}"]`) : null;
    if (marked) setKept(marked, true);
    if (!keeps.length) return;
    const ids = keeps.map(k => k.id);
    unseen = [...new Set([...unseen, ...ids])];
    saveUnseen();
    const land = () => { renderShelf(ids); if (wbOpen) { unseen = []; saveUnseen(); } pen.classList.remove('got'); void pen.offsetWidth; pen.classList.add('got'); };
    const flies = !!marked && keeps.some(k => k.from === m!.id);
    const wait = marked && !reduced ? 1400 : 0;
    setTimeout(() => {
      if (!flies || wbOpen || reduced || !marked!.isConnected || marked!.closest('.hide')) return land();
      fly(marked!, land);
    }, wait);
  }, reduced ? 300 : 1000);
}

function fly(from: HTMLElement, land: () => void) {
  const sr = stage.getBoundingClientRect(), z = sr.width / W;
  const box = (r: DOMRect) => ({ x: (r.left - sr.left) / z, y: (r.top - sr.top) / z, w: r.width / z, h: r.height / z });
  const a = box(from.getBoundingClientRect()), b = box(pen.getBoundingClientRect());
  // The copy keeps the card's look by copying its computed type and colour, node by node.
  const ghost = from.cloneNode(true) as HTMLElement;
  const copy = (s: Element, g: Element) => {
    const cs = getComputedStyle(s), gs = (g as HTMLElement).style;
    for (const p of ['font-size', 'font-family', 'font-weight', 'line-height', 'color', 'padding', 'gap', 'display', 'flex-direction', 'white-space', 'border-left', 'text-align', 'opacity', 'width', 'background-image', 'background-size', 'background-position', 'background-repeat']) gs.setProperty(p, cs.getPropertyValue(p));
    gs.setProperty('transition', 'none');
    for (let i = 0; i < s.children.length; i++) copy(s.children[i], g.children[i]);
  };
  copy(from, ghost);
  ghost.classList.add('ghost');
  Object.assign(ghost.style, { left: `${a.x}px`, top: `${a.y}px`, width: `${a.w}px`, height: `${a.h}px`, margin: '0', maxWidth: 'none' });
  setTimeout(() => {
    stage.append(ghost);
    const s = Math.min(0.14, 40 / a.w), dx = b.x + b.w / 2 - (a.x + a.w * s / 2), dy = b.y + b.h / 2 - (a.y + a.h * s / 2);
    const anim = ghost.animate([
      { transform: 'translate(0, 0) scale(1)', opacity: 1, offset: 0 },
      { transform: 'translate(0, -6px) scale(1.02)', opacity: 1, offset: 0.12 },
      { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0.35, offset: 1 },
    ], { duration: 900, easing: 'cubic-bezier(0.55, 0, 0.3, 1)', fill: 'forwards' });
    anim.onfinish = () => { ghost.remove(); land(); };
  }, 0);
}

function setWhiteboard(open: boolean) {
  wbOpen = open;
  wb.classList.toggle('open', open);
  wb.setAttribute('aria-hidden', String(!open));
  pen.setAttribute('aria-pressed', String(open));
  keepBig.hidden = true;
  if (open) { renderShelf(unseen); unseen = []; saveUnseen(); void openBoard(); }
  else void closeBoard();
}
pen.addEventListener('click', () => setWhiteboard(!wbOpen));
$('.wb-close').addEventListener('click', () => setWhiteboard(false));

// ---------- screens ----------
let at = 0, cleanups: (() => void)[] = [], current: object = {};
let tapFn: (() => void) | null = null;

// Next stays hidden until a screen has shown everything that matters (ctx.nextPrimary(true)).
// Screens already finished once show it straight away, so going back never means redoing taps.
// The progress dots still let a reader jump anywhere.
const DONE = `ch${CH}-done`;
const done = new Set<number>();
try { (JSON.parse(localStorage.getItem(DONE) ?? '[]') as number[]).forEach(i => done.add(i)); } catch { /* private mode */ }
function showNext() {
  next.classList.remove('waiting');
  next.classList.add('primary');
  if (!done.has(at)) {
    done.add(at);
    try { localStorage.setItem(DONE, JSON.stringify([...done])); } catch { /* private mode */ }
    collect(host.querySelector<HTMLElement>(':scope > .content') ?? host);
  }
}

// Screen changes are strictly sequential: the old screen fades out, is removed, and only then is
// the new one built and faded in. Building waits for the old one to finish, so a screen that does
// heavy work when it starts (simulating thousands of runs) never stalls an animation in flight.
// A newer go() during either phase takes over cleanly.
const OUT_MS = 170, IN_MS = 320;
// Each tap gets at least TAP_MS before the next one counts, and the buttons wait for a screen change to end.
const TAP_MS = 650;
let nav = 0, quietUntil = 0, movingUntil = 0;
const hold = (ms: number) => { quietUntil = Math.max(quietUntil, performance.now() + ms); };
function go(i: number) {
  const token = ++nav;
  const dir = i >= at ? 1 : -1, first = !host.firstElementChild;
  cleanups.forEach(f => f());
  cleanups = [];
  tapFn = null;
  current = {};          // the old screen's timers and frames stop now
  viewport.classList.remove('tappable');
  at = Math.max(0, Math.min(SCREENS.length - 1, i));
  // The address names the screen (#7 is screen 7), so a reload keeps the place
  // and a link can point at any screen. The first screen has a clean address.
  history.replaceState(null, '', at === 0 ? location.pathname + location.search : `#${at + 1}`);
  mid.replaceChildren();
  next.classList.remove('primary');
  next.classList.add('waiting');
  next.textContent = at < SCREENS.length - 1 ? 'Next →' : NEXT_CH ? `Chapter ${NEXT_CH.n} →` : 'All chapters';
  back.hidden = at === 0;
  $('.bar-where').innerHTML = `Chapter ${CH} · <span class="muted">${SCREENS[at].title}</span>`;
  dots.innerHTML = SCREENS.map((s, j) =>
    `<button class="anchor${j < at ? ' done' : ''}${j === at ? ' now' : ''}" title="${s.title}" data-j="${j}" aria-label="${s.title}"${j === at ? ' aria-current="step"' : ''}><i></i></button>`).join('');

  const olds = Array.from(host.querySelectorAll<HTMLElement>(':scope > .content'));
  const out = first || reduced || !olds.length ? 0 : OUT_MS;
  for (const old of olds) {
    old.style.pointerEvents = 'none';
    if (!out) continue;
    // start from wherever it is now (it may still be fading in)
    const o = getComputedStyle(old).opacity, tf = getComputedStyle(old).transform;
    old.getAnimations().forEach(a => a.cancel());
    old.animate([{ opacity: o, transform: tf === 'none' ? 'none' : tf }, { opacity: 0, transform: `translateX(${-dir * 12}px)` }],
      { duration: out, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' });
  }
  movingUntil = performance.now() + (first || reduced ? 0 : out + IN_MS);
  if (!first && !reduced) hold(out + IN_MS);
  const build = () => {
    if (token !== nav) return;
    host.querySelectorAll(':scope > .content').forEach(o => o.remove());
    const el = document.createElement('div');
    el.className = 'content';
    host.append(el);
    const mine = {};
    current = mine;
    const live = () => current === mine;
    const ctx: RCtx = {
      el,
      nextPrimary: on => { if (live() && on) showNext(); },
      centre: a => {
        if (!live()) return null;
        mid.replaceChildren();
        if (!a) return null;
        const b = document.createElement('button');
        b.className = a.primary ? 'btn-primary' : 'btn-next';
        b.textContent = a.label;
        b.addEventListener('click', a.onClick);
        mid.append(b);
        return b;
      },
      tap: (fn, hint) => {
        if (!live()) return;
        tapFn = fn;
        viewport.classList.toggle('tappable', !!fn);
        mid.replaceChildren();
        if (fn && hint) {
          const h = document.createElement('div');
          h.className = 'tap-hint';
          h.innerHTML = `<span class="pulse" aria-hidden="true"></span>${hint}`;
          mid.append(h);
        }
      },
      hold: ms => { if (live()) hold(ms); },
      after: (ms, fn) => { const t = setTimeout(() => live() && fn(), ms); cleanups.push(() => clearTimeout(t)); },
      wait: ms => new Promise(res => { const t = setTimeout(() => live() && res(), ms); cleanups.push(() => clearTimeout(t)); }),
      frame: fn => {
        let id = 0;
        const loop = (now: number) => { if (!live()) return; if (fn(now) === false) return; id = requestAnimationFrame(loop); };
        id = requestAnimationFrame(loop);
        cleanups.push(() => cancelAnimationFrame(id));
      },
      onLeave: fn => cleanups.push(fn),
      alive: live,
      sound,
      reduced,
    };
    SCREENS[at].run(ctx);
    markKept(el);
    if (done.has(at)) showNext();
    if (!first && !reduced) {
      el.animate([{ opacity: 0, transform: `translateX(${dir * 20}px)` }, { opacity: 1, transform: 'none' }],
        { duration: IN_MS, easing: 'cubic-bezier(0.22, 0.7, 0.25, 1)' });
    }
  };
  if (out) setTimeout(build, out); else build();
}

function tapped() {
  if (!tapFn || performance.now() < quietUntil) return;
  if (!reduced) hold(TAP_MS);
  mid.querySelector('.tap-hint')?.classList.add('gone');
  tapFn();
}
// Anywhere means anywhere: the bar, the footer with its hint, and the margins around the frame too.
viewport.addEventListener('click', e => {
  if ((e.target as HTMLElement).closest('button, a, input')) return;
  tapped();
});

next.addEventListener('click', () => {
  if (performance.now() < movingUntil) return;
  if (at < SCREENS.length - 1) return go(at + 1);
  location.href = NEXT_CH ? `../${NEXT_CH.n}/` : '../';
});
back.addEventListener('click', () => { if (performance.now() >= movingUntil) go(at - 1); });
dots.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-j]');
  if (b) go(Number(b.dataset.j));
});
addEventListener('keydown', e => {
  if (e.repeat && (e.key === ' ' || e.key === 'Enter' || e.key.startsWith('Arrow'))) { if (e.key === ' ') e.preventDefault(); return; }   // a held key counts once
  // Inside the whiteboard the board has its own keys (P is its pen); Escape still closes it,
  // unless the board used it to close one of its own panels.
  if (e.target instanceof HTMLElement && e.target.closest('.wb')) {
    if (e.key === 'Escape' && !e.defaultPrevented) setWhiteboard(false);
    return;
  }
  if (e.key === 'ArrowRight') { if (at < SCREENS.length - 1 && !next.classList.contains('waiting')) next.click(); }
  else if (e.key === 'ArrowLeft' && at > 0) back.click();
  else if (e.key === 'p' || e.key === 'P') setWhiteboard(!wbOpen);
  else if (e.key === 'Escape' && wbOpen) setWhiteboard(false);
  else if ((e.key === ' ' || e.key === 'Enter') && tapFn && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); tapped(); }
});

const fromHash = () => Math.max(0, (parseInt(location.hash.slice(1), 10) || 1) - 1);
addEventListener('hashchange', () => { const i = fromHash(); if (i !== at) go(i); });
void fontsReady.then(() => { app.classList.add('ready'); go(fromHash()); });

