import { useEffect, useState } from 'react';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Loading from '../../components/ui/Loading';
import Notice from '../../components/ui/Notice';
import StatusBadge from '../../components/ui/StatusBadge';
import { TEST_TYPE_LABELS } from '../../constants';
import { getAssignedResults, markReviewed } from '../../services/doctor';
import { toReview as text } from '../../strings';
import { formatDateTime } from '../../utils/format';

const testName = (r) => (r.testType === 'OTHER' && r.otherTestName ? r.otherTestName : TEST_TYPE_LABELS[r.testType] ?? r.testType);

export default function ResultsToReview() {
  const [filter, setFilter] = useState('UNREVIEWED'); // UNREVIEWED | REVIEWED | ALL
  const [results, setResults] = useState(null); // null while loading
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [busyId, setBusyId] = useState(null);
  const [rowError, setRowError] = useState({ id: null, message: '' });
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    getAssignedResults(filter === 'ALL' ? undefined : filter)
      .then((data) => {
        if (cancelled) return;
        setLoadError('');
        setResults(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message);
        setResults([]);
      });
    return () => { cancelled = true; };
  }, [filter, attempt]);

  function reload() {
    setLoadError('');
    setResults(null);
    setAttempt((n) => n + 1);
  }

  function changeFilter(e) {
    setFilter(e.target.value);
    setResults(null);
    setLoadError('');
    setNotice('');
    setRowError({ id: null, message: '' });
  }

  async function review(result) {
    setBusyId(result.id);
    setRowError({ id: null, message: '' });
    setNotice('');
    try {
      const updated = await markReviewed(result.id);
      // On the "not yet reviewed" list it has done its job, so it leaves. Elsewhere it shows the new time.
      setResults((list) => (filter === 'UNREVIEWED'
        ? list.filter((r) => r.id !== result.id)
        : list.map((r) => (r.id === result.id ? updated : r))));
      setNotice(text.marked(result.patientName));
    } catch (err) {
      setRowError({ id: result.id, message: err.message });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <h1 className="page-title">{text.title}</h1>
      <p className="page-sub">{text.sub}</p>

      <div className="filters">
        <div className="field">
          <div className="field__row"><label className="field__label" htmlFor="review-filter">{text.filter}</label></div>
          <select id="review-filter" className="input" value={filter} onChange={changeFilter}>
            {Object.entries(text.filterOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </div>

      <Notice>{notice}</Notice>
      {loadError && <ErrorState message={`${text.loadError} ${loadError}`} onRetry={reload} />}
      {results === null && <Loading label={text.loading} />}
      {results && results.length === 0 && !loadError && <EmptyState>{text.empty[filter]}</EmptyState>}

      <ul className="card-list">
        {(results ?? []).map((r) => (
          <li key={r.id} className="fac-card">
            <div className="fac-card__head">
              <h2 className="fac-card__name">{testName(r)}</h2>
              {r.positive != null && <StatusBadge status={r.positive ? 'POSITIVE' : 'NEGATIVE'} />}
            </div>
            <dl className="meta">
              <div><dt>{text.patient}</dt><dd>{r.patientName}</dd></div>
              <div><dt>{text.result}</dt><dd>{r.resultValue}</dd></div>
              <div><dt>{text.enteredBy}</dt><dd>{r.labTechName}</dd></div>
              <div><dt>{text.completed}</dt><dd>{formatDateTime(r.completedAt)}</dd></div>
              <div><dt>{text.facility}</dt><dd>{r.facilityName}</dd></div>
            </dl>
            {r.reviewedAt ? (
              <p className="alert-card__note">{text.reviewedOn(formatDateTime(r.reviewedAt))}</p>
            ) : (
              <div className="actions">
                <button type="button" className="btn btn--sm" onClick={() => review(r)} disabled={busyId === r.id}>
                  {busyId === r.id ? text.working : text.markReviewed}
                </button>
              </div>
            )}
            {rowError.id === r.id && <p className="alert alert--spaced" role="alert">{rowError.message}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}
