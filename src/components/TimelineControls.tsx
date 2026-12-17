import './TimelineControls.css';

const MIN = 1975;
const MAX = 1995;

export function TimelineControls({
  year,
  onChange,
}: {
  year: number;
  onChange: (year: number) => void;
}) {
  const decade = Math.floor(year / 10) * 10;

  return (
    <div className="timeline panel">
      <div className="timeline__top">
        <div>
          <p className="timeline__label">Time Machine</p>
          <p className="timeline__year" aria-live="polite">
            {year}
          </p>
          <p className="timeline__decade">{decade}s</p>
        </div>
        <div className="timeline__actions">
          <button type="button" className="btn" onClick={() => onChange(Math.max(MIN, year - 1))} aria-label="Previous year">
            ←
          </button>
          <button type="button" className="btn" onClick={() => onChange(Math.min(MAX, year + 1))} aria-label="Next year">
            →
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => onChange(MIN + Math.floor(Math.random() * (MAX - MIN + 1)))}
          >
            Random year
          </button>
        </div>
      </div>
      <label className="timeline__slider">
        <span className="sr-only">Select year</span>
        <input
          type="range"
          min={MIN}
          max={MAX}
          value={year}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      </label>
      <div className="timeline__years" role="list">
        {Array.from({ length: MAX - MIN + 1 }, (_, i) => MIN + i).map((y) => (
          <button
            key={y}
            type="button"
            role="listitem"
            className={y === year ? 'is-active' : undefined}
            onClick={() => onChange(y)}
          >
            {y}
          </button>
        ))}
      </div>
      <div className="timeline__decades">
        {[1970, 1980, 1990].map((d) => (
          <button
            key={d}
            type="button"
            className="btn"
            onClick={() => onChange(Math.min(MAX, Math.max(MIN, d + 5)))}
          >
            {d}s
          </button>
        ))}
      </div>
    </div>
  );
}
