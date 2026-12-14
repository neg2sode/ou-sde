// Two regions split by a line segment, N balls. The world (which side each ball is on,
// and which spot it sits in) outlives any one screen, so steps carry from screen to screen.

export const N = 50;
export type Side = 0 | 1; // 0 = left, 1 = right
export interface World { side: Side[]; slot: number[] }

const SLOTS = 54; // 6 × 9 spots per side, so 50 balls always fit

export function fresh(): World {
  const order = shuffle(Array.from({ length: SLOTS }, (_, i) => i));
  return { side: Array(N).fill(1), slot: order.slice(0, N) };
}

export const leftCount = (w: World) => w.side.reduce<number>((a, s) => a + (s === 0 ? 1 : 0), 0);

/** One pick, no picture: a uniformly random ball crosses. Returns the ball. */
export function stepWorld(w: World): number {
  const i = Math.floor(Math.random() * N);
  const to = (1 - w.side[i]) as Side;
  w.slot[i] = freeSlot(w, to);
  w.side[i] = to;
  return i;
}

function freeSlot(w: World, side: Side): number {
  const used = new Set<number>();
  w.side.forEach((s, j) => { if (s === side) used.add(w.slot[j]); });
  const free = [];
  for (let s = 0; s < SLOTS; s++) if (!used.has(s)) free.push(s);
  return free[Math.floor(Math.random() * free.length)];
}

function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Fixed spots with a little jitter, the same on every visit (seeded). */
function spots(w: number, h: number): { x: number; y: number }[][] {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const cols = 6, rows = 9, gap = 30, pad = 14;
  const rw = w / 2 - gap - pad, cw = rw / cols, ch = (h - 2 * pad) / rows;
  const sides: { x: number; y: number }[][] = [[], []];
  for (let side = 0; side < 2; side++) {
    const x0 = side === 0 ? pad : w / 2 + gap;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      sides[side].push({
        x: x0 + (c + 0.5) * cw + (rnd() - 0.5) * 0.28 * cw,
        y: pad + (r + 0.5) * ch + (rnd() - 0.5) * 0.28 * ch,
      });
    }
  }
  return sides;
}

const NS = 'http://www.w3.org/2000/svg';
const el = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
};

export class Scene {
  readonly svg: SVGSVGElement;
  private dots: SVGCircleElement[] = [];
  private ring: SVGCircleElement;
  private ghost: SVGPathElement;
  private spots: { x: number; y: number }[][];
  private dead = false;
  private divider: SVGLineElement;
  readonly r: number;

  constructor(host: HTMLElement, readonly w: number, readonly h: number, readonly world: World) {
    this.spots = spots(w, h);
    const cw = (w / 2 - 44) / 6, ch = (h - 28) / 9;
    this.r = Math.min(cw, ch) * 0.3;
    this.svg = el('svg', { width: w, height: h, viewBox: `0 0 ${w} ${h}`, class: 'scene' });
    this.divider = el('line', { x1: w / 2, x2: w / 2, y1: 4, y2: h - 4, class: 'divider' });
    this.svg.append(this.divider);
    this.ghost = el('path', { class: 'ghost', d: '' });
    this.svg.append(this.ghost);
    for (let i = 0; i < N; i++) {
      const p = this.pos(i);
      const c = el('circle', { cx: p.x, cy: p.y, r: this.r, class: 'ball' });
      this.dots.push(c);
      this.svg.append(c);
    }
    this.ring = el('circle', { r: this.r + 5, class: 'ring', opacity: 0 });
    this.svg.append(this.ring);
    host.append(this.svg);
  }

  destroy() { this.dead = true; }

  /** The draw itself: a ring hops over random balls from both sides, slowing, then lands on ball i. */
  async draw(i: number, hops: number, wait: (ms: number) => Promise<void>) {
    for (let h = 0; h < hops; h++) {
      this.mark(Math.floor(Math.random() * N));
      await wait(45 + 110 * (h / hops) ** 2);
    }
    this.mark(i);
  }

  /** Draw the line in from its middle outwards. */
  drawDivider(ms: number) {
    if (ms <= 0) return;
    const len = this.h - 8, d = this.divider;
    d.style.strokeDasharray = `0 ${len / 2} 0 ${len / 2}`;
    d.style.transition = 'none';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      d.style.transition = `stroke-dasharray ${ms}ms cubic-bezier(0.65, 0, 0.35, 1)`;
      d.style.strokeDasharray = `${len} 0 0 0`;
    }));
  }
  k() { return leftCount(this.world); }
  pos(i: number) { return this.spots[this.world.side[i]][this.world.slot[i]]; }
  dot(i: number) { return this.dots[i]; }

  /** Ring one ball (or none). */
  mark(i: number | null) {
    this.dots.forEach((d, j) => d.classList.toggle('hot', j === i));
    if (i === null) { this.ring.setAttribute('opacity', '0'); return; }
    const p = this.pos(i);
    this.ring.setAttribute('cx', String(p.x));
    this.ring.setAttribute('cy', String(p.y));
    this.ring.setAttribute('opacity', '1');
  }

  /** A dashed arc showing where ball i would go, without moving it. */
  showGhost(i: number | null) {
    if (i === null) { this.ghost.setAttribute('d', ''); return; }
    const p = this.pos(i), tx = this.w - p.x, y = p.y - this.r - 4, cy = Math.max(-20, y - 90);
    this.ghost.setAttribute('d', `M${p.x},${y} Q${(p.x + tx) / 2},${cy} ${tx},${y}`);
  }

  /** Ball i crosses the line, arcing over it (ms = 0: jump straight there). */
  move(i: number, ms: number): Promise<void> {
    const a = this.pos(i);
    const w = this.world, to = (1 - w.side[i]) as Side;
    w.slot[i] = freeSlot(w, to);
    w.side[i] = to;
    const b = this.pos(i), d = this.dots[i];
    this.ring.setAttribute('opacity', '0');
    if (ms <= 0) { d.setAttribute('cx', String(b.x)); d.setAttribute('cy', String(b.y)); return Promise.resolve(); }
    const peak = Math.max(-6, Math.min(a.y, b.y) - 70);
    const cx = (a.x + b.x) / 2, cy = 2 * peak - (a.y + b.y) / 2;
    const t0 = performance.now();
    return new Promise(res => {
      const tickF = (now: number) => {
        if (this.dead) return res();
        const t = Math.min(1, (now - t0) / ms), e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        const x = (1 - e) ** 2 * a.x + 2 * (1 - e) * e * cx + e * e * b.x;
        const y = (1 - e) ** 2 * a.y + 2 * (1 - e) * e * cy + e * e * b.y;
        d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', y.toFixed(1));
        if (t < 1) requestAnimationFrame(tickF); else res();
      };
      requestAnimationFrame(tickF);
    });
  }

  /** Redraw every ball where the world says it is (after steps taken without pictures). */
  sync() {
    this.dots.forEach((d, i) => { const p = this.pos(i); d.setAttribute('cx', String(p.x)); d.setAttribute('cy', String(p.y)); });
  }
}
