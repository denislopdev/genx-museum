export type NameMapItem = {
  id: string;
  name: string;
};

export type NamePlacement = {
  id: string;
  name: string;
  x: number;
  y: number;
  size: number;
  font: 'display' | 'type';
};

export type NameMapLayout = {
  placements: NamePlacement[];
  width: number;
  height: number;
};

const PAD_X = 28;
const PAD_Y = 22;
const GAP_X = 22;
const GAP_Y = 10;

/** Mulberry32 — stable layout so the map does not reshuffle on every visit. */
export function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function wrapOffset(offset: number, width: number): number {
  if (!(width > 0) || !Number.isFinite(offset)) return 0;
  const wrapped = offset % width;
  return wrapped < 0 ? wrapped + width : wrapped;
}

export function estimateNameWidth(name: string, size: number, font: NamePlacement['font']): number {
  const factor = font === 'display' ? 0.56 : 0.64;
  return Math.ceil(name.length * size * factor + 10);
}

function shuffle<T>(items: T[], rand: () => number): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [next[i], next[j]] = [next[j]!, next[i]!];
  }
  return next;
}

export function layoutNameMap(
  items: NameMapItem[],
  opts: { rows?: number; seed?: number; minWidth?: number; targetHeight?: number } = {},
): NameMapLayout {
  const rows = Math.max(4, opts.rows ?? 11);
  const rand = mulberry32(opts.seed ?? 1985);
  const shuffled = shuffle(items, rand);
  const buckets: NameMapItem[][] = Array.from({ length: rows }, () => []);
  shuffled.forEach((item, index) => {
    buckets[index % rows]!.push(item);
  });

  const placements: NamePlacement[] = [];
  let maxRowWidth = 0;
  let y = PAD_Y;

  for (let row = 0; row < rows; row += 1) {
    const rowItems = buckets[row]!;
    const size = 22 + Math.round(rand() * 14);
    const font: NamePlacement['font'] = rand() > 0.72 ? 'type' : 'display';
    const jitter = (rand() - 0.5) * 8;
    let x = PAD_X + (row % 2 === 0 ? 0 : 36 + rand() * 28);
    let rowHeight = size + 10;

    for (const item of rowItems) {
      const itemSize = Math.max(18, size + Math.round((rand() - 0.5) * 6));
      const width = estimateNameWidth(item.name, itemSize, font);
      placements.push({
        id: item.id,
        name: item.name,
        x,
        y: y + jitter,
        size: itemSize,
        font,
      });
      x += width + GAP_X + rand() * 18;
      rowHeight = Math.max(rowHeight, itemSize + 12);
    }

    maxRowWidth = Math.max(maxRowWidth, x + PAD_X);
    y += rowHeight + GAP_Y;
  }

  const width = Math.max(opts.minWidth ?? 1600, Math.ceil(maxRowWidth));
  let height = Math.ceil(y + PAD_Y);
  if (opts.targetHeight && opts.targetHeight > height && placements.length) {
    const scale = (opts.targetHeight - PAD_Y) / height;
    for (const place of placements) {
      place.y = Math.min(opts.targetHeight - place.size - 6, place.y * scale);
    }
    height = Math.ceil(opts.targetHeight);
  }
  return { placements, width, height };
}

export function nameMatchesQuery(name: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return name.toLowerCase().includes(q);
}
