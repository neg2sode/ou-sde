// The formula shelf: keeping and highlighting are separate, and a screen highlights at most one formula.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { KEEPS, MARKS } from '../src/shelf';

describe('the formula shelf', () => {
  it('highlights at most one formula per screen', () => {
    const screens = MARKS.map(m => `${m.ch}:${m.screen}`);
    expect(new Set(screens).size).toBe(screens.length);
  });
  it('marks a card on screen for every highlight, and only those', () => {
    const src = readdirSync('src').filter(f => /^screens\d*\.ts$/.test(f)).map(f => readFileSync(`src/${f}`, 'utf8')).join('\n');
    const onScreen = [...src.matchAll(/mark\('(\w+)'|data-mark="(\w+)"/g)].map(m => m[1] ?? m[2]);
    expect(onScreen.sort()).toEqual(MARKS.map(m => m.id).sort());
  });
  it('flies a kept formula only from a highlight on its own screen', () => {
    for (const k of KEEPS.filter(k => k.from)) {
      expect(MARKS.some(m => m.id === k.from && m.ch === k.ch && m.screen === k.screen), k.id).toBe(true);
    }
  });
});
