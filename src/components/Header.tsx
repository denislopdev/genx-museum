import { NavLink, Link } from 'react-router-dom';
import { SITE_SUBTITLE, SITE_TITLE } from '../data/captions';
import './Header.css';

const links = [
  { to: '/', label: 'Explore', end: true },
  { to: '/timeline', label: 'Time Machine' },
  { to: '/memories', label: 'My Memories' },
  { to: '/remember', label: 'Remember' },
  { to: '/rooms', label: 'Rooms' },
];

export function Header() {
  return (
    <header className="site-header">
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
    </header>
  );
}
