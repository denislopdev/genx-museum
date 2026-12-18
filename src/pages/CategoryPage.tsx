import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCategory } from '../data/categories';
import { CategoryPhotoNav } from '../components/CategoryPhotoNav';
import { ExhibitCard } from '../components/ExhibitCard';
import { FilterBar } from '../components/FilterBar';
import { EXHIBITS } from '../hooks/useExhibits';
import { assetUrl, filterExhibits } from '../lib/filters';
import type { CategoryId, CountryId } from '../types/exhibit';
import './CategoryPage.css';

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
    <div className="category-page fade-in">
      <p className="category-page__back">
        <Link to="/">← All photographs</Link>
      </p>

      <header className="category-page__hero">
        <div
          className="category-page__cover"
          style={{ background: meta.coverGradient }}
        >
          <img
            src={assetUrl(meta.coverImagePath)}
            alt=""
            width={640}
            height={640}
            decoding="async"
          />
        </div>
        <div className="category-page__intro">
          <h1>{meta.name}</h1>
          <p>{items.length} exhibits in this room</p>
          <CategoryPhotoNav
            mode="link"
            activeId={meta.id}
            size="md"
            label="Jump to another category"
          />
        </div>
      </header>

      <FilterBar
        query={query}
        onQuery={setQuery}
        category={(categoryId as CategoryId) || 'all'}
        onCategory={() => undefined}
        country={country}
        onCountry={setCountry}
        compareCountry={compare}
        onCompareCountry={setCompare}
        showCategoryPhotos={false}
      />
      <div className="grid-exhibits">
        {items.map((e) => (
          <ExhibitCard key={e.id} exhibit={e} />
        ))}
      </div>
      {compare !== 'none' ? (
        <section className="category-page__compare">
          <h2>Comparison region</h2>
          <p>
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
