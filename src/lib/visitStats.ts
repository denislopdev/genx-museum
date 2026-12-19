/** Visit counters following the KeySpace 3D statistics pattern. */

export const STATS_NAMESPACE = 'denislopdev-genx-museum';
const API = 'https://abacus.jasoncameron.dev';
const LOCAL_KEY = 'genx.stats.v1';
const SESSION_FLAG = 'genx.stats.session';

export const STAYS = [
  ['stay-under1', 'Under 1 minute'],
  ['stay-1to5', '1–5 minutes'],
  ['stay-5to15', '5–15 minutes'],
  ['stay-15plus', '15+ minutes'],
] as const;

export const REFS = [
  ['ref-direct', 'Direct / bookmark'],
  ['ref-google', 'Google'],
  ['ref-github', 'GitHub'],
  ['ref-bing', 'Bing'],
  ['ref-duckduckgo', 'DuckDuckGo'],
  ['ref-yandex', 'Yandex'],
  ['ref-facebook', 'Facebook'],
  ['ref-twitter', 'X / Twitter'],
  ['ref-reddit', 'Reddit'],
  ['ref-youtube', 'YouTube'],
  ['ref-linkedin', 'LinkedIn'],
  ['ref-instagram', 'Instagram'],
  ['ref-other', 'Other sites'],
] as const;

export type LocalStats = {
  visits: number;
  referrers: Record<string, number>;
  stays: Record<string, number>;
  totalMs: number;
  sessions: number;
};

const blank = (): LocalStats => ({
  visits: 0,
  referrers: {},
  stays: {},
  totalMs: 0,
  sessions: 0,
});

function localHost(): boolean {
  return /^(localhost|127\.0\.0\.1)$/i.test(location.hostname);
}

export function loadLocalStats(): LocalStats {
  try {
    return { ...blank(), ...JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}') };
  } catch {
    return blank();
  }
}

function saveLocal(data: LocalStats) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
  } catch {
    /* storage may be blocked */
  }
}

function bump(map: Record<string, number>, key: string) {
  map[key] = (map[key] || 0) + 1;
}

export function referrerInfo(): { key: string; label: string } {
  const raw = document.referrer || '';
  if (!raw) return { key: 'ref-direct', label: 'Direct / bookmark' };
  let host = '';
  try {
    host = new URL(raw).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return { key: 'ref-other', label: 'Other sites' };
  }
  if (!host || host === location.hostname) return { key: 'ref-direct', label: 'Direct / bookmark' };
  const rules: Array<[string, string, string]> = [
    ['google.', 'ref-google', 'Google'],
    ['github.', 'ref-github', 'GitHub'],
    ['bing.', 'ref-bing', 'Bing'],
    ['duckduckgo.', 'ref-duckduckgo', 'DuckDuckGo'],
    ['yandex.', 'ref-yandex', 'Yandex'],
    ['facebook.', 'ref-facebook', 'Facebook'],
    ['twitter.', 'ref-twitter', 'X / Twitter'],
    ['x.com', 'ref-twitter', 'X / Twitter'],
    ['t.co', 'ref-twitter', 'X / Twitter'],
    ['reddit.', 'ref-reddit', 'Reddit'],
    ['youtube.', 'ref-youtube', 'YouTube'],
    ['linkedin.', 'ref-linkedin', 'LinkedIn'],
    ['instagram.', 'ref-instagram', 'Instagram'],
  ];
  for (const [needle, key, label] of rules) {
    if (host === needle.replace(/\.$/, '') || host.includes(needle) || host.endsWith(needle.replace(/\.$/, ''))) {
      return { key, label };
    }
  }
  return { key: 'ref-other', label: host };
}

function stayKey(ms: number): string {
  const min = ms / 60000;
  if (min < 1) return 'stay-under1';
  if (min < 5) return 'stay-1to5';
  if (min < 15) return 'stay-5to15';
  return 'stay-15plus';
}

async function counter(path: string, tries = 2): Promise<number | null> {
  const ctl = new AbortController();
  const timer = window.setTimeout(() => ctl.abort(), 5000);
  try {
    const res = await fetch(API + path, { signal: ctl.signal, cache: 'no-store' });
    if (res.status === 404) return 0;
    if (res.status === 429 && tries > 0) {
      window.clearTimeout(timer);
      await new Promise((resolve) => window.setTimeout(resolve, 1200));
      return counter(path, tries - 1);
    }
    if (!res.ok) return null;
    const data = (await res.json()) as { value?: number };
    return typeof data.value === 'number' ? data.value : 0;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

function hit(key: string) {
  if (localHost()) return counter(`/get/${STATS_NAMESPACE}/${key}`);
  return counter(`/hit/${STATS_NAMESPACE}/${key}`);
}

function hitOnLeave(key: string) {
  if (localHost()) return;
  try {
    const beacon = new Image();
    beacon.referrerPolicy = 'no-referrer';
    beacon.src = `${API}/hit/${STATS_NAMESPACE}/${key}/shield?t=${Date.now()}`;
  } catch {
    /* ignore */
  }
}

export function getGlobalCount(key: string) {
  return counter(`/get/${STATS_NAMESPACE}/${key}`);
}

let tracking = false;

export function startVisitTracking() {
  if (tracking || typeof window === 'undefined') return;
  tracking = true;
  const started = Date.now();
  let staySent = false;
  const local = loadLocalStats();

  if (!sessionStorage.getItem(SESSION_FLAG)) {
    sessionStorage.setItem(SESSION_FLAG, '1');
    local.visits += 1;
    const ref = referrerInfo();
    bump(local.referrers, ref.label);
    saveLocal(local);
    void hit('visits');
    void hit(ref.key);
  }

  const finish = () => {
    if (staySent) return;
    staySent = true;
    const ms = Date.now() - started;
    const next = loadLocalStats();
    next.totalMs += ms;
    next.sessions += 1;
    bump(next.stays, stayKey(ms));
    saveLocal(next);
    hitOnLeave(stayKey(ms));
  };
  window.addEventListener('pagehide', finish);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') finish();
  });
}

export function formatCount(value: number | null | undefined): string {
  return value === null || value === undefined ? '—' : Number(value).toLocaleString('en-CA');
}

export function formatDuration(ms: number): string {
  const seconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(seconds / 60);
  return minutes ? `${minutes}m ${String(seconds % 60).padStart(2, '0')}s` : `${seconds}s`;
}
