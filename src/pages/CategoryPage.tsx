import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCategory } from '../data/categories';
import { ExhibitCard } from '../components/ExhibitCard';
import { FilterBar } from '../components/FilterBar';
import { EXHIBITS } from '../hooks/useExhibits';
import { filterExhibits } from '../lib/filters';
import type { CategoryId, CountryId } from '../types/exhibit';

export function CategoryPage() {
  const { categoryId } = useParams();
  const meta = getCategory(categoryId || '');
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState<CountryId | 'all'>('all');
  const [compare, setCompare] = useState<CountryId | 'none'>('none');

  const items = useMemo(
    () =>
      filterExhibits(EXHIBITS, {
        category: (categoryId as CategoryId) || 'all',
        country,
        query,
      }),
    [categoryId, country, query],
  );

  const compareItems = useMemo(
    () =>
      compare === 'none'
        ? []
        : filterExhibits(EXHIBITS, {
            category: (categoryId as CategoryId) || 'all',
            country: compare,
            query,
          }),
    [categoryId, compare, query],
  );

  if (!meta) {
    return (
      <p>
        Category not found. <Link to="/">Back home</Link>
      </p>
    );
  }

  return (
    <div className="fade-in">
      <p>
        <Link to="/">← All categories</Link>
      </p>
      <h1 style={{ fontSize: 'clamp(2rem, 6vw, 3.2rem)', margin: '0.5rem 0' }}>{meta.name}</h1>
      <FilterBar
        query={query}
        onQuery={setQuery}
        category={(categoryId as CategoryId) || 'all'}
        onCategory={() => undefined}
        country={country}
        onCountry={setCountry}
        compareCountry={compare}
        onCompareCountry={setCompare}
      />
      <div className="grid-exhibits">
        {items.map((e) => (
          <ExhibitCard key={e.id} exhibit={e} />
        ))}
      </div>
      {compare !== 'none' ? (
        <section style={{ marginTop: '2rem' }}>
          <h2>Comparison region</h2>
          <p style={{ color: 'var(--ink-muted)' }}>
            Exhibits tagged for the comparison country/region within this category.
          </p>
          <div className="grid-exhibits">
            {compareItems.map((e) => (
              <ExhibitCard key={`c-${e.id}`} exhibit={e} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
