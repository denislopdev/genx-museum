import { Link } from 'react-router-dom';
import type { CategoryMeta } from '../types/exhibit';
import { assetUrl } from '../lib/filters';
import './CategoryCard.css';

export function CategoryCard({
  category,
  count,
}: {
  category: CategoryMeta;
  count: number;
}) {
  return (
    <Link
      to={`/category/${category.id}`}
      className="cat-card"
      style={{ background: category.coverGradient }}
      aria-label={`${category.name}, ${count} exhibits`}
    >
      <img
        className="cat-card__photo"
        src={assetUrl(category.coverImagePath)}
        alt=""
        loading="lazy"
        width={640}
        height={640}
        decoding="async"
      />
      <span className="cat-card__veil" aria-hidden="true" />
      <span className="cat-card__name">{category.name}</span>
      <span className="cat-card__count">{count}</span>
    </Link>
  );
}
