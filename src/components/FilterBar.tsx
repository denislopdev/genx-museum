import { COUNTRIES } from '../data/countries';
import { CategoryPhotoNav } from './CategoryPhotoNav';
import type { CategoryId, CountryId } from '../types/exhibit';
import './FilterBar.css';

type Props = {
  query: string;
  onQuery: (v: string) => void;
  category: CategoryId | 'all';
  onCategory: (v: CategoryId | 'all') => void;
  country: CountryId | 'all';
  onCountry: (v: CountryId | 'all') => void;
  compareCountry?: CountryId | 'none';
  onCompareCountry?: (v: CountryId | 'none') => void;
  /** When false, hide category photo strip (e.g. already on a category page) */
  showCategoryPhotos?: boolean;
};

export function FilterBar({
  query,
  onQuery,
  category,
  onCategory,
  country,
  onCountry,
  compareCountry,
  onCompareCountry,
  showCategoryPhotos = true,
}: Props) {
  return (
    <div className="filter-bar panel">
      <label className="filter-bar__search">
        <span className="sr-only">Search</span>
        <input
          className="field"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search memories…"
          type="search"
        />
      </label>
      {showCategoryPhotos ? (
        <div className="filter-bar__cats">
          <span className="filter-bar__label">Category</span>
          <CategoryPhotoNav
            mode="select"
            value={category}
            onSelect={onCategory}
            includeAll
            size="sm"
            label="Filter by category photo"
          />
        </div>
      ) : null}
      <label>
        <span>Country / region</span>
        <select
          className="field"
          value={country}
          onChange={(e) => onCountry(e.target.value as CountryId | 'all')}
        >
          <option value="all">All regions</option>
          {COUNTRIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      {onCompareCountry ? (
        <label>
          <span>Compare with</span>
          <select
            className="field"
            value={compareCountry || 'none'}
            onChange={(e) => onCompareCountry(e.target.value as CountryId | 'none')}
          >
            <option value="none">No comparison</option>
            {COUNTRIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      ) : null}
    </div>
  );
}
