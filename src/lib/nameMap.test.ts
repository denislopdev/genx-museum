import { describe, expect, it } from 'vitest';
import {
  findWordNear,
  letterAt,
  lettersOf,
  nameMatchesQuery,
  suggestWords,
  TILE_COLS,
  wordsInTile,
  wrapOffset,
} from './nameMap';

const items = [
  { id: 'a', name: 'Sony Walkman' },
  { id: 'b', name: "Rubik's Cube" },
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

describe('lettersOf', () => {
  it('keeps only letters and digits from verified names', () => {
    expect(lettersOf("Rubik's Cube")).toBe('RUBIKSCUBE');
    expect(lettersOf('Yo-Yo')).toBe('YOYO');
  });
});

describe('letter field', () => {
  it('places verified exhibit words inside a tile', () => {
    const words = wordsInTile(items, 0, 0, 1985);
    expect(words.length).toBeGreaterThan(0);
    for (const word of words) {
      expect(items.some((item) => item.id === word.exhibitId && item.name === word.name)).toBe(true);
      expect(word.col + word.letters.length).toBeLessThanOrEqual(TILE_COLS);
      const cell = letterAt(items, word.col, word.row, 1985);
      expect(cell.letter).toBe(word.letters[0]);
      expect(cell.word?.exhibitId).toBe(word.exhibitId);
    }
  });

  it('is deterministic and repeats across the infinite field', () => {
    expect(wordsInTile(items, 1, 2, 7)).toEqual(wordsInTile(items, 1, 2, 7));
    expect(wordsInTile(items, 1, 2, 7)).toEqual(wordsInTile(items, 1 + 8, 2, 7));
  });

  it('can find a placed exhibit near the camera', () => {
    const words = wordsInTile(items, 0, 0, 1985);
    const target = words[0]!;
    const found = findWordNear(items, target.exhibitId, 0, 0, 1985);
    expect(found?.exhibitId).toBe(target.exhibitId);
  });

  it('suggests only known exhibit names', () => {
    const picks = suggestWords(items, 42, 4);
    expect(picks).toHaveLength(4);
    expect(new Set(picks.map((item) => item.id)).size).toBe(4);
    for (const pick of picks) {
      expect(items.some((item) => item.id === pick.id)).toBe(true);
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
