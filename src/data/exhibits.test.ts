import { describe, expect, it } from 'vitest';
import exhibits from './exhibits.json';
import { CATEGORIES } from './categories';
import type { Exhibit } from '../types/exhibit';

const data = exhibits as Exhibit[];
const categoryIds = new Set(CATEGORIES.map((c) => c.id));

describe('exhibits database', () => {
  it('has a substantial verified collection', () => {
    expect(data.length).toBeGreaterThanOrEqual(20);
  });

  it('uses unique ids and slugs', () => {
    const ids = new Set(data.map((e) => e.id));
    const slugs = new Set(data.map((e) => e.slug));
    expect(ids.size).toBe(data.length);
    expect(slugs.size).toBe(data.length);
  });

  it('keeps categories and credits valid', () => {
    for (const e of data) {
      expect(categoryIds.has(e.category)).toBe(true);
      expect(e.imageAuthor.length).toBeGreaterThan(0);
      expect(e.imageLicense.length).toBeGreaterThan(0);
      expect(e.imageSourceUrl).toMatch(/^https?:\/\//);
      expect(e.historicalSourceUrl).toMatch(/^https?:\/\//);
      expect(e.sharingPermissions).toBeTruthy();
    }
  });

  it('gives every category a licensed photo cover', () => {
    const exhibitIds = new Set(data.map((e) => e.id));
    for (const c of CATEGORIES) {
      expect(c.coverImagePath).toMatch(/^images\/categories\/.+\.jpe?g$/i);
      expect(exhibitIds.has(c.coverSourceExhibitId)).toBe(true);
      const source = data.find((e) => e.id === c.coverSourceExhibitId);
      expect(source?.category).toBe(c.id);
    }
  });
});

