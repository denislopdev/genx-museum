import { useState } from 'react';
import type { Exhibit } from '../types/exhibit';
import { addMemory, hasMemory, isFavorite, toggleFavorite } from '../lib/storage';
import { SharePanel } from './SharePanel';
import './ExhibitActions.css';

export function ExhibitActions({ exhibit }: { exhibit: Exhibit }) {
  const [had, setHad] = useState(() => hasMemory(exhibit.id));
  const [saved, setSaved] = useState(() => isFavorite(exhibit.id));
  const [shareOpen, setShareOpen] = useState(false);
  const [pulse, setPulse] = useState(false);

  return (
    <>
      <div className={`exhibit-actions ${pulse ? 'had-pulse' : ''}`}>
        <button
          type="button"
          className={`btn btn-primary ${had ? 'is-on' : ''}`}
          onClick={() => {
            addMemory(exhibit.id, true);
            setHad(true);
            setPulse(true);
            setTimeout(() => setPulse(false), 600);
            setShareOpen(true);
          }}
        >
          {had ? 'In My Memories' : 'I Had This!'}
        </button>
        <button
          type="button"
          className={`btn ${saved ? 'is-on' : ''}`}
          onClick={() => {
            const next = toggleFavorite(exhibit.id);
            setSaved(next.includes(exhibit.id));
          }}
        >
          {saved ? 'Saved' : 'Save'}
        </button>
        <button type="button" className="btn" onClick={() => setShareOpen(true)}>
          Share
        </button>
      </div>
      <SharePanel exhibit={exhibit} open={shareOpen} onClose={() => setShareOpen(false)} />
    </>
  );
}
