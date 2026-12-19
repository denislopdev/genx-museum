import { describe, expect, it } from 'vitest';
import { layoutNameMap, nameMatchesQuery, wrapOffset } from './nameMap';

const items = [
  { id: 'a', name: 'Sony Walkman' },
  { id: 'b', name: 'Rubik\'s Cube' },
  { id: 'c', name: 'Commodore 64' },
  { id: 'd', name: 'Yo-Yo' },
  { id: 'e', name: 'Atari 2600' },
  { id: 'f', name: 'Mixtape' },
  { id: 'g', name: 'Payphone' },
  { id: 'h', name: 'LEGO Bricks' },
];

describe('wrapOffset', () => {
  it('wraps positive and negative pans into the strip', () => {
    expect(wrapOffset(0, 400)).toBe(0);
    expect(wrapOffset(400, 400)).toBe(0);
    expect(wrapOffset(430, 400)).toBe(30);
    expect(wrapOffset(-30, 400)).toBe(370);
    expect(wrapOffset(-430, 400)).toBe(370);
  });

  it('returns 0 for invalid widths', () => {
    expect(wrapOffset(12, 0)).toBe(0);
    expect(wrapOffset(Number.NaN, 200)).toBe(0);
  });
});

describe('layoutNameMap', () => {
  it('places every exhibit name exactly once', () => {
    const layout = layoutNameMap(items, { rows: 4, seed: 1985, minWidth: 800 });
    expect(layout.placements).toHaveLength(items.length);
    expect(new Set(layout.placements.map((p) => p.id)).size).toBe(items.length);
    expect(layout.placements.map((p) => p.name).sort()).toEqual(items.map((i) => i.name).sort());
  });

  it('is deterministic for the same seed', () => {
    const a = layoutNameMap(items, { rows: 4, seed: 42 });
    const b = layoutNameMap(items, { rows: 4, seed: 42 });
    expect(a).toEqual(b);
  });

  it('changes arrangement when the seed changes', () => {
    const a = layoutNameMap(items, { rows: 4, seed: 1 });
    const b = layoutNameMap(items, { rows: 4, seed: 99 });
    expect(a.placements.map((p) => p.id).join()).not.toEqual(b.placements.map((p) => p.id).join());
  });

  it('keeps names inside a positive strip', () => {
    const layout = layoutNameMap(items, { rows: 4, minWidth: 900, targetHeight: 640 });
    expect(layout.width).toBeGreaterThanOrEqual(900);
    expect(layout.height).toBeGreaterThanOrEqual(640);
    for (const p of layout.placements) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('nameMatchesQuery', () => {
  it('matches case-insensitive substrings and treats empty query as a match', () => {
    expect(nameMatchesQuery('Sony Walkman', '')).toBe(true);
    expect(nameMatchesQuery('Sony Walkman', 'walk')).toBe(true);
    expect(nameMatchesQuery('Sony Walkman', 'ATARI')).toBe(false);
  });
});
