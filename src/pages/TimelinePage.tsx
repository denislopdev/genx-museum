import { useMemo, useState } from 'react';
import { TimelineControls } from '../components/TimelineControls';
import { ExhibitCard } from '../components/ExhibitCard';
import { FilterBar } from '../components/FilterBar';
import { EXHIBITS } from '../hooks/useExhibits';
import { filterExhibits } from '../lib/filters';
import { setPreferredDecade } from '../lib/storage';
import type { CategoryId, CountryId } from '../types/exhibit';

export function TimelinePage() {
  const [year, setYear] = useState(1985);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryId | 'all'>('all');
  const [country, setCountry] = useState<CountryId | 'all'>('all');

  const items = useMemo(
    () => filterExhibits(EXHIBITS, { year, query, category, country }),
    [year, query, category, country],
  );

  const introduced = items.filter((e) => e.introductionYear === year);
  const stillAround = items.filter((e) => e.introductionYear !== year);

  return (
    <div className="fade-in">
      <h1 style={{ fontSize: 'clamp(2rem, 6vw, 3rem)', marginBottom: '0.75rem' }}>Time Machine</h1>
      <p style={{ color: 'var(--ink-muted)', marginTop: 0 }}>
        Objects appear from their introduction year and remain through years of common use. Regional
        tags reflect documented presence — not invented popularity rankings.
      </p>
      <TimelineControls
        year={year}
        onChange={(y) => {
          setYear(y);
          setPreferredDecade(y);
        }}
      />
      <FilterBar
        query={query}
        onQuery={setQuery}
        category={category}
        onCategory={setCategory}
        country={country}
        onCountry={setCountry}
      />
      <p style={{ color: 'var(--ink-muted)' }}>{items.length} objects in {year}</p>
      {introduced.length ? (
        <section style={{ marginBottom: '1.5rem' }}>
          <h2>Introduced in {year}</h2>
          <div className="grid-exhibits">
            {introduced.map((e) => (
              <ExhibitCard key={e.id} exhibit={e} yearHint={year} />
            ))}
          </div>
        </section>
      ) : null}
      <section>
        <h2>Still part of childhood culture</h2>
        <div className="grid-exhibits">
          {stillAround.map((e) => (
            <ExhibitCard key={e.id} exhibit={e} yearHint={year} />
          ))}
        </div>
      </section>
    </div>
  );
}
