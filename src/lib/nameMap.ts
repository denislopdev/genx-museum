export type NameMapItem = {
  id: string;
  name: string;
};

export type FieldWord = {
  exhibitId: string;
  name: string;
  letters: string;
  col: number;
  row: number;
};

export const TILE_COLS = 46;
export const TILE_ROWS = 30;
export const SUPER_TILES = 8;

const TONES = ['#4c5fd4', '#e24d3c', '#d7b24a', '#2f9a6c', '#c45d8a', '#3d8eb8'] as const;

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

export function wrapOffset(offset: number, size: number): number {
  if (!(size > 0) || !Number.isFinite(offset)) return 0;
  const wrapped = offset % size;
  return wrapped < 0 ? wrapped + size : wrapped;
}

export function lettersOf(name: string): string {
  return name.normalize('NFKD').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
}

export function toneFor(id: string): string {
  return TONES[hashSeed(id) % TONES.length]!;
}

export function nameMatchesQuery(name: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return name.toLowerCase().includes(q);
}

function mod(n: number, size: number): number {
  return ((n % size) + size) % size;
}

function shuffle<T>(items: T[], rand: () => number): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [next[i], next[j]] = [next[j]!, next[i]!];
  }
  return next;
}

export function usableNames(items: NameMapItem[]): Array<NameMapItem & { letters: string }> {
  return items
    .map((item) => ({ ...item, letters: lettersOf(item.name) }))
    .filter((item) => item.letters.length > 0 && item.letters.length <= TILE_COLS);
}

export function wordsInTile(
  items: NameMapItem[],
  tileX: number,
  tileY: number,
  seed = 1985,
): FieldWord[] {
  const usable = usableNames(items);
  if (!usable.length) return [];
  const sx = mod(tileX, SUPER_TILES);
  const sy = mod(tileY, SUPER_TILES);
  const rand = mulberry32(hashSeed(`${seed}:${sx}:${sy}`));
  const order = shuffle(usable, rand);
  const start = Math.floor(rand() * order.length);
  const words: FieldWord[] = [];
  const taken = new Set<string>();
  let placed = 0;
  for (let n = 0; n < order.length && placed < 7; n += 1) {
    const item = order[(start + n) % order.length]!;
    const row = Math.floor(rand() * TILE_ROWS);
    const maxCol = TILE_COLS - item.letters.length;
    const col = Math.floor(rand() * (maxCol + 1));
    let free = true;
    for (let i = 0; i < item.letters.length; i += 1) {
      if (taken.has(`${col + i}:${row}`)) {
        free = false;
        break;
      }
    }
    if (!free) continue;
    for (let i = 0; i < item.letters.length; i += 1) taken.add(`${col + i}:${row}`);
    words.push({
      exhibitId: item.id,
      name: item.name,
      letters: item.letters,
      col,
      row,
    });
    placed += 1;
  }
  return words;
}

export function letterAt(
  items: NameMapItem[],
  worldCol: number,
  worldRow: number,
  seed = 1985,
): { letter: string; word: FieldWord | null } {
  const tileX = Math.floor(worldCol / TILE_COLS);
  const tileY = Math.floor(worldRow / TILE_ROWS);
  const col = mod(worldCol, TILE_COLS);
  const row = mod(worldRow, TILE_ROWS);
  const words = wordsInTile(items, tileX, tileY, seed);
  for (const word of words) {
    if (row === word.row && col >= word.col && col < word.col + word.letters.length) {
      return { letter: word.letters[col - word.col]!, word: { ...word, col: tileX * TILE_COLS + word.col, row: tileY * TILE_ROWS + word.row } };
    }
  }
  const usable = usableNames(items);
  const pool = usable.flatMap((item) => item.letters.split(''));
  const letter = pool[hashSeed(`${seed}:${worldCol}:${worldRow}`) % Math.max(1, pool.length)] || 'X';
  return { letter, word: null };
}

export function findWordNear(
  items: NameMapItem[],
  exhibitId: string,
  nearCol: number,
  nearRow: number,
  seed = 1985,
): FieldWord | null {
  const originX = Math.floor(nearCol / TILE_COLS);
  const originY = Math.floor(nearRow / TILE_ROWS);
  for (let radius = 0; radius < 12; radius += 1) {
    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== radius) continue;
        const tileX = originX + dx;
        const tileY = originY + dy;
        const hit = wordsInTile(items, tileX, tileY, seed).find((word) => word.exhibitId === exhibitId);
        if (hit) {
          return {
            ...hit,
            col: tileX * TILE_COLS + hit.col,
            row: tileY * TILE_ROWS + hit.row,
          };
        }
      }
    }
  }
  return null;
}

export function suggestWords(items: NameMapItem[], seed: number, count = 4): NameMapItem[] {
  const usable = usableNames(items);
  const order = shuffle(usable, mulberry32(seed));
  return order.slice(0, Math.min(count, order.length)).map(({ id, name }) => ({ id, name }));
}
