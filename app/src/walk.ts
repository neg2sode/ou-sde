// The frame: progress, sound, a whiteboard, Back / Next, tap anywhere.
import { createBoard, type Board } from '../vendor/ink-board/ink-board.js';
import * as sound from './sound';
import { CHAPTER_SCREENS } from './screens';
import { chapter } from './chapters';

export interface Btn { label: string; onClick: () => void; primary?: boolean }
export interface RCtx {
  el: HTMLElement;
  nextPrimary(on: boolean): void;
  /** A quiet action in the middle of the footer; returns its button so a screen can relabel it. */
  centre(a: Btn | null): HTMLButtonElement | null;
  /** Make the whole screen tappable (also Space). The hint shows in the footer until the first tap. */
  tap(fn: (() => void) | null, hint?: string): void;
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
const CH = Number(document.body.dataset.chapter) || 1;
const SCREENS = CHAPTER_SCREENS[CH] ?? CHAPTER_SCREENS[1];
const NEXT_CH = chapter(CH + 1);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PEN_SVG = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16l1-4 8-8 3 3-8 8-4 1z" fill="none" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const muteSvg = (m: boolean) => `<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8h3l4-3v10l-4-3H3z" fill="none" stroke-width="1.6" stroke-linejoin="round"/>${m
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
          <button class="round pen" aria-label="Whiteboard (P)" aria-pressed="false">${PEN_SVG}</button>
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
      <button class="round wb-close" aria-label="Close the whiteboard (P)"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke-width="1.8" stroke-linecap="round"/></svg></button>
    </div>
    <div class="wb-board"></div>
  </aside>`;

const $ = <T extends HTMLElement = HTMLElement>(s: string) => app.querySelector(s) as T;
const stage = $('.stage'), host = $('.content-host'), dots = $('.r-dots'), mid = $('.mid'), mute = $('.mute');
const back = $<HTMLButtonElement>('.btn-back'), next = $<HTMLButtonElement>('.btn-next');
const pen = $('.pen'), wb = $('.wb'), wbBoard = $('.wb-board'), wbWhere = $('.wb-where');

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

// ---------- the whiteboard: its own paper beside the presentation, one per screen ----------
let board: Board | null = null, wbOpen = false;
async function closeBoard() {
  const b = board;
  board = null;
  if (b) { await b.flush().catch(() => {}); await b.destroy(); }
}
async function openBoard() {
  await closeBoard();
  wbBoard.replaceChildren();
  wbWhere.textContent = SCREENS[at].title;
  try {
    board = createBoard(wbBoard, { id: `ch${CH}-s${at}`, toolbar: true, input: 'auto', label: `Whiteboard for ${SCREENS[at].title}` });
  } catch (e) { console.warn('whiteboard unavailable', e); }
}
function setWhiteboard(open: boolean) {
  wbOpen = open;
  wb.classList.toggle('open', open);
  wb.setAttribute('aria-hidden', String(!open));
  pen.setAttribute('aria-pressed', String(open));
  if (open) void openBoard(); else void closeBoard();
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
  }
}

function go(i: number) {
  const dir = i >= at ? 1 : -1, first = !host.firstElementChild;
  cleanups.forEach(f => f());
  cleanups = [];
  tapFn = null;
  host.classList.remove('tappable');
  at = Math.max(0, Math.min(SCREENS.length - 1, i));
  // The address names the screen (#7 is screen 7), so a reload keeps the place
  // and a link can point at any screen. The first screen has a clean address.
  history.replaceState(null, '', at === 0 ? location.pathname + location.search : `#${at + 1}`);
  const mine = {};
  current = mine;

  // The old screen slides out one way while the new one slides in from the other.
  host.querySelectorAll<HTMLElement>(':scope > .content:not(.leaving)').forEach(old => {
    old.classList.add('leaving', dir > 0 ? 'to-l' : 'to-r');
    setTimeout(() => old.remove(), reduced ? 0 : 200);
  });
  const el = document.createElement('div');
  el.className = `content${first || reduced ? '' : dir > 0 ? ' from-r' : ' from-l'}`;
  host.append(el);
  if (!first && !reduced) requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('from-r', 'from-l')));
  mid.replaceChildren();
  next.classList.remove('primary');
  next.classList.add('waiting');
  next.textContent = at < SCREENS.length - 1 ? 'Next →' : NEXT_CH ? `Chapter ${NEXT_CH.n} →` : 'All chapters';
  back.hidden = at === 0;
  $('.bar-where').innerHTML = `Chapter ${CH} · <span class="muted">${SCREENS[at].title}</span>`;
  dots.innerHTML = SCREENS.map((s, j) =>
    `<button class="anchor${j < at ? ' done' : ''}${j === at ? ' now' : ''}" title="${s.title}" data-j="${j}" aria-label="${s.title}"${j === at ? ' aria-current="step"' : ''}><i></i></button>`).join('');
  if (wbOpen) void openBoard();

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
      host.classList.toggle('tappable', !!fn);
      mid.replaceChildren();
      if (fn && hint) {
        const h = document.createElement('div');
        h.className = 'tap-hint';
        h.innerHTML = `<span class="pulse" aria-hidden="true"></span>${hint}`;
        mid.append(h);
      }
    },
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
  if (done.has(at)) showNext();
}

function tapped() {
  if (!tapFn) return;
  mid.querySelector('.tap-hint')?.classList.add('gone');
  tapFn();
}
host.addEventListener('click', e => {
  if ((e.target as HTMLElement).closest('button, a, input')) return;
  tapped();
});

next.addEventListener('click', () => {
  if (at < SCREENS.length - 1) return go(at + 1);
  location.href = NEXT_CH ? `../${NEXT_CH.n}/` : '../';
});
back.addEventListener('click', () => go(at - 1));
dots.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-j]');
  if (b) go(Number(b.dataset.j));
});
addEventListener('keydown', e => {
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
go(fromHash());
