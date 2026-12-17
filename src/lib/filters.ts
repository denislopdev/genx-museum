import type { CategoryId, CountryId, Exhibit } from '../types/exhibit';

export function exhibitInYear(exhibit: Exhibit, year: number): boolean {
  if (exhibit.introductionYear > year) return false;
  if (exhibit.commonYears.includes(year)) return true;
  // Keep objects in later years after introduction through end of common use
  const last = Math.max(...exhibit.commonYears, exhibit.introductionYear);
  return year >= exhibit.introductionYear && year <= last;
}

export function filterExhibits(
  exhibits: Exhibit[],
  opts: {
    category?: CategoryId | 'all';
    country?: CountryId | 'all';
    year?: number | null;
    query?: string;
    ids?: string[];
  },
): Exhibit[] {
  const q = opts.query?.trim().toLowerCase();
  return exhibits.filter((e) => {
    if (opts.ids && !opts.ids.includes(e.id)) return false;
    if (opts.category && opts.category !== 'all' && e.category !== opts.category) return false;
    if (opts.country && opts.country !== 'all' && !e.countries.includes(opts.country)) return false;
    if (opts.year != null && !exhibitInYear(e, opts.year)) return false;
    if (q) {
      const hay = `${e.name} ${e.description} ${(e.tags || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function randomExhibit(exhibits: Exhibit[], excludeIds: string[] = []): Exhibit | null {
  const pool = exhibits.filter((e) => !excludeIds.includes(e.id));
  if (!pool.length) return null;
  return pool[Math.floor(Math.random() * pool.length)]!;
}

export function assetUrl(imagePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  return `${base}${imagePath.replace(/^\//, '')}`;
}
