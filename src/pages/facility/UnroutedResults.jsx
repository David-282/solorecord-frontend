import { useEffect, useState } from 'react';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Loading from '../../components/ui/Loading';
import Notice from '../../components/ui/Notice';
import StatusBadge from '../../components/ui/StatusBadge';
import { TEST_TYPE_LABELS } from '../../constants';
import { getStaff, getUnroutedResults, routeResult } from '../../services/facility';
import { unrouted as text } from '../../strings';

function formatDate(value) {
  return value ? new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '';
}

const testName = (r) => (r.testType === 'OTHER' && r.otherTestName ? r.otherTestName : TEST_TYPE_LABELS[r.testType] ?? r.testType);

export default function UnroutedResults() {
  const [results, setResults] = useState(null); // null while loading
  const [doctors, setDoctors] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [choice, setChoice] = useState({}); // resultId -> doctorId
  const [busyId, setBusyId] = useState(null);
  const [rowError, setRowError] = useState({ id: null, message: '' });
  const [notice, setNotice] = useState('');

  const [attempt, setAttempt] = useState(0); // bump to reload

  useEffect(() => {
    let cancelled = false;
    // The doctor list comes from the staff list: only active doctors can review.
    Promise.all([getUnroutedResults(), getStaff()])
      .then(([list, staff]) => {
        if (cancelled) return;
        setLoadError('');
        setDoctors(staff.filter((s) => s.role === 'DOCTOR' && s.status === 'ACTIVE'));
        setResults(list);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message);
        setResults([]);
      });
    return () => { cancelled = true; };
  }, [attempt]);

  function load() {
    setLoadError('');
    setResults(null);
    setAttempt((n) => n + 1);
  }

  async function assign(result) {
    const doctorId = choice[result.id];
    setNotice('');
    if (!doctorId) {
      setRowError({ id: result.id, message: text.pickDoctor });
      return;
    }
    setBusyId(result.id);
    setRowError({ id: null, message: '' });
    try {
      await routeResult(result.id, doctorId);
      const doctor = doctors.find((d) => d.id === doctorId);
      setResults((list) => list.filter((r) => r.id !== result.id));
      setNotice(text.assigned(doctor?.fullName ?? ''));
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

      <Notice>{notice}</Notice>
      {loadError && <ErrorState message={`${text.loadError} ${loadError}`} onRetry={load} />}
      {results === null && <Loading label={text.loading} />}
      {results && results.length === 0 && !loadError && <EmptyState>{text.empty}</EmptyState>}
      {results && results.length > 0 && doctors.length === 0 && <p className="alert" role="alert">{text.noDoctors}</p>}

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
              <div><dt>{text.completed}</dt><dd>{formatDate(r.completedAt)}</dd></div>
            </dl>
            <div className="route">
              <div className="field route__field">
                <div className="field__row">
                  <label className="field__label" htmlFor={`doctor-${r.id}`}>{text.reviewer}</label>
                </div>
                <select
                  id={`doctor-${r.id}`}
                  className="input"
                  value={choice[r.id] ?? ''}
                  onChange={(e) => setChoice((c) => ({ ...c, [r.id]: e.target.value }))}
                  disabled={doctors.length === 0}
                >
                  <option value="">{text.selectDoctor}</option>
                  {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName}</option>)}
                </select>
              </div>
              <button type="button" className="btn btn--sm" onClick={() => assign(r)} disabled={busyId === r.id || doctors.length === 0}>
                {busyId === r.id ? text.assigning : text.assign}
              </button>
            </div>
            {rowError.id === r.id && <p className="alert route__error" role="alert">{rowError.message}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}
