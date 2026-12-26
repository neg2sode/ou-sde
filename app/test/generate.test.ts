// Chapter 0, screen 1: the recorded runs and the slider that moves through them.
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { RUNS, GEN_STEPS, posOf, stepAt } from '../src/screens0';

describe('the recorded image runs', () => {
  it('have a sheet, a pixel in the picture and one brightness per state', () => {
    expect(RUNS.map(r => r.name)).toEqual(['lakeside', 'cliff', 'stream', 'volcano']);
    for (const r of RUNS) {
      expect(existsSync(resolve(__dirname, `../src/assets/noise/${r.name}.avif`))).toBe(true);
      expect(existsSync(resolve(__dirname, `../src/assets/noise/${r.name}-start.avif`))).toBe(true);
      expect(r.path).toHaveLength(GEN_STEPS + 1);
      expect(r.pixel.every(v => v >= 0 && v < 256)).toBe(true);
      expect(Math.abs(r.path[GEN_STEPS])).toBeLessThanOrEqual(1.01); // the finished pixel is a real colour
    }
  });
  it('are all reachable on the slider, in order', () => {
    expect(stepAt(0)).toBe(0);
    expect(stepAt(1)).toBe(GEN_STEPS);
    for (let n = 0; n <= GEN_STEPS; n++) expect(stepAt(posOf(n))).toBe(n);
    expect(posOf(20)).toBeLessThan(0.25); // the steps where little shows take under a quarter
  });
});
