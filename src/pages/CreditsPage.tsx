import { Link } from 'react-router-dom';
import { EXHIBITS } from '../hooks/useExhibits';

export function CreditsPage() {
  return (
    <article className="fade-in">
      <h1>Credits & Licenses</h1>
      <p style={{ color: 'var(--ink-muted)', maxWidth: 720 }}>
        Exhibit photographs and illustrations come from Wikimedia Commons and other openly licensed
        sources. Share cards are only offered when the image license permits derivatives; attribution
        and ShareAlike terms are preserved on each card.
      </p>
      <p style={{ color: 'var(--ink-muted)', maxWidth: 720 }}>
        Homepage and navigation category covers are square crops of those same licensed exhibit
        photographs (not AI-generated). Attribution follows the source exhibit listed below.
      </p>
      <p>
        Virtual room scenes are original CSS illustrations and are labeled as such — they are not
        archival photographs.
      </p>
      <p style={{ color: 'var(--ink-muted)', maxWidth: 720 }}>
        The Name Map letter field is an original Three.js drawing for this museum. Plain Sight by Tonami
        Komuro is a visual reference only:{' '}
        <a href="https://motion-pieces.pages.dev/plain-sight/" target="_blank" rel="noreferrer">
          motion-pieces.pages.dev/plain-sight
        </a>
        . No Plain Sight source code is included; that work is published without a reuse license.
        Visit counts follow the public KeySpace 3D statistics pattern and the free Abacus counter.
        The 3D letters use Anton by Vernon Adams, licensed under the SIL Open Font License. The license text is included with the font files.
      </p>
      <div className="panel" style={{ padding: '1rem', marginTop: '1rem', overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--ink-muted)' }}>
              <th style={{ padding: '0.4rem' }}>Exhibit</th>
              <th style={{ padding: '0.4rem' }}>Author</th>
              <th style={{ padding: '0.4rem' }}>License</th>
              <th style={{ padding: '0.4rem' }}>Source</th>
            </tr>
          </thead>
          <tbody>
            {EXHIBITS.map((e) => (
              <tr key={e.id} style={{ borderTop: '1px solid var(--line)' }}>
                <td style={{ padding: '0.45rem' }}>
                  <Link to={`/exhibit/${e.slug}`}>{e.name}</Link>
                </td>
                <td style={{ padding: '0.45rem' }}>{e.imageAuthor}</td>
                <td style={{ padding: '0.45rem' }}>{e.imageLicense}</td>
                <td style={{ padding: '0.45rem' }}>
                  <a href={e.imageSourceUrl} target="_blank" rel="noreferrer">
                    Commons
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}
