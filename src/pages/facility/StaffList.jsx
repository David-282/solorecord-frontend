import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Loading from '../../components/ui/Loading';
import Notice from '../../components/ui/Notice';
import StatusBadge from '../../components/ui/StatusBadge';
import { ROLE_LABELS } from '../../constants';
import { useAuth } from '../../hooks/useAuth';
import { activateStaff, deactivateStaff, getStaff } from '../../services/facility';
import { staff as text } from '../../strings';

// Only doctors and lab technicians can be switched on or off by the admin.
const MANAGEABLE = ['DOCTOR', 'LAB_TECHNICIAN'];

export default function StaffList() {
  const { session } = useAuth();
  const location = useLocation();
  const [people, setPeople] = useState(null); // null while loading
  const [loadError, setLoadError] = useState('');
  const [confirmId, setConfirmId] = useState(null); // person waiting for deactivation confirmation
  const [busyId, setBusyId] = useState(null);
  const [rowError, setRowError] = useState({ id: null, message: '' });
  const [notice, setNotice] = useState(() => {
    const added = location.state?.added;
    return added ? text.added(added.name, added.email) : '';
  });

  const [attempt, setAttempt] = useState(0); // bump to reload the list

  useEffect(() => {
    let cancelled = false;
    getStaff()
      .then((data) => {
        if (cancelled) return;
        setLoadError('');
        setPeople(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message);
        setPeople([]);
      });
    return () => { cancelled = true; };
  }, [attempt]);

  function load() {
    setLoadError('');
    setPeople(null);
    setAttempt((n) => n + 1);
  }

  function setStatus(id, status) {
    setPeople((list) => list.map((p) => (p.id === id ? { ...p, status } : p)));
  }

  async function change(person, action) {
    setBusyId(person.id);
    setRowError({ id: null, message: '' });
    setNotice('');
    try {
      if (action === 'deactivate') {
        await deactivateStaff(person.id);
        setStatus(person.id, 'INACTIVE');
        setNotice(text.deactivated(person.fullName));
      } else {
        await activateStaff(person.id);
        setStatus(person.id, 'ACTIVE');
        setNotice(text.reactivated(person.fullName));
      }
      setConfirmId(null);
    } catch (err) {
      setRowError({ id: person.id, message: err.message });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">{text.title}</h1>
          <p className="page-sub">{text.sub}</p>
        </div>
        <Link to="/staff/new" className="btn btn--sm btn--link">{text.add}</Link>
      </div>

      <Notice>{notice}</Notice>
      {loadError && <ErrorState message={`${text.loadError} ${loadError}`} onRetry={load} />}
      {people === null && <Loading label={text.loading} />}
      {people && people.length === 0 && !loadError && (
        <EmptyState title={text.empty}>{text.emptyHint}</EmptyState>
      )}

      <ul className="card-list">
        {(people ?? []).map((p) => {
          const manageable = MANAGEABLE.includes(p.role) && p.id !== session.userId;
          const isBusy = busyId === p.id;
          return (
            <li key={p.id} className="fac-card staff-row">
              <div className="staff-row__main">
                <h2 className="fac-card__name">
                  {p.fullName}
                  {p.id === session.userId && <span className="staff-row__you"> ({text.you})</span>}
                </h2>
                <p className="staff-row__meta">{ROLE_LABELS[p.role] ?? p.role} · {p.email}</p>
              </div>
              <div className="staff-row__side">
                <StatusBadge status={p.status} />
                {manageable && p.status === 'ACTIVE' && confirmId !== p.id && (
                  <button type="button" className="btn btn--sm btn--outline" onClick={() => { setConfirmId(p.id); setRowError({ id: null, message: '' }); }}>
                    {text.deactivate}
                  </button>
                )}
                {manageable && p.status === 'INACTIVE' && (
                  <button type="button" className="btn btn--sm btn--outline" disabled={isBusy} onClick={() => change(p, 'activate')}>
                    {isBusy ? text.working : text.reactivate}
                  </button>
                )}
                {manageable && p.status === 'PENDING_VERIFICATION' && (
                  <span className="staff-row__hint">{text.waiting}</span>
                )}
              </div>

              {confirmId === p.id && (
                <div className="panel staff-row__panel">
                  <p className="panel__text">{text.confirmDeactivate(p.fullName)}</p>
                  <div className="actions">
                    <button type="button" className="btn btn--sm btn--danger" disabled={isBusy} onClick={() => change(p, 'deactivate')}>
                      {isBusy ? text.working : text.confirmDeactivateButton}
                    </button>
                    <button type="button" className="btn btn--sm btn--outline" disabled={isBusy} onClick={() => setConfirmId(null)}>
                      {text.cancel}
                    </button>
                  </div>
                </div>
              )}
              {rowError.id === p.id && <p className="alert staff-row__panel" role="alert">{rowError.message}</p>}
            </li>
          );
        })}
      </ul>
    </>
  );
}
