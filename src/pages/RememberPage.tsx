import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExhibitCard } from '../components/ExhibitCard';
import { SharePanel } from '../components/SharePanel';
import { EXHIBITS } from '../hooks/useExhibits';
import { clearQuiz, getQuizProgress, setQuizAnswer, type QuizAnswer } from '../lib/storage';
import { t } from '../i18n';
import './RememberPage.css';

function pickSeries(count = 12) {
  const shuffled = [...EXHIBITS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, EXHIBITS.length));
}

export function RememberPage() {
  const [series, setSeries] = useState(() => pickSeries());
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(() => getQuizProgress());
  const [done, setDone] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const current = series[index];
  const summary = useMemo(() => {
    const values = series.map((e) => answers[e.id]);
    return {
      had: values.filter((v) => v === 'had').length,
      remember: values.filter((v) => v === 'remember').length,
      never: values.filter((v) => v === 'never').length,
    };
  }, [answers, series]);

  function answer(a: QuizAnswer) {
    if (!current) return;
    const next = setQuizAnswer(current.id, a);
    setAnswers(next);
    if (index + 1 >= series.length) setDone(true);
    else setIndex(index + 1);
  }

  function restart() {
    clearQuiz();
    setAnswers({});
    setSeries(pickSeries());
    setIndex(0);
    setDone(false);
  }

  const shareExhibit = series.find((e) => answers[e.id] === 'had') || series[0];

  return (
    <div className="remember fade-in">
      <h1>Remember Your Childhood</h1>
      <p className="remember__disclaimer">{t('quiz.disclaimer')}</p>

      {!done && current ? (
        <div className="remember__card panel">
          <p className="remember__progress">
            {index + 1} / {series.length}
          </p>
          <div className="remember__exhibit">
            <ExhibitCard exhibit={current} />
          </div>
          <div className="remember__answers">
            <button type="button" className="btn btn-primary" onClick={() => answer('had')}>
              I had this
            </button>
            <button type="button" className="btn" onClick={() => answer('remember')}>
              I remember this
            </button>
            <button type="button" className="btn" onClick={() => answer('never')}>
              Never seen it
            </button>
          </div>
        </div>
      ) : (
        <div className="remember__summary panel">
          <h2>Your personal snapshot</h2>
          <ul>
            <li>
              <strong>{summary.had}</strong> I had this
            </li>
            <li>
              <strong>{summary.remember}</strong> I remember this
            </li>
            <li>
              <strong>{summary.never}</strong> Never seen it
            </li>
          </ul>
          <p className="remember__disclaimer">{t('quiz.disclaimer')}</p>
          <div className="remember__answers">
            <button type="button" className="btn btn-primary" onClick={() => setShareOpen(true)}>
              Share a favorite
            </button>
            <button type="button" className="btn" onClick={restart}>
              Try another series
            </button>
            <Link className="btn" to="/memories">
              My Memories
            </Link>
          </div>
        </div>
      )}

      {shareExhibit ? (
        <SharePanel
          exhibit={shareExhibit}
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          initialCaption="my-childhood"
        />
      ) : null}
    </div>
  );
}
