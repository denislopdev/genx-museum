import { beforeEach, describe, expect, it } from 'vitest';
import {
  addMemory,
  getMemories,
  hasMemory,
  removeMemory,
  toggleFavorite,
} from './storage';

describe('local storage collections', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('adds and removes memories', () => {
    addMemory('walkman', true);
    expect(hasMemory('walkman')).toBe(true);
    expect(getMemories()).toHaveLength(1);
    removeMemory('walkman');
    expect(hasMemory('walkman')).toBe(false);
  });

  it('toggles favorites', () => {
    expect(toggleFavorite('nes')).toContain('nes');
    expect(toggleFavorite('nes')).not.toContain('nes');
  });
});
