import { AUTHOR, SITE_SUBTITLE, SITE_TAGLINE, SITE_TITLE, SITE_URL } from '../data/captions';
import { EXHIBITS } from '../hooks/useExhibits';

export function AboutPage() {
  return (
    <article className="fade-in" style={{ maxWidth: 720 }}>
      <h1>{SITE_TITLE}</h1>
      <p style={{ color: 'var(--ink-muted)' }}>{SITE_SUBTITLE}</p>
      <p>{SITE_TAGLINE}</p>
      <p>
        An interactive nostalgia museum for Generation X childhood culture (roughly 1975–1995).
        Browse categories, pan the Name Map of verified object names, travel the Time Machine,
        collect personal memories on your device, and share licensed exhibit cards.
      </p>
      <p>
        Currently showing <strong>{EXHIBITS.length}</strong> verified exhibits with openly licensed
        images. Historical facts and regional tags are sourced from public references — nothing is
        fabricated to pad the collection.
      </p>
      <p>
        Created by {AUTHOR}. Site:{' '}
        <a href={SITE_URL} target="_blank" rel="noreferrer">
          {SITE_URL}
        </a>
      </p>
    </article>
  );
}
