import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExhibitPeek } from '../components/ExhibitPeek';
import { StatsPanel } from '../components/StatsPanel';
import { BUY_ME_A_COFFEE_URL } from '../data/support';
import { EXHIBITS } from '../hooks/useExhibits';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { LetterScene } from '../lib/letterScene';
import { findWordNear, letterAt, suggestWords, type FieldWord } from '../lib/nameMap';
import { startVisitTracking } from '../lib/visitStats';
import type { Exhibit } from '../types/exhibit';
import './NameMapPage.css';

const ITEMS = EXHIBITS.map((exhibit) => ({ id: exhibit.id, name: exhibit.name }));
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2.4;

type Camera = { x: number; y: number; zoom: number };

export function NameMapPage() {
  const reducedMotion = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<LetterScene | null>(null);
  const cameraRef = useRef<Camera>({ x: 8, y: 6, zoom: 1 });
  const liftRef = useRef(0);
  const foundRef = useRef<Set<string>>(new Set());
  const hoverRef = useRef<FieldWord | null>(null);
  const hoverColRef = useRef<number | null>(null);
  const dragRef = useRef({
    active: false,
    moved: false,
    lastX: 0,
    lastY: 0,
    pointerId: -1,
  });
  const pinchRef = useRef<{ dist: number; zoom: number } | null>(null);
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const lastTap = useRef<{ id: string; t: number } | null>(null);
  const lastPointerType = useRef('mouse');
  const lastTouchAt = useRef(0);
  const rafRef = useRef(0);

  const [camera, setCamera] = useState<Camera>({ x: 8, y: 6, zoom: 1 });
  const [viewport, setViewport] = useState({ width: 1200, height: 800 });
  const [query, setQuery] = useState('');
  const round = 1985;
  const [found, setFound] = useState<string[]>([]);
  const [hoverName, setHoverName] = useState<string | null>(null);
  const [peek, setPeek] = useState<Exhibit | null>(null);
  const [statsOpen, setStatsOpen] = useState(false);
  const [webgl, setWebgl] = useState(true);

  const suggestions = useMemo(() => suggestWords(ITEMS, round, 4), [round]);
  const exhibitById = useMemo(() => {
    const map = new Map<string, Exhibit>();
    for (const exhibit of EXHIBITS) map.set(exhibit.id, exhibit);
    return map;
  }, []);

  const applyCamera = useCallback((next: Camera) => {
    const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next.zoom));
    const cameraNext = { ...next, zoom };
    cameraRef.current = cameraNext;
    setCamera(cameraNext);
  }, []);

  const paint = useCallback(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    scene.render(cameraRef.current, hoverRef.current, liftRef.current, hoverColRef.current);
  }, []);

  useEffect(() => {
    document.body.classList.add('is-letter-wall');
    startVisitTracking();
    return () => document.body.classList.remove('is-letter-wall');
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      sceneRef.current = new LetterScene(canvas, ITEMS);
      setWebgl(true);
    } catch {
      sceneRef.current = null;
      setWebgl(false);
    }
    return () => {
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const rect = stage.getBoundingClientRect();
      const width = rect.width || 1200;
      const height = rect.height || 800;
      setViewport({ width, height });
      sceneRef.current?.resize(width, height);
      paint();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [paint]);

  useEffect(() => {
    sceneRef.current?.resize(viewport.width, viewport.height);
    paint();
  }, [camera, hoverName, paint, viewport.height, viewport.width]);

  const tickLift = useCallback(() => {
    const target = hoverRef.current ? 1 : 0;
    if (reducedMotion) {
      liftRef.current = target;
      paint();
      return;
    }
    const step = () => {
      const current = liftRef.current;
      const next = current + (target - current) * 0.2;
      liftRef.current = Math.abs(next - target) < 0.02 ? target : next;
      paint();
      if (liftRef.current !== target) rafRef.current = requestAnimationFrame(step);
      else rafRef.current = 0;
    };
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(step);
  }, [paint, reducedMotion]);

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const markFound = (word: FieldWord) => {
    if (!suggestions.some((item) => item.id === word.exhibitId)) return;
    if (foundRef.current.has(word.exhibitId)) return;
    foundRef.current.add(word.exhibitId);
    setFound([...foundRef.current]);
  };

  const wordAtPoint = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    const scene = sceneRef.current;
    if (!rect || !scene) return null;
    const cell = scene.pick(clientX, clientY, rect);
    if (!cell) return null;
    hoverColRef.current = cell.col;
    return letterAt(ITEMS, cell.col, cell.row).word;
  };

  const setHover = (word: FieldWord | null) => {
    const prev = hoverRef.current;
    if (prev?.exhibitId === word?.exhibitId && prev?.col === word?.col && prev?.row === word?.row) return;
    hoverRef.current = word;
    if (!word) hoverColRef.current = null;
    setHoverName(word?.name ?? null);
    if (word) markFound(word);
    tickLift();
  };

  const openPeek = (id: string) => {
    const exhibit = exhibitById.get(id);
    if (exhibit) setPeek(exhibit);
  };

  const coarse = () =>
    lastPointerType.current === 'touch' ||
    lastPointerType.current === 'pen' ||
    performance.now() - lastTouchAt.current < 800 ||
    window.matchMedia('(pointer: coarse)').matches;

  const activateWord = (word: FieldWord) => {
    if (dragRef.current.moved) return;
    const now = performance.now();
    const prior = lastTap.current;
    lastTap.current = { id: word.exhibitId, t: now };
    const already = hoverRef.current?.exhibitId === word.exhibitId;
    setHover(word);
    if (coarse() && (already || (prior && prior.id === word.exhibitId && now - prior.t < 700))) {
      openPeek(word.exhibitId);
      return;
    }
    if (prior && prior.id === word.exhibitId && now - prior.t < 400) openPeek(word.exhibitId);
  };

  const panToWord = (exhibitId: string) => {
    const cam = cameraRef.current;
    const hit = findWordNear(ITEMS, exhibitId, cam.x, cam.y);
    if (!hit) return;
    applyCamera({
      ...cam,
      x: hit.col + hit.letters.length / 2,
      y: hit.row + 0.5,
    });
    setHover(hit);
  };

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const cam = cameraRef.current;
      if (event.ctrlKey || event.metaKey || Math.abs(event.deltaY) > Math.abs(event.deltaX) * 1.4) {
        const factor = event.deltaY > 0 ? 0.92 : 1.08;
        applyCamera({ ...cam, zoom: cam.zoom * factor });
        return;
      }
      applyCamera({
        ...cam,
        x: cam.x + event.deltaX / 48,
        y: cam.y + event.deltaY / 48,
      });
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [applyCamera]);

  const foundCount = suggestions.filter((item) => found.includes(item.id)).length;

  return (
    <div className={`name-map${reducedMotion ? ' is-reduced' : ''}`}>
      <div className="name-map__chrome">
        <h1>Name Map</h1>
        <p className="sr-only">
          {EXHIBITS.length} names · find {foundCount}/{suggestions.length}
        </p>
        <Link className="sr-only" to="/">
          Museum
        </Link>
        <label className="sr-only">
          Find a name
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Find a name…"
          />
        </label>
      </div>

      <div className="name-map__hunt sr-only" aria-label="Suggested exhibit names to find">
        {suggestions.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.name}
            onClick={() => {
              if (hoverRef.current?.exhibitId === item.id || foundRef.current.has(item.id)) {
                openPeek(item.id);
                return;
              }
              panToWord(item.id);
              lastTap.current = { id: item.id, t: performance.now() };
            }}
            onDoubleClick={() => openPeek(item.id)}
          >
            {item.name}
          </button>
        ))}
      </div>

      <div
        ref={stageRef}
        className="name-map__stage"
        role="application"
        aria-label="Infinite letter field. Drag to pan, pinch or wheel to zoom. Find the hidden exhibit names."
        tabIndex={0}
        onKeyDown={(event) => {
          const cam = cameraRef.current;
          if (event.key === 'ArrowLeft') applyCamera({ ...cam, x: cam.x - 2 });
          else if (event.key === 'ArrowRight') applyCamera({ ...cam, x: cam.x + 2 });
          else if (event.key === 'ArrowUp') applyCamera({ ...cam, y: cam.y - 2 });
          else if (event.key === 'ArrowDown') applyCamera({ ...cam, y: cam.y + 2 });
          else if (event.key === '+' || event.key === '=') applyCamera({ ...cam, zoom: cam.zoom * 1.1 });
          else if (event.key === '-' || event.key === '_') applyCamera({ ...cam, zoom: cam.zoom / 1.1 });
          else return;
          event.preventDefault();
        }}
        onPointerDown={(event) => {
          if ((event.target as HTMLElement).closest('button, a, input')) return;
          pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
          if (event.pointerType === 'touch' || event.pointerType === 'pen') {
            lastPointerType.current = event.pointerType;
            lastTouchAt.current = performance.now();
          } else {
            lastPointerType.current = 'mouse';
          }
          if (pointersRef.current.size === 2) {
            const pts = [...pointersRef.current.values()];
            const dist = Math.hypot(pts[0]!.x - pts[1]!.x, pts[0]!.y - pts[1]!.y);
            pinchRef.current = { dist, zoom: cameraRef.current.zoom };
            dragRef.current.active = false;
            return;
          }
          dragRef.current = {
            active: true,
            moved: false,
            lastX: event.clientX,
            lastY: event.clientY,
            pointerId: event.pointerId,
          };
        }}
        onPointerMove={(event) => {
          if (pointersRef.current.has(event.pointerId)) {
            pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
          }
          if (pinchRef.current && pointersRef.current.size === 2) {
            const pts = [...pointersRef.current.values()];
            const dist = Math.hypot(pts[0]!.x - pts[1]!.x, pts[0]!.y - pts[1]!.y);
            if (pinchRef.current.dist > 0) {
              applyCamera({
                ...cameraRef.current,
                zoom: pinchRef.current.zoom * (dist / pinchRef.current.dist),
              });
            }
            return;
          }
          if (event.pointerType === 'mouse' && !dragRef.current.active) {
            setHover(wordAtPoint(event.clientX, event.clientY));
          }
          const drag = dragRef.current;
          if (!drag.active || drag.pointerId !== event.pointerId) return;
          const dx = event.clientX - drag.lastX;
          const dy = event.clientY - drag.lastY;
          if (!drag.moved && Math.hypot(dx, dy) > 6) {
            drag.moved = true;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          if (!drag.moved) return;
          const cam = cameraRef.current;
          applyCamera({
            ...cam,
            x: cam.x - dx / 42,
            y: cam.y + dy / 42,
          });
          drag.lastX = event.clientX;
          drag.lastY = event.clientY;
        }}
        onPointerUp={(event) => {
          if ((event.target as HTMLElement).closest('button, a, input')) return;
          pointersRef.current.delete(event.pointerId);
          if (pointersRef.current.size < 2) pinchRef.current = null;
          const drag = dragRef.current;
          if (drag.active && drag.pointerId === event.pointerId && !drag.moved) {
            const word = wordAtPoint(event.clientX, event.clientY);
            if (word) activateWord(word);
            else setHover(null);
          }
          if (drag.pointerId === event.pointerId) drag.active = false;
        }}
        onPointerCancel={(event) => {
          pointersRef.current.delete(event.pointerId);
          dragRef.current.active = false;
          pinchRef.current = null;
        }}
        onDoubleClick={(event) => {
          if ((event.target as HTMLElement).closest('button, a, input')) return;
          if (dragRef.current.moved) return;
          const word = wordAtPoint(event.clientX, event.clientY);
          if (word) openPeek(word.exhibitId);
        }}
      >
        <canvas ref={canvasRef} />
        {!webgl ? <p className="name-map__fallback">This letter field needs WebGL.</p> : null}
        {hoverName ? <p className="sr-only">{hoverName}</p> : null}
      </div>

      <div className="name-map__zoom sr-only">
        <button type="button" onClick={() => applyCamera({ ...cameraRef.current, zoom: cameraRef.current.zoom * 1.15 })}>
          Zoom in
        </button>
        <button type="button" onClick={() => applyCamera({ ...cameraRef.current, zoom: cameraRef.current.zoom / 1.15 })}>
          Zoom out
        </button>
      </div>

      <div className="name-map__dock">
        <button type="button" onClick={() => setStatsOpen(true)}>
          Статистика
        </button>
        <a href={BUY_ME_A_COFFEE_URL} target="_blank" rel="noreferrer">
          Buy me a coffee
        </a>
      </div>

      {peek ? <ExhibitPeek exhibit={peek} onClose={() => setPeek(null)} /> : null}
      {statsOpen ? <StatsPanel onClose={() => setStatsOpen(false)} /> : null}
    </div>
  );
}
