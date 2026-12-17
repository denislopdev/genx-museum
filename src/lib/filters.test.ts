import { describe, expect, it } from 'vitest';
import { exhibitInYear, filterExhibits } from './filters';
import type { Exhibit } from '../types/exhibit';

const sample: Exhibit = {
  id: 'walkman',
  slug: 'sony-walkman',
  name: 'Sony Walkman',
  category: 'music',
  introductionYear: 1979,
  commonYears: [1979, 1980, 1981, 1982, 1983, 1984, 1985],
  countries: ['japan', 'united-states', 'worldwide'],
  description: 'Portable cassette player.',
  imagePath: 'images/exhibits/walkman.jpg',
  imageAuthor: 'Test',
  imageSourceUrl: 'https://commons.wikimedia.org',
  imageLicense: 'CC BY-SA 4.0',
  historicalSourceUrl: 'https://en.wikipedia.org/wiki/Walkman',
  sharingPermissions: {
    allowShareCards: true,
    attributionRequired: true,
    shareAlike: true,
  },
};

describe('exhibitInYear', () => {
  it('excludes years before introduction', () => {
    expect(exhibitInYear(sample, 1978)).toBe(false);
  });

  it('includes introduction and common-use years', () => {
    expect(exhibitInYear(sample, 1979)).toBe(true);
    expect(exhibitInYear(sample, 1985)).toBe(true);
  });

  it('excludes years after last common use', () => {
    expect(exhibitInYear(sample, 1990)).toBe(false);
  });
});

describe('filterExhibits', () => {
  const list = [
    sample,
    {
      ...sample,
      id: 'nes',
      slug: 'nes',
      name: 'NES',
      category: 'video-games' as const,
      countries: ['japan' as const, 'united-states' as const],
      introductionYear: 1985,
      commonYears: [1985, 1986, 1987],
    },
  ];

  it('filters by category and country', () => {
    expect(filterExhibits(list, { category: 'music' })).toHaveLength(1);
    expect(filterExhibits(list, { country: 'japan' })).toHaveLength(2);
    expect(filterExhibits(list, { query: 'walk' })).toHaveLength(1);
  });
});
