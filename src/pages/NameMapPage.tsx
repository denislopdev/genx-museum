import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExhibitPeek } from '../components/ExhibitPeek';
import { StatsPanel } from '../components/StatsPanel';
import { BUY_ME_A_COFFEE_URL } from '../data/support';
import { EXHIBITS } from '../hooks/useExhibits';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  findWordNear,
  letterAt,
  nameMatchesQuery,
  suggestWords,
  toneFor,
  type FieldWord,
} from '../lib/nameMap';
import { startVisitTracking } from '../lib/visitStats';
import type { Exhibit } from '../types/exhibit';
import './NameMapPage.css';

const ITEMS = EXHIBITS.map((exhibit) => ({ id: exhibit.id, name: exhibit.name }));
const MIN_ZOOM = 0.55;
const MAX_ZOOM = 2.2;

type Camera = { x: number; y: number; zoom: number };

const TILT = 0.7;
const SKEW = 0.46;

function cellSize(width: number) {
  return width < 720 ? Math.max(22, Math.round(width / 15)) : Math.max(38, Math.round(width / 28));
}

export function NameMapPage() {
  const reducedMotion = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<Camera>({ x: 8, y: 6, zoom: 1 });
  const liftRef = useRef(0);
  const foundRef = useRef<Set<string>>(new Set());
  const hoverRef = useRef<FieldWord | null>(null);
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
  const [round, setRound] = useState(1985);
  const [found, setFound] = useState<string[]>([]);
  const [hoverName, setHoverName] = useState<string | null>(null);
  const [peek, setPeek] = useState<Exhibit | null>(null);
  const [statsOpen, setStatsOpen] = useState(false);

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

  useEffect(() => {
    document.body.classList.add('is-letter-wall');
    startVisitTracking();
    return () => document.body.classList.remove('is-letter-wall');
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const rect = stage.getBoundingClientRect();
      setViewport({ width: rect.width || 1200, height: rect.height || 800 });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const project = useCallback(
    (col: number, row: number, cam: Camera) => {
      const size = cellSize(viewport.width) * cam.zoom;
      return {
        x: viewport.width * 0.42 + (col - cam.x) * size + (row - cam.y) * size * SKEW,
        y: viewport.height * 0.66 + (row - cam.y) * size * TILT,
        size,
      };
    },
    [viewport.height, viewport.width],
  );

  const unproject = useCallback(
    (sx: number, sy: number, cam: Camera) => {
      const size = cellSize(viewport.width) * cam.zoom;
      const row = cam.y + (sy - viewport.height * 0.66) / (size * TILT);
      const col = cam.x + (sx - viewport.width * 0.42 - (row - cam.y) * size * SKEW) / size;
      return { col, row };
    },
    [viewport.height, viewport.width],
  );

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = viewport.width;
    const height = viewport.height;
    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#e4ddd3';
    ctx.fillRect(0, 0, width, height);

    const cam = cameraRef.current;
    const corners = [
      unproject(0, 0, cam),
      unproject(width, 0, cam),
      unproject(0, height, cam),
      unproject(width, height, cam),
    ];
    const minCol = Math.floor(Math.min(...corners.map((c) => c.col))) - 2;
    const maxCol = Math.ceil(Math.max(...corners.map((c) => c.col))) + 2;
    const minRow = Math.floor(Math.min(...corners.map((c) => c.row))) - 2;
    const maxRow = Math.ceil(Math.max(...corners.map((c) => c.row))) + 3;
    const hover = hoverRef.current;
    const lift = reducedMotion ? (hover ? 1 : 0) : liftRef.current;
    const queryOn = query.trim().length > 0;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `400 ${Math.max(14, cellSize(viewport.width) * cam.zoom * 0.96)}px "Archivo Black", "Arial Black", sans-serif`;

    for (let row = minRow; row <= maxRow; row += 1) {
      for (let col = minCol; col <= maxCol; col += 1) {
        const cell = letterAt(ITEMS, col, row);
        const point = project(col + 0.5, row + 0.5, cam);
        if (point.x < -40 || point.y < -40 || point.x > width + 40 || point.y > height + 40) continue;
        const inHover =
          hover &&
          cell.word &&
          cell.word.exhibitId === hover.exhibitId &&
          cell.word.col === hover.col &&
          cell.word.row === hover.row;
        if (inHover && lift > 0.15) continue;
        const matches = cell.word ? nameMatchesQuery(cell.word.name, query) : !queryOn;
        const fade = Math.min(1, Math.max(0.28, 1.15 - (point.y / height) * 0.15 - (point.x / width) * 0.18));
        ctx.globalAlpha = queryOn && !matches ? 0.22 : fade;
        const depth = Math.max(3, point.size * 0.16);
        for (let step = 4; step >= 1; step -= 1) {
          ctx.fillStyle = step > 2 ? '#c4bbae' : '#d8cfc3';
          ctx.fillText(cell.letter, point.x + step * 0.7, point.y + step * depth * 0.28);
        }
        ctx.fillStyle = queryOn && matches && cell.word ? '#4e4942' : '#f3eee6';
        ctx.fillText(cell.letter, point.x, point.y);
      }
    }
    ctx.globalAlpha = 1;

    if (hover && lift > 0) {
      const tone = toneFor(hover.exhibitId);
      const rise = (reducedMotion ? 8 : 46) * lift * cam.zoom;
      ctx.font = `400 ${Math.max(16, cellSize(viewport.width) * cam.zoom * 1.05)}px "Archivo Black", "Arial Black", sans-serif`;
      for (let i = 0; i < hover.letters.length; i += 1) {
        const point = project(hover.col + i + 0.5, hover.row + 0.5, cam);
        const letter = hover.letters[i]!;
        ctx.fillStyle = 'rgba(70, 55, 40, 0.2)';
        ctx.fillText(letter, point.x + 10, point.y + 8);
        const depth = Math.max(8, rise);
        for (let step = Math.round(depth); step >= 1; step -= 1) {
          ctx.fillStyle = shade(tone, -36);
          ctx.fillText(letter, point.x + step * 0.18, point.y - rise + step * 0.72);
        }
        ctx.fillStyle = tone;
        ctx.fillText(letter, point.x, point.y - rise);
        ctx.fillStyle = shade(tone, 38);
        ctx.fillText(letter, point.x - 0.6, point.y - rise - 0.8);
      }
    }

    const fog = ctx.createLinearGradient(0, 0, 0, height * 0.16);
    fog.addColorStop(0, 'rgba(228, 221, 211, 0.55)');
    fog.addColorStop(1, 'rgba(228, 221, 211, 0)');
    ctx.fillStyle = fog;
    ctx.fillRect(0, 0, width, height * 0.16);
    const side = ctx.createLinearGradient(width * 0.72, 0, width, 0);
    side.addColorStop(0, 'rgba(228, 221, 211, 0)');
    side.addColorStop(1, 'rgba(236, 230, 222, 0.55)');
    ctx.fillStyle = side;
    ctx.fillRect(width * 0.72, 0, width * 0.28, height);
  }, [project, query, reducedMotion, unproject, viewport.height, viewport.width]);

  useEffect(() => {
    draw();
    let alive = true;
    document.fonts?.ready.then(() => {
      if (alive) draw();
    });
    return () => {
      alive = false;
    };
  }, [camera, draw, found, hoverName]);

  const tickLift = useCallback(() => {
    const target = hoverRef.current ? 1 : 0;
    if (reducedMotion) {
      liftRef.current = target;
      draw();
      return;
    }
    const step = () => {
      const current = liftRef.current;
      const next = current + (target - current) * 0.22;
      liftRef.current = Math.abs(next - target) < 0.02 ? target : next;
      draw();
      if (liftRef.current !== target) rafRef.current = requestAnimationFrame(step);
      else rafRef.current = 0;
    };
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(step);
  }, [draw, reducedMotion]);

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  const markFound = (word: FieldWord) => {
    if (!suggestions.some((item) => item.id === word.exhibitId)) return;
    if (foundRef.current.has(word.exhibitId)) return;
    foundRef.current.add(word.exhibitId);
    setFound([...foundRef.current]);
  };

  const wordAtPoint = (sx: number, sy: number) => {
    const cam = cameraRef.current;
    const world = unproject(sx, sy, cam);
    return letterAt(ITEMS, Math.floor(world.col), Math.floor(world.row)).word;
  };

  const setHover = (word: FieldWord | null) => {
    const prev = hoverRef.current;
    if (prev?.exhibitId === word?.exhibitId && prev?.col === word?.col && prev?.row === word?.row) return;
    hoverRef.current = word;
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
      if (event.ctrlKey || event.metaKey) {
        const factor = event.deltaY > 0 ? 0.92 : 1.08;
        applyCamera({ ...cam, zoom: cam.zoom * factor });
        return;
      }
      const size = cellSize(viewport.width) * cam.zoom;
      applyCamera({
        ...cam,
        x: cam.x + event.deltaX / size,
        y: cam.y + event.deltaY / (size * TILT),
      });
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [applyCamera, viewport.width]);

  const foundCount = suggestions.filter((item) => found.includes(item.id)).length;

  return (
    <div className={`name-map${reducedMotion ? ' is-reduced' : ''}`}>
      <div className="name-map__chrome">
        <div>
          <h1>Name Map</h1>
          <p>
            {EXHIBITS.length} names · find {foundCount}/{suggestions.length}
          </p>
        </div>
        <div className="name-map__tools">
          <Link to="/">Museum</Link>
          <label>
            <span className="sr-only">Find a name</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a name…"
            />
          </label>
        </div>
      </div>

      <div className="name-map__hunt" aria-label="Suggested exhibit names to find">
        {suggestions.map((item) => (
          <button
            key={item.id}
            type="button"
            className={found.includes(item.id) ? 'is-found' : ''}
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
        {foundCount === suggestions.length ? (
          <button
            type="button"
            onClick={() => {
              foundRef.current = new Set();
              setFound([]);
              setRound((value) => value + 1);
            }}
          >
            Next words
          </button>
        ) : null}
      </div>

      <div
        ref={stageRef}
        className="name-map__stage"
        role="application"
        aria-label="Infinite letter field. Drag to pan, pinch or use zoom buttons to zoom. Find the suggested exhibit names."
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
          const rect = stageRef.current?.getBoundingClientRect();
          if (rect && event.pointerType === 'mouse' && !dragRef.current.active) {
            setHover(wordAtPoint(event.clientX - rect.left, event.clientY - rect.top));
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
          const size = cellSize(viewport.width) * cam.zoom;
          applyCamera({
            ...cam,
            x: cam.x - dx / size,
            y: cam.y - dy / (size * TILT),
          });
          drag.lastX = event.clientX;
          drag.lastY = event.clientY;
        }}
        onPointerUp={(event) => {
          if ((event.target as HTMLElement).closest('button, a, input')) return;
          pointersRef.current.delete(event.pointerId);
          if (pointersRef.current.size < 2) pinchRef.current = null;
          const drag = dragRef.current;
          const rect = stageRef.current?.getBoundingClientRect();
          if (drag.active && drag.pointerId === event.pointerId && !drag.moved && rect) {
            const word = wordAtPoint(event.clientX - rect.left, event.clientY - rect.top);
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
          const rect = stageRef.current?.getBoundingClientRect();
          if (!rect || dragRef.current.moved) return;
          const word = wordAtPoint(event.clientX - rect.left, event.clientY - rect.top);
          if (word) openPeek(word.exhibitId);
        }}
      >
        <canvas ref={canvasRef} />
        {hoverName ? <p className="name-map__hover">{hoverName}</p> : null}
      </div>

      <div className="name-map__zoom">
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

function shade(hex: string, amount: number): string {
  const n = hex.replace('#', '');
  const rgb = [0, 2, 4].map((i) => Math.max(0, Math.min(255, parseInt(n.slice(i, i + 2), 16) + amount)));
  return `rgb(${rgb.join(',')})`;
}
