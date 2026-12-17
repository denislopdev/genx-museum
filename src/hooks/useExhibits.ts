import { useMemo } from 'react';
import exhibitsData from '../data/exhibits.json';
import type { Exhibit } from '../types/exhibit';
import { filterExhibits } from '../lib/filters';
import type { CategoryId, CountryId } from '../types/exhibit';

const EXHIBITS = exhibitsData as Exhibit[];

export function useAllExhibits(): Exhibit[] {
  return EXHIBITS;
}

export function useExhibit(slugOrId: string | undefined): Exhibit | undefined {
  return useMemo(
    () => EXHIBITS.find((e) => e.slug === slugOrId || e.id === slugOrId),
    [slugOrId],
  );
}

export function useFilteredExhibits(opts: {
  category?: CategoryId | 'all';
  country?: CountryId | 'all';
  year?: number | null;
  query?: string;
}): Exhibit[] {
  return useMemo(
    () => filterExhibits(EXHIBITS, opts),
    [opts.category, opts.country, opts.year, opts.query],
  );
}

export function getExhibitById(id: string): Exhibit | undefined {
  return EXHIBITS.find((e) => e.id === id);
}

export function getExhibitBySlug(slug: string): Exhibit | undefined {
  return EXHIBITS.find((e) => e.slug === slug);
}

export { EXHIBITS };
