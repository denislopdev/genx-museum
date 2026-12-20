import { useEffect, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getCategory } from '../data/categories';
import { assetUrl } from '../lib/filters';
import type { Exhibit } from '../types/exhibit';
import './ExhibitPeek.css';

type Props = {
  exhibit: Exhibit;
  onClose: () => void;
};

export function ExhibitPeek({ exhibit, onClose }: Props) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const category = getCategory(exhibit.category);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previous?.focus();
    };
  }, [onClose]);

  return (
    <div className="peek-backdrop" onClick={onClose}>
      <div
        className="peek panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <button ref={closeRef} type="button" className="peek__close" onClick={onClose} aria-label="Close">
          ×
        </button>
        <img
          className="peek__photo"
          src={assetUrl(exhibit.imagePath)}
          alt={exhibit.name}
          width={800}
          height={600}
        />
        <div className="peek__body">
          <h2 id={titleId}>{exhibit.name}</h2>
          <p className="peek__meta">
            Introduced {exhibit.introductionYear}
            {category ? ` · ${category.name}` : ''}
          </p>
          <p className="peek__desc">{exhibit.description}</p>
          <p className="peek__credit">
            Photo: {exhibit.imageAuthor} · {exhibit.imageLicense}
          </p>
          <div className="peek__actions">
            <Link className="btn btn-primary" to={`/exhibit/${exhibit.slug}`}>
              Open exhibit
            </Link>
            <button type="button" className="btn" onClick={onClose}>
              Keep browsing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
