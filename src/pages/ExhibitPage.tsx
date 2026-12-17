import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCategory } from '../data/categories';
import { getCountry } from '../data/countries';
import { ExhibitActions } from '../components/ExhibitActions';
import { ExhibitCard } from '../components/ExhibitCard';
import { useExhibit, EXHIBITS } from '../hooks/useExhibits';
import { assetUrl } from '../lib/filters';
import { pushRecent } from '../lib/storage';
import './ExhibitPage.css';

export function ExhibitPage() {
  const { slug } = useParams();
  const exhibit = useExhibit(slug);

  useEffect(() => {
    if (exhibit) pushRecent(exhibit.id);
  }, [exhibit]);

  if (!exhibit) {
    return (
      <p>
        Exhibit not found. <Link to="/">Explore the museum</Link>
      </p>
    );
  }

  const category = getCategory(exhibit.category);
  const related = (exhibit.relatedIds || [])
    .map((id) => EXHIBITS.find((e) => e.id === id))
    .filter(Boolean);

  return (
    <article className="exhibit fade-in">
      <p className="exhibit__crumb">
        <Link to={`/category/${exhibit.category}`}>{category?.name}</Link>
      </p>
      <div className="exhibit__layout">
        <div className="exhibit__media panel">
          <img src={assetUrl(exhibit.imagePath)} alt={exhibit.name} />
        </div>
        <div className="exhibit__info">
          <h1>{exhibit.name}</h1>
          <p className="exhibit__meta">
            Introduced {exhibit.introductionYear}
            <span aria-hidden> · </span>
            {exhibit.countries.map((c) => getCountry(c)?.name || c).join(', ')}
          </p>
          <p className="exhibit__desc">{exhibit.description}</p>
          <dl className="exhibit__credits">
            <div>
              <dt>Historical source</dt>
              <dd>
                <a href={exhibit.historicalSourceUrl} target="_blank" rel="noreferrer">
                  Verified reference
                </a>
              </dd>
            </div>
            <div>
              <dt>Image</dt>
              <dd>
                {exhibit.imageAuthor} · {exhibit.imageLicense} ·{' '}
                <a href={exhibit.imageSourceUrl} target="_blank" rel="noreferrer">
                  Source
                </a>
              </dd>
            </div>
          </dl>
          <ExhibitActions exhibit={exhibit} />
        </div>
      </div>
      {related.length ? (
        <section className="exhibit__related">
          <h2>Related</h2>
          <div className="grid-exhibits">
            {related.map((e) => e && <ExhibitCard key={e.id} exhibit={e} />)}
          </div>
        </section>
      ) : null}
    </article>
  );
}
