import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ExhibitPeek } from '../components/ExhibitPeek';
import { EXHIBITS } from '../hooks/useExhibits';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { layoutNameMap, nameMatchesQuery, wrapOffset } from '../lib/nameMap';
import type { Exhibit } from '../types/exhibit';
import './NameMapPage.css';

const COPIES = 3;
const DRAG_THRESHOLD = 7;

function rowsForViewport(width: number, height: number): number {
  const byHeight = Math.max(8, Math.round(height / 52));
  if (width < 520) return Math.max(12, byHeight);
  if (width < 900) return Math.max(10, byHeight);
  return Math.min(14, Math.max(9, byHeight));
}

export function NameMapPage() {
  const reducedMotion = usePrefersReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const lastPointerType = useRef<string>('mouse');
  const lastTouchAt = useRef(0);
  const lastTap = useRef<{ id: string; t: number } | null>(null);
  const lastHandledClick = useRef<{ id: string; t: number } | null>(null);
  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    lastX: 0,
    lastT: 0,
    pointerId: -1,
  });
  const rafRef = useRef(0);

  const [viewport, setViewport] = useState({ width: 1100, height: 640 });
  const [offset, setOffset] = useState(0);
  const [query, setQuery] = useState('');
  const [litId, setLitId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [peek, setPeek] = useState<Exhibit | null>(null);
  const [panning, setPanning] = useState(false);

  const layout = useMemo(
    () =>
      layoutNameMap(
        EXHIBITS.map((e) => ({ id: e.id, name: e.name })),
        {
          rows: rowsForViewport(viewport.width, viewport.height),
          seed: 1985,
          minWidth: Math.max(1600, viewport.width * 1.8),
          targetHeight: Math.max(420, viewport.height),
        },
      ),
    [viewport.height, viewport.width],
  );

  const matchCount = useMemo(
    () => EXHIBITS.filter((e) => nameMatchesQuery(e.name, query)).length,
    [query],
  );

  const exhibitById = useMemo(() => {
    const map = new Map<string, Exhibit>();
    for (const exhibit of EXHIBITS) map.set(exhibit.id, exhibit);
    return map;
  }, []);

  const applyOffset = useCallback((next: number) => {
    offsetRef.current = next;
    setOffset(next);
  }, []);

  const stopInertia = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    velocityRef.current = 0;
  }, []);

  const startInertia = useCallback(() => {
    if (reducedMotion) {
      velocityRef.current = 0;
      return;
    }
    const tick = () => {
      const velocity = velocityRef.current;
      if (Math.abs(velocity) < 0.15) {
        rafRef.current = 0;
        velocityRef.current = 0;
        return;
      }
      applyOffset(offsetRef.current + velocity);
      velocityRef.current *= 0.94;
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [applyOffset, reducedMotion]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const rect = stage.getBoundingClientRect();
      setViewport({ width: rect.width || 1100, height: rect.height || 640 });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => stopInertia(), [stopInertia]);

  const panBy = useCallback(
    (delta: number) => {
      stopInertia();
      applyOffset(offsetRef.current + delta);
    },
    [applyOffset, stopInertia],
  );

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      panBy(delta);
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [panBy]);

  const openPeek = (id: string) => {
    const exhibit = exhibitById.get(id);
    if (exhibit) setPeek(exhibit);
  };

  const coarsePointer = () =>
    lastPointerType.current === 'touch' ||
    lastPointerType.current === 'pen' ||
    performance.now() - lastTouchAt.current < 800 ||
    window.matchMedia('(pointer: coarse)').matches;

  const activateName = (id: string) => {
    if (dragRef.current.moved) return;
    const now = performance.now();
    const handled = lastHandledClick.current;
    if (handled && handled.id === id && now - handled.t < 45) return;
    lastHandledClick.current = { id, t: now };
    const prior = lastTap.current;
    lastTap.current = { id, t: now };
    if (coarsePointer()) {
      if (selectedId === id || (prior && prior.id === id && now - prior.t < 450)) {
        openPeek(id);
        return;
      }
      setSelectedId(id);
      setLitId(id);
      return;
    }
    if (prior && prior.id === id && now - prior.t < 400) {
      openPeek(id);
      return;
    }
    setLitId(id);
  };

  const wrapped = wrapOffset(offset, layout.width);

  return (
    <div className="name-map fade-in">
      <div className="name-map__bar">
        <div className="name-map__intro">
          <h1>Name Map</h1>
          <p>
            {EXHIBITS.length} verified objects, written as names. Hover or tap a word to lift it.
            Double-click, or tap the same name again, to open a short exhibit card.
          </p>
        </div>
        <div className="name-map__tools">
          <label className="name-map__search">
            <span className="sr-only">Find a name</span>
            <input
              className="field"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a name…"
            />
          </label>
          <button
            type="button"
            className="btn"
            onClick={() => panBy(-Math.max(220, viewport.width * 0.45))}
          >
            Pan left
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => panBy(Math.max(220, viewport.width * 0.45))}
          >
            Pan right
          </button>
          <span className="name-map__count">
            {query.trim() ? `${matchCount} matching` : `${EXHIBITS.length} names`}
          </span>
        </div>
      </div>

      <div
        ref={stageRef}
        className={`name-map__stage${panning ? ' is-panning' : ''}`}
        role="application"
        aria-label="Infinite name map. Drag, swipe, or use Pan left and Pan right. Arrow keys also pan."
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') {
            event.preventDefault();
            panBy(-80);
          } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            panBy(80);
          }
        }}
        onPointerDown={(event) => {
          if (event.button !== 0 && event.pointerType === 'mouse') return;
          if (event.pointerType === 'touch' || event.pointerType === 'pen') {
            lastPointerType.current = event.pointerType;
            lastTouchAt.current = performance.now();
          } else if (performance.now() - lastTouchAt.current > 700) {
            lastPointerType.current = event.pointerType || 'mouse';
          }
          stopInertia();
          dragRef.current = {
            active: true,
            moved: false,
            startX: event.clientX,
            lastX: event.clientX,
            lastT: event.timeStamp,
            pointerId: event.pointerId,
          };
        }}
        onPointerMove={(event) => {
          const drag = dragRef.current;
          if (!drag.active || drag.pointerId !== event.pointerId) return;
          const dx = event.clientX - drag.startX;
          if (!drag.moved && Math.abs(dx) > DRAG_THRESHOLD) {
            drag.moved = true;
            setPanning(true);
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          if (!drag.moved) return;
          const step = event.clientX - drag.lastX;
          const dt = Math.max(8, event.timeStamp - drag.lastT);
          velocityRef.current = (-step / dt) * 16;
          drag.lastX = event.clientX;
          drag.lastT = event.timeStamp;
          applyOffset(offsetRef.current - step);
        }}
        onPointerUp={(event) => {
          const drag = dragRef.current;
          if (!drag.active || drag.pointerId !== event.pointerId) return;
          drag.active = false;
          setPanning(false);
          if (drag.moved) startInertia();
        }}
        onPointerCancel={() => {
          dragRef.current.active = false;
          setPanning(false);
        }}
      >
        <div
          className="name-map__track"
          style={{ transform: `translate3d(${-wrapped - layout.width}px, 0, 0)` }}
        >
          {Array.from({ length: COPIES }, (_, copy) => (
            <div
              key={copy}
              className="name-map__strip"
              style={{ width: layout.width, height: layout.height }}
              aria-hidden={copy !== 1}
            >
              {layout.placements.map((place) => {
                const matches = nameMatchesQuery(place.name, query);
                const lit = litId === place.id || selectedId === place.id;
                return (
                  <button
                    key={`${copy}-${place.id}`}
                    type="button"
                    className={[
                      'name-word',
                      place.font === 'type' ? 'is-type' : '',
                      lit ? 'is-lit' : '',
                      query.trim() && !matches ? 'is-dim' : '',
                      query.trim() && matches ? 'is-match' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    style={{
                      left: place.x,
                      top: place.y,
                      fontSize: `${place.size}px`,
                    }}
                    tabIndex={copy === 1 ? 0 : -1}
                    aria-label={place.name}
                    onPointerEnter={(event) => {
                      if (event.pointerType === 'mouse' && performance.now() - lastTouchAt.current > 700) {
                        setLitId(place.id);
                      }
                    }}
                    onFocus={() => {
                      setLitId(place.id);
                    }}
                    onClick={(event) => {
                      event.preventDefault();
                      activateName(place.id);
                    }}
                    onDoubleClick={(event) => {
                      event.preventDefault();
                      if (dragRef.current.moved) return;
                      openPeek(place.id);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        openPeek(place.id);
                      }
                    }}
                  >
                    <span className="name-word__label">{place.name}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <div className="name-map__fade name-map__fade--left" />
        <div className="name-map__fade name-map__fade--right" />
      </div>

      <p className="name-map__hint">
        Drag or swipe to pan without end. Wheel and arrow keys also move the field. Keyboard: focus a
        name, then press Enter to open its card.
      </p>

      {peek ? <ExhibitPeek exhibit={peek} onClose={() => setPeek(null)} /> : null}
    </div>
  );
}
