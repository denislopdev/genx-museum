import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ROOMS } from '../data/rooms';
import { getExhibitById } from '../hooks/useExhibits';
import './RoomsPage.css';

export function RoomsPage() {
  const { roomId } = useParams();
  const room = ROOMS.find((r) => r.id === roomId) || ROOMS[0]!;
  const [active, setActive] = useState<string | null>(null);
  const hotspot = useMemo(
    () => room.hotspots.find((h) => h.id === active) || null,
    [active, room],
  );
  const exhibit = hotspot ? getExhibitById(hotspot.exhibitId) : undefined;

  return (
    <div className="rooms fade-in">
      <h1>Virtual Rooms</h1>
      <p className="rooms__lead">Click hotspots to open exhibits. Scene art is original CSS — clearly labeled.</p>
      <div className="rooms__tabs">
        {ROOMS.map((r) => (
          <Link
            key={r.id}
            to={`/rooms/${r.id}`}
            className={r.id === room.id ? 'btn btn-primary' : 'btn'}
            onClick={() => setActive(null)}
          >
            {r.name}
          </Link>
        ))}
      </div>
      <div className="room-scene panel" style={{ background: room.gradient }}>
        <div className="room-scene__decor" aria-hidden />
        {room.hotspots.map((h) => (
          <button
            key={h.id}
            type="button"
            className={`room-hotspot ${active === h.id ? 'is-active' : ''}`}
            style={{ left: `${h.x}%`, top: `${h.y}%` }}
            onClick={() => setActive(h.id)}
            aria-label={h.label}
          >
            <span>{h.label}</span>
          </button>
        ))}
        <p className="room-scene__note">{room.artNote}</p>
      </div>
      <div className="room-detail panel">
        <h2>{room.name}</h2>
        <p>{room.description}</p>
        {exhibit ? (
          <p>
            Selected: <Link to={`/exhibit/${exhibit.slug}`}>{exhibit.name}</Link>
          </p>
        ) : (
          <p className="rooms__lead">Tap a glowing hotspot to explore an exhibit.</p>
        )}
      </div>
    </div>
  );
}
