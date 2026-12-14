// The contract between the shell and a screen.
import type { Sub } from './walkmap';
import * as sound from './sound';

export interface CentreAction { label: string; onClick: () => void; primary?: boolean }

export interface Ctx {
  /** The content area (1280 × 644 design px), emptied for each screen. */
  el: HTMLElement;
  sub: Sub;
  /** Fill Next once the screen's own action is done. Next always works either way. */
  nextPrimary(on: boolean): void;
  /** The optional quiet action in the middle of the footer. */
  centre(a: CentreAction | null): void;
  /** Timers and frame loops that stop when the reader leaves the screen. */
  after(ms: number, fn: () => void): void;
  every(ms: number, fn: () => void): void;
  /** Runs fn every frame until it returns false. */
  frame(fn: (now: number) => boolean | void): void;
  onLeave(fn: () => void): void;
  /** Recompute where the ink flows around raised instruments (after layout changes). */
  holes(): void;
  sound: typeof sound;
  /** prefers-reduced-motion */
  reduced: boolean;
}

export type Screen = (ctx: Ctx) => void;

/** Set innerHTML and return a query helper scoped to that element. */
export function mount(el: HTMLElement, markup: string) {
  el.innerHTML = supers(markup);
  const q = <T extends Element = HTMLElement>(sel: string) => el.querySelector(sel) as T;
  const qa = <T extends Element = HTMLElement>(sel: string) => Array.from(el.querySelectorAll(sel)) as T[];
  return { q, qa };
}

/** The standard layout: headline, then a body. */
export const page = (h1: string, body: string, bodyStyle = '') =>
  `<div class="screen">${h1 ? `<h1 class="h1">${h1}</h1>` : ''}<div class="body" style="${bodyStyle}">${body}</div></div>`;

export const PLAY_ICON = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 2l9 5-9 5z"/></svg>';

/** Write exponents as superscripts: e^{tQ} → e<sup>tQ</sup>, P^⌊t⌋ → P<sup>⌊t⌋</sup>. SVG blocks are left alone. */
export function supers(markup: string): string {
  return markup.split(/(<svg[\s\S]*?<\/svg>)/).map(part => part.startsWith('<svg') ? part
    : part.replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>').replace(/\^⌊t⌋/g, '<sup>⌊t⌋</sup>')).join('');
}
