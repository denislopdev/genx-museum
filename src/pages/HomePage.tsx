import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../data/categories';
import { SITE_TAGLINE, SITE_TITLE } from '../data/captions';
import { CategoryCard } from '../components/CategoryCard';
import { ExhibitCard } from '../components/ExhibitCard';
import { FilterBar } from '../components/FilterBar';
import { EXHIBITS } from '../hooks/useExhibits';
import { filterExhibits, randomExhibit } from '../lib/filters';
import { getFavorites, getPreferredDecade, getRecentlyViewed } from '../lib/storage';
import type { CategoryId, CountryId } from '../types/exhibit';
import './HomePage.css';

export function HomePage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryId | 'all'>('all');
  const [country, setCountry] = useState<CountryId | 'all'>('all');
  const [randomId, setRandomId] = useState(() => randomExhibit(EXHIBITS)?.id);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of EXHIBITS) map.set(e.category, (map.get(e.category) || 0) + 1);
    return map;
  }, []);

  const filtered = useMemo(
    () => filterExhibits(EXHIBITS, { query, category, country }),
    [query, category, country],
  );

  const recent = getRecentlyViewed()
    .map((id) => EXHIBITS.find((e) => e.id === id))
    .filter(Boolean)
    .slice(0, 6);
  const favorites = getFavorites()
    .map((id) => EXHIBITS.find((e) => e.id === id))
    .filter(Boolean)
    .slice(0, 6);
  const decade = getPreferredDecade();
  const decadeItems = decade
    ? filterExhibits(EXHIBITS, { year: decade }).slice(0, 6)
    : filterExhibits(EXHIBITS, { year: 1985 }).slice(0, 6);
  const random = EXHIBITS.find((e) => e.id === randomId);

  return (
    <div className="home fade-in">
      <section className="hero">
        <h1 className="hero__title">{SITE_TITLE}</h1>
        <p className="hero__tag">{SITE_TAGLINE}</p>
        <div className="hero__cta">
          <Link className="btn btn-primary" to="/timeline">
            Open Time Machine
          </Link>
          <Link className="btn" to="/names">
            Browse the Name Map
          </Link>
          <Link className="btn" to="/remember">
            Remember Your Childhood
          </Link>
          <button
            type="button"
            className="btn"
            onClick={() => setRandomId(randomExhibit(EXHIBITS, randomId ? [randomId] : [])?.id)}
          >
            Random memory
          </button>
        </div>
        {random ? (
          <p className="hero__random">
            Random pick:{' '}
            <Link to={`/exhibit/${random.slug}`}>{random.name}</Link>
          </p>
        ) : null}
      </section>

      <section className="home-categories">
        <div className="section-head">
          <h2>Browse the photographs</h2>
          <p>{EXHIBITS.length} verified exhibits · {CATEGORIES.length} rooms</p>
        </div>
        <div className="grid-cats">
          {CATEGORIES.map((c) => (
            <CategoryCard key={c.id} category={c} count={counts.get(c.id) || 0} />
          ))}
        </div>
      </section>

      <section className="home-discovery">
        <div className="section-head">
          <h2>Discover</h2>
          <p>Search, filter by photo, and revisit</p>
        </div>
        <FilterBar
          query={query}
          onQuery={setQuery}
          category={category}
          onCategory={setCategory}
          country={country}
          onCountry={setCountry}
        />
        {(query || category !== 'all' || country !== 'all') && (
          <div className="grid-exhibits">
            {filtered.slice(0, 24).map((e) => (
              <ExhibitCard key={e.id} exhibit={e} />
            ))}
          </div>
        )}
        {query || category !== 'all' || country !== 'all' ? (
          <p className="muted">{filtered.length} matches</p>
        ) : null}
      </section>

      <section>
        <div className="section-head">
          <h2>Explore my decade</h2>
          <p>{decade ? `Around ${decade}` : 'A mid-1980s starting point — set yours in Time Machine'}</p>
        </div>
        <div className="grid-exhibits">
          {decadeItems.map((e) => e && <ExhibitCard key={e.id} exhibit={e} />)}
        </div>
      </section>

      {recent.length ? (
        <section>
          <div className="section-head">
            <h2>Recently viewed</h2>
          </div>
          <div className="grid-exhibits">
            {recent.map((e) => e && <ExhibitCard key={e.id} exhibit={e} />)}
          </div>
        </section>
      ) : null}

      {favorites.length ? (
        <section>
          <div className="section-head">
            <h2>Favorites</h2>
          </div>
          <div className="grid-exhibits">
            {favorites.map((e) => e && <ExhibitCard key={e.id} exhibit={e} />)}
          </div>
        </section>
      ) : null}
    </div>
  );
}
