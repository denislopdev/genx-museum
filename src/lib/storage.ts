const PREFIX = 'genx-museum:';

export type MemoryEntry = {
  exhibitId: string;
  addedAt: string;
  hadThis?: boolean;
};

export type QuizAnswer = 'had' | 'remember' | 'never';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  localStorage.setItem(PREFIX + key, JSON.stringify(value));
}

export function getMemories(): MemoryEntry[] {
  return read<MemoryEntry[]>('memories', []);
}

export function addMemory(exhibitId: string, hadThis = true): MemoryEntry[] {
  const list = getMemories().filter((m) => m.exhibitId !== exhibitId);
  list.unshift({ exhibitId, addedAt: new Date().toISOString(), hadThis });
  write('memories', list);
  return list;
}

export function removeMemory(exhibitId: string): MemoryEntry[] {
  const list = getMemories().filter((m) => m.exhibitId !== exhibitId);
  write('memories', list);
  return list;
}

export function hasMemory(exhibitId: string): boolean {
  return getMemories().some((m) => m.exhibitId === exhibitId);
}

export function getFavorites(): string[] {
  return read<string[]>('favorites', []);
}

export function toggleFavorite(exhibitId: string): string[] {
  const list = getFavorites();
  const next = list.includes(exhibitId)
    ? list.filter((id) => id !== exhibitId)
    : [exhibitId, ...list];
  write('favorites', next);
  return next;
}

export function isFavorite(exhibitId: string): boolean {
  return getFavorites().includes(exhibitId);
}

export function getRecentlyViewed(): string[] {
  return read<string[]>('recent', []);
}

export function pushRecent(exhibitId: string): string[] {
  const list = [exhibitId, ...getRecentlyViewed().filter((id) => id !== exhibitId)].slice(0, 24);
  write('recent', list);
  return list;
}

export function getPreferredDecade(): number | null {
  return read<number | null>('decade', null);
}

export function setPreferredDecade(year: number | null): void {
  write('decade', year);
}

export function getQuizProgress(): Record<string, QuizAnswer> {
  return read<Record<string, QuizAnswer>>('quiz', {});
}

export function setQuizAnswer(exhibitId: string, answer: QuizAnswer): Record<string, QuizAnswer> {
  const next = { ...getQuizProgress(), [exhibitId]: answer };
  write('quiz', next);
  return next;
}

export function clearQuiz(): void {
  write('quiz', {});
}
