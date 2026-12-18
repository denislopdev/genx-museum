import { Link } from 'react-router-dom';
import { CATEGORIES } from '../data/categories';
import { assetUrl } from '../lib/filters';
import type { CategoryId } from '../types/exhibit';
import './CategoryPhotoNav.css';

type LinkMode = {
  mode?: 'link';
  activeId?: CategoryId | 'all';
  includeAll?: boolean;
};

type SelectMode = {
  mode: 'select';
  value: CategoryId | 'all';
  onSelect: (id: CategoryId | 'all') => void;
  includeAll?: boolean;
};

type Props = (LinkMode | SelectMode) & {
  label?: string;
  size?: 'sm' | 'md';
  className?: string;
};

export function CategoryPhotoNav(props: Props) {
  const includeAll = props.includeAll ?? props.mode === 'select';
  const size = props.size ?? 'sm';
  const label = props.label ?? 'Browse categories';
  const activeId =
    props.mode === 'select' ? props.value : (props.activeId ?? undefined);

  const items: Array<{ id: CategoryId | 'all'; name: string; cover?: string }> = [
    ...(includeAll
      ? [{ id: 'all' as const, name: 'All', cover: undefined }]
      : []),
    ...CATEGORIES.map((c) => ({
      id: c.id as CategoryId | 'all',
      name: c.shortLabel,
      cover: c.coverImagePath,
    })),
  ];

  return (
    <nav
      className={`cat-photo-nav cat-photo-nav--${size}${props.className ? ` ${props.className}` : ''}`}
      aria-label={label}
    >
      <div className="cat-photo-nav__track" role="list">
        {items.map((item) => {
          const isActive = activeId === item.id;
          const className = `cat-photo-nav__item${isActive ? ' is-active' : ''}${
            item.id === 'all' ? ' cat-photo-nav__item--all' : ''
          }`;

          const media = item.cover ? (
            <img
              src={assetUrl(item.cover)}
              alt=""
              loading="lazy"
              width={96}
              height={96}
              decoding="async"
            />
          ) : (
            <span className="cat-photo-nav__all-mark" aria-hidden="true">
              ∗
            </span>
          );

          const caption = <span className="cat-photo-nav__caption">{item.name}</span>;

          if (props.mode === 'select') {
            return (
              <button
                key={item.id}
                type="button"
                role="listitem"
                className={className}
                aria-pressed={isActive}
                aria-label={item.id === 'all' ? 'All categories' : item.name}
                onClick={() => props.onSelect(item.id)}
              >
                <span className="cat-photo-nav__frame">{media}</span>
                {caption}
              </button>
            );
          }

          const to = item.id === 'all' ? '/' : `/category/${item.id}`;
          return (
            <Link
              key={item.id}
              to={to}
              role="listitem"
              className={className}
              aria-current={isActive ? 'page' : undefined}
              aria-label={item.id === 'all' ? 'All categories' : item.name}
            >
              <span className="cat-photo-nav__frame">{media}</span>
              {caption}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
