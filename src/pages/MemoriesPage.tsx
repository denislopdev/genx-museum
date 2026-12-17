import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { toBlob } from 'html-to-image';
import { ExhibitCard } from '../components/ExhibitCard';
import { EXHIBITS } from '../hooks/useExhibits';
import { assetUrl } from '../lib/filters';
import { downloadBlob } from '../lib/share';
import { getMemories, removeMemory, type MemoryEntry } from '../lib/storage';
import { SITE_TITLE, SITE_URL } from '../data/captions';
import './MemoriesPage.css';

export function MemoriesPage() {
  const [memories, setMemories] = useState<MemoryEntry[]>(() => getMemories());
  const [filter, setFilter] = useState('');
  const collageRef = useRef<HTMLDivElement>(null);

  const exhibits = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return memories
      .map((m) => EXHIBITS.find((e) => e.id === m.exhibitId))
      .filter((e): e is NonNullable<typeof e> => Boolean(e))
      .filter((e) => !q || e.name.toLowerCase().includes(q));
  }, [memories, filter]);

  async function makeCollage() {
    if (!collageRef.current || !exhibits.length) return;
    const blob = await toBlob(collageRef.current, { pixelRatio: 2, cacheBust: true });
    if (blob) downloadBlob(blob, 'my-genx-memories.png');
  }

  return (
    <div className="memories fade-in">
      <h1>My Memories</h1>
      <p className="memories__lead">
        Personal collection stored only on this device ({memories.length} items). No community
        counts.
      </p>
      <div className="memories__toolbar">
        <input
          className="field"
          placeholder="Filter…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <button type="button" className="btn btn-primary" disabled={!exhibits.length} onClick={makeCollage}>
          Download collage
        </button>
      </div>

      {!exhibits.length ? (
        <p>
          No memories yet. Explore exhibits and tap <strong>I Had This!</strong>{' '}
          <Link to="/">Start exploring</Link>
        </p>
      ) : (
        <div className="grid-exhibits">
          {exhibits.map((e) => (
            <div key={e.id} className="memories__item">
              <ExhibitCard exhibit={e} />
              <button
                type="button"
                className="btn"
                onClick={() => setMemories(removeMemory(e.id))}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="collage-hidden" aria-hidden>
        <div ref={collageRef} className="collage">
          <div className="collage__title">{SITE_TITLE}</div>
          <div className="collage__grid">
            {exhibits.slice(0, 9).map((e) => (
              <img key={e.id} src={assetUrl(e.imagePath)} alt="" crossOrigin="anonymous" />
            ))}
          </div>
          <div className="collage__foot">My Memories · {SITE_URL.replace(/https?:\/\//, '')}</div>
        </div>
      </div>
    </div>
  );
}
