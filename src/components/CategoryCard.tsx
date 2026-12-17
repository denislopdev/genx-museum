import { Link } from 'react-router-dom';
import type { CategoryMeta } from '../types/exhibit';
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
    >
      <span className="cat-card__name">{category.name}</span>
      <span className="cat-card__count">{count} exhibits</span>
    </Link>
  );
}
