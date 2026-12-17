import type { CountryMeta } from '../types/exhibit';

export const COUNTRIES: CountryMeta[] = [
  { id: 'worldwide', name: 'Worldwide' },
  { id: 'united-states', name: 'United States' },
  { id: 'canada', name: 'Canada' },
  {
    id: 'ussr',
    name: 'USSR & former Soviet regions',
    historicalNote: 'Includes the Soviet Union (to 1991) and successor regions where noted.',
  },
  { id: 'israel', name: 'Israel' },
  { id: 'germany', name: 'Germany' },
  { id: 'united-kingdom', name: 'United Kingdom' },
  { id: 'france', name: 'France' },
  { id: 'japan', name: 'Japan' },
  { id: 'other', name: 'Other' },
];

export function getCountry(id: string): CountryMeta | undefined {
  return COUNTRIES.find((c) => c.id === id);
}
