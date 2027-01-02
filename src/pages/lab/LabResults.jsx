import { useEffect, useState } from 'react';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Loading from '../../components/ui/Loading';
import Notice from '../../components/ui/Notice';
import StatusBadge from '../../components/ui/StatusBadge';
import { getMyResults } from '../../services/lab';
import { labResults as text } from '../../strings';
import { formatDateTime } from '../../utils/format';
import { testName } from '../../utils/labels';
import ResultForm from './ResultForm';

export default function LabResults() {
  const [filter, setFilter] = useState('PENDING'); // PENDING | COMPLETED | ALL
  const [results, setResults] = useState(null); // null while loading
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [openId, setOpenId] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    getMyResults(filter === 'ALL' ? undefined : filter)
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
    setOpenId(null);
    setNotice('');
  }

  const replace = (result) => setResults((list) => list.map((r) => (r.id === result.id ? result : r)));

  function completed(result) {
    // On the drafts list a completed result has done its job, so it leaves. Elsewhere it shows as completed.
    setResults((list) => (filter === 'PENDING' ? list.filter((r) => r.id !== result.id) : list.map((r) => (r.id === result.id ? result : r))));
    setOpenId(null);
    setNotice(text.done(testName(result), result.patientName));
  }

  return (
    <>
      <h1 className="page-title">{text.title}</h1>
      <p className="page-sub">{text.sub}</p>

      <div className="filters">
        <div className="field">
          <div className="field__row"><label className="field__label" htmlFor="lab-filter">{text.filter}</label></div>
          <select id="lab-filter" className="input" value={filter} onChange={changeFilter}>
            {Object.entries(text.filterOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </div>

      <Notice>{notice}</Notice>
      {loadError && <ErrorState message={`${text.loadError} ${loadError}`} onRetry={reload} />}
      {results === null && <Loading label={text.loading} />}
      {results && results.length === 0 && !loadError && <EmptyState>{text.empty[filter]}</EmptyState>}

      <ul className="card-list">
        {(results ?? []).map((r) => {
          const isDraft = r.status === 'PENDING';
          return (
            <li key={r.id} className="fac-card">
              <div className="fac-card__head">
                <h2 className="fac-card__name">{testName(r)}</h2>
                {isDraft ? <StatusBadge status="DRAFT" /> : r.positive != null && <StatusBadge status={r.positive ? 'POSITIVE' : 'NEGATIVE'} />}
              </div>
              <dl className="meta">
                <div><dt>{text.patient}</dt><dd>{r.patientName}</dd></div>
                <div><dt>{text.result}</dt><dd>{r.resultValue}</dd></div>
                <div><dt>{text.source}</dt><dd>{r.testOrderId ? text.fromOrder : text.walkIn}</dd></div>
                <div><dt>{text.entered}</dt><dd>{formatDateTime(r.enteredAt)}</dd></div>
                {r.completedAt && <div><dt>{text.completed}</dt><dd>{formatDateTime(r.completedAt)}</dd></div>}
                {r.reviewingDoctorName && <div><dt>{text.doctor}</dt><dd>{r.reviewingDoctorName}</dd></div>}
              </dl>
              {!isDraft && !r.reviewingDoctorName && <p className="alert-card__note">{text.notRouted}</p>}
              {isDraft && (openId === r.id ? (
                <ResultForm draft={r} onSaved={replace} onCompleted={completed} onCancel={() => setOpenId(null)} />
              ) : (
                <div className="actions">
                  <button type="button" className="btn btn--sm" onClick={() => { setOpenId(r.id); setNotice(''); }}>{text.edit}</button>
                </div>
              ))}
            </li>
          );
        })}
      </ul>
    </>
  );
}
