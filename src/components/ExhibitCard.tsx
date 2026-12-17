import { Link } from 'react-router-dom';
import type { Exhibit } from '../types/exhibit';
import { assetUrl } from '../lib/filters';
import './ExhibitCard.css';

export function ExhibitCard({ exhibit, yearHint }: { exhibit: Exhibit; yearHint?: number }) {
  return (
    <Link to={`/exhibit/${exhibit.slug}`} className="ex-card fade-in">
      <div className="ex-card__media">
        <img
          src={assetUrl(exhibit.imagePath)}
          alt={exhibit.name}
          loading="lazy"
          width={400}
          height={400}
        />
      </div>
      <div className="ex-card__body">
        <h3 className="ex-card__name">{exhibit.name}</h3>
        <p className="ex-card__meta">
          {yearHint ?? exhibit.introductionYear}
          {yearHint && yearHint !== exhibit.introductionYear ? ' · still around' : ' · introduced'}
        </p>
      </div>
    </Link>
  );
}
