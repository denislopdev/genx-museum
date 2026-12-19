import { useEffect, useId, useRef, useState } from 'react';
import { BUY_ME_A_COFFEE_URL, PLAIN_SIGHT_URL } from '../data/support';
import {
  formatCount,
  formatDuration,
  getGlobalCount,
  loadLocalStats,
  REFS,
  referrerInfo,
  STAYS,
} from '../lib/visitStats';
import './StatsPanel.css';

type Props = {
  onClose: () => void;
};

export function StatsPanel({ onClose }: Props) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const local = loadLocalStats();
  const [status, setStatus] = useState('Loading global counters…');
  const [globalVisits, setGlobalVisits] = useState<number | null>(null);
  const [globalAvg, setGlobalAvg] = useState('—');
  const [refs, setRefs] = useState<Array<[string, string]>>([]);
  const [stays, setStays] = useState<Array<[string, string]>>([]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previous?.focus();
    };
  }, [onClose]);

  useEffect(() => {
    let on = true;
    (async () => {
      const [visits, refValues, stayValues] = await Promise.all([
        getGlobalCount('visits'),
        Promise.all(REFS.map(([key]) => getGlobalCount(key))),
        Promise.all(STAYS.map(([key]) => getGlobalCount(key))),
      ]);
      if (!on) return;
      setGlobalVisits(visits);
      setRefs(REFS.map(([, label], index) => [label, formatCount(refValues[index])]));
      const mids: Record<string, number> = {
        'stay-under1': 30000,
        'stay-1to5': 180000,
        'stay-5to15': 600000,
        'stay-15plus': 1200000,
      };
      let weighted = 0;
      let total = 0;
      const stayRows: Array<[string, string]> = STAYS.map(([key, label], index) => {
        const value = stayValues[index];
        if (typeof value === 'number') {
          weighted += value * (mids[key] || 0);
          total += value;
        }
        return [label, formatCount(value)];
      });
      setStays(stayRows);
      setGlobalAvg(total ? formatDuration(weighted / total) : '—');
      setStatus(
        visits === null
          ? 'Global counters are temporarily unavailable. Local numbers are still shown.'
          : 'Global numbers come from the free Abacus counter. Local numbers stay in this browser.',
      );
    })();
    return () => {
      on = false;
    };
  }, []);

  const localRefs = Object.entries(local.referrers).sort((a, b) => b[1] - a[1]);

  return (
    <div className="stats-backdrop" onClick={onClose}>
      <div
        className="stats-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <button ref={closeRef} type="button" className="stats-panel__close" onClick={onClose} aria-label="Close">
          ×
        </button>
        <h2 id={titleId}>Statistics</h2>
        <p className="stats-panel__spirit">
          In spirit of{' '}
          <a href={PLAIN_SIGHT_URL} target="_blank" rel="noreferrer">
            Plain Sight
          </a>
        </p>
        <p className="stats-panel__lead">
          Visit numbers for this Name Map: where people arrived from, and roughly how long they stayed.
        </p>
        <p className="stats-panel__status">{status}</p>
        <div className="stats-panel__grid">
          <div>
            <span>Global visits</span>
            <b>{formatCount(globalVisits)}</b>
          </div>
          <div>
            <span>Approx. average stay</span>
            <b>{globalAvg}</b>
          </div>
          <div>
            <span>This device visits</span>
            <b>{formatCount(local.visits)}</b>
          </div>
          <div>
            <span>This device average stay</span>
            <b>{local.sessions ? formatDuration(local.totalMs / local.sessions) : '—'}</b>
          </div>
        </div>
        <div className="stats-panel__two">
          <section>
            <h3>Where visitors came from</h3>
            <table>
              <tbody>
                {(refs.length ? refs : REFS.map(([, label]) => [label, '—'] as [string, string])).map(
                  ([label, value]) => (
                    <tr key={label}>
                      <td>{label}</td>
                      <td>{value}</td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </section>
          <section>
            <h3>Time on the map</h3>
            <table>
              <tbody>
                {(stays.length ? stays : STAYS.map(([, label]) => [label, '—'] as [string, string])).map(
                  ([label, value]) => (
                    <tr key={label}>
                      <td>{label}</td>
                      <td>{value}</td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </section>
        </div>
        <section>
          <h3>This device</h3>
          <p className="stats-panel__status">
            This browser only. Current visit referrer:{' '}
            <b>{document.referrer ? referrerInfo().label : 'Direct / bookmark'}</b>
          </p>
          <table>
            <tbody>
              {(localRefs.length ? localRefs : [['No visits recorded yet', 0] as [string, number]]).map(
                ([label, value]) => (
                  <tr key={label}>
                    <td>{label}</td>
                    <td>{formatCount(value)}</td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </section>
        <a className="stats-panel__coffee" href={BUY_ME_A_COFFEE_URL} target="_blank" rel="noreferrer">
          Buy me a coffee
        </a>
      </div>
    </div>
  );
}
