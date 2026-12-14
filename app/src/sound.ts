// WebAudio blips. The context is created on the first user gesture (browsers
// block audio before one), and every sound checks the saved mute first.

const KEY = 'walk-muted';
let ac: AudioContext | null = null;
let muted = read();
const listeners = new Set<(m: boolean) => void>();

function read(): boolean {
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
}

export function unlock(): void {
  try {
    if (!ac) {
      const A = window.AudioContext || (window as any).webkitAudioContext;
      ac = A ? new A() : null;
    }
    if (ac && ac.state === 'suspended') void ac.resume();
  } catch { ac = null; }
}

export const isMuted = () => muted;

export function setMuted(m: boolean): void {
  muted = m;
  try { localStorage.setItem(KEY, m ? '1' : '0'); } catch { /* private mode */ }
  listeners.forEach(fn => fn(m));
}

export function onMute(fn: (m: boolean) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function blip(freq: number, gain: number, decay: number): void {
  if (muted || !ac || ac.state !== 'running') return;
  const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime;
  o.type = 'sine';
  o.frequency.value = freq;
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + decay);
  o.connect(g); g.connect(ac.destination);
  o.start(t0); o.stop(t0 + decay + 0.02);
}

/** A soft tick: one jump. */
export const tick = () => blip(900 + Math.random() * 120, 0.08, 0.06);
/** The metronome: steady pitch (1200 Hz, 70 ms). */
export const metronome = () => blip(1200, 0.2, 0.07);
/** Rain: slightly random pitch, quieter (1700–2400 Hz, 50 ms). */
export const rain = () => blip(1700 + Math.random() * 700, 0.12, 0.05);
