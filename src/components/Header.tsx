import { NavLink, Link, useLocation } from 'react-router-dom';
import { SITE_SUBTITLE, SITE_TITLE } from '../data/captions';
import { CategoryPhotoNav } from './CategoryPhotoNav';
import type { CategoryId } from '../types/exhibit';
import './Header.css';

const links = [
  { to: '/', label: 'Explore', end: true },
  { to: '/names', label: 'Names' },
  { to: '/timeline', label: 'Time Machine' },
  { to: '/memories', label: 'My Memories' },
  { to: '/remember', label: 'Remember' },
  { to: '/rooms', label: 'Rooms' },
];

function activeCategoryFromPath(pathname: string): CategoryId | undefined {
  const match = pathname.match(/^\/category\/([^/]+)\/?$/);
  return match?.[1] as CategoryId | undefined;
}

export function Header() {
  const location = useLocation();
  const activeCategory = activeCategoryFromPath(location.pathname);
  const compact = location.pathname === '/names' || location.pathname === '/names/';

  return (
    <header className={compact ? 'site-header site-header--compact' : 'site-header'}>
      <div className="site-header__inner">
        <Link to="/" className="brand" aria-label={`${SITE_TITLE} home`}>
          <span className="brand__title">{SITE_TITLE}</span>
          <span className="brand__sub">{SITE_SUBTITLE}</span>
        </Link>
        <nav className="site-nav" aria-label="Primary">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) => (isActive ? 'site-nav__link is-active' : 'site-nav__link')}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>
      {compact ? null : (
        <div className="site-header__photos">
          <CategoryPhotoNav
            mode="link"
            activeId={activeCategory}
            size="sm"
            label="Browse museum categories as photos"
          />
        </div>
      )}
    </header>
  );
}
