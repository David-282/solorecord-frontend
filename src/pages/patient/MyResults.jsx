import { useEffect, useState } from 'react';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Loading from '../../components/ui/Loading';
import StatusBadge from '../../components/ui/StatusBadge';
import { TEST_TYPE_LABELS } from '../../constants';
import { getMyResults } from '../../services/record';
import { results as text } from '../../strings';
import { formatDateTime } from '../../utils/format';

const testName = (r) => (r.testType === 'OTHER' && r.otherTestName ? r.otherTestName : TEST_TYPE_LABELS[r.testType] ?? r.testType);

export default function MyResults() {
  const [results, setResults] = useState(null); // null while loading
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getMyResults()
      .then((data) => {
        if (cancelled) return;
        setLoadError('');
        setResults([...data].sort((a, b) => new Date(b.completedAt ?? b.enteredAt) - new Date(a.completedAt ?? a.enteredAt)));
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message);
        setResults([]);
      });
    return () => { cancelled = true; };
  }, [attempt]);

  function reload() {
    setLoadError('');
    setResults(null);
    setAttempt((n) => n + 1);
  }

  return (
    <>
      <h1 className="page-title">{text.title}</h1>
      <p className="page-sub">{text.sub}</p>

      {loadError && <ErrorState message={`${text.loadError} ${loadError}`} onRetry={reload} />}
      {results === null && <Loading label={text.loading} />}
      {results && results.length === 0 && !loadError && <EmptyState>{text.empty}</EmptyState>}

      <ul className="card-list">
        {(results ?? []).map((r) => (
          <li key={r.id} className="fac-card">
            <div className="fac-card__head">
              <h2 className="fac-card__name">{testName(r)}</h2>
              {r.positive != null && <StatusBadge status={r.positive ? 'POSITIVE' : 'NEGATIVE'} />}
            </div>
            <dl className="meta">
              <div><dt>{text.result}</dt><dd>{r.resultValue}</dd></div>
              <div><dt>{text.facility}</dt><dd>{r.facilityName}</dd></div>
              <div><dt>{text.completed}</dt><dd>{formatDateTime(r.completedAt)}</dd></div>
              {r.reviewingDoctorName && <div><dt>{text.reviewer}</dt><dd>{r.reviewingDoctorName}</dd></div>}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
