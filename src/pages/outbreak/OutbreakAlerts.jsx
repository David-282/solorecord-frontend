import { useEffect, useState } from 'react';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Loading from '../../components/ui/Loading';
import Notice from '../../components/ui/Notice';
import StatusBadge from '../../components/ui/StatusBadge';
import { TEST_TYPE_LABELS } from '../../constants';
import { useAuth } from '../../hooks/useAuth';
import { dismissAlert, escalateAlert, getAlerts, reviewAlert } from '../../services/outbreak';
import { outbreak as text } from '../../strings';
import { formatDate, formatDateTime } from '../../utils/format';

const AWAITING = 'AWAITING_REVIEW';
const STATUS_FILTERS = ['OPEN', 'ESCALATED', 'DISMISSED', 'REOPENED'];
const conditionName = (a) => TEST_TYPE_LABELS[a.condition] ?? a.condition;
const awaitsReview = (a) => a.status === 'DISMISSED' && !a.reviewedBySuperAdmin;
const canAct = (a) => a.status === 'OPEN' || a.status === 'REOPENED';

function matches(filter, alert) {
  if (filter === AWAITING) return awaitsReview(alert);
  return !filter || alert.status === filter;
}

// Facility admins escalate or dismiss alerts. Super admins review dismissals.
export default function OutbreakAlerts() {
  const { session } = useAuth();
  const isSuper = session.role === 'SUPER_ADMIN';
  const [filter, setFilter] = useState(isSuper ? AWAITING : '');
  const [alerts, setAlerts] = useState(null); // null while loading
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [panel, setPanel] = useState(null); // { id, mode: 'escalate' | 'dismiss' }
  const [reason, setReason] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [rowError, setRowError] = useState({ id: null, message: '' });
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    // "Awaiting review" is a view over dismissed alerts, so it asks the server for those.
    getAlerts(filter === AWAITING ? 'DISMISSED' : filter)
      .then((data) => {
        if (cancelled) return;
        setLoadError('');
        setAlerts(data.filter((a) => matches(filter, a)));
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message);
        setAlerts([]);
      });
    return () => { cancelled = true; };
  }, [filter, attempt]);

  function reload() {
    setLoadError('');
    setAlerts(null);
    setAttempt((n) => n + 1);
  }

  function changeFilter(e) {
    setFilter(e.target.value);
    setAlerts(null);
    setLoadError('');
    setPanel(null);
    setNotice('');
  }

  function open(id, mode) {
    setPanel({ id, mode });
    setReason('');
    setRowError({ id: null, message: '' });
    setNotice('');
  }

  // Swap in the updated alert, and drop it if it no longer fits the filter.
  function replace(updated) {
    setAlerts((list) => list.map((a) => (a.id === updated.id ? updated : a)).filter((a) => matches(filter, a)));
  }

  async function run(alert, action) {
    setRowError({ id: null, message: '' });
    if (action === 'dismiss' && !reason.trim()) {
      setRowError({ id: alert.id, message: text.dismissReasonRequired });
      return;
    }
    setBusyId(alert.id);
    setNotice('');
    try {
      const name = conditionName(alert);
      let updated;
      if (action === 'escalate') updated = await escalateAlert(alert.id);
      else if (action === 'dismiss') updated = await dismissAlert(alert.id, reason.trim());
      else updated = await reviewAlert(alert.id, action === 'confirm' ? 'CONFIRM_DISMISSAL' : 'REOPEN');
      replace(updated);
      setPanel(null);
      setNotice({ escalate: text.escalatedDone, dismiss: text.dismissedDone, confirm: text.confirmedDone, reopen: text.reopenedDone }[action](name));
    } catch (err) {
      setRowError({ id: alert.id, message: err.message });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <h1 className="page-title">{text.title}</h1>
      <p className="page-sub">{isSuper ? text.subSuper : text.subFacility}</p>

      <div className="filters">
        <div className="field">
          <div className="field__row"><label className="field__label" htmlFor="alert-filter">{text.filter}</label></div>
          <select id="alert-filter" className="input" value={filter} onChange={changeFilter}>
            {isSuper && <option value={AWAITING}>{text.awaitingReview}</option>}
            <option value="">{text.all}</option>
            {STATUS_FILTERS.map((s) => <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>)}
          </select>
        </div>
      </div>

      <Notice>{notice}</Notice>
      {loadError && <ErrorState message={`${text.loadError} ${loadError}`} onRetry={reload} />}
      {alerts === null && <Loading label={text.loading} />}
      {alerts && alerts.length === 0 && !loadError && <EmptyState>{text.empty}</EmptyState>}

      <ul className="card-list">
        {(alerts ?? []).map((a) => {
          const isOpen = panel?.id === a.id;
          const busy = busyId === a.id;
          return (
            <li key={a.id} className="fac-card">
              <div className="fac-card__head">
                <h2 className="fac-card__name">{conditionName(a)}</h2>
                <StatusBadge status={a.status} />
              </div>
              <dl className="meta">
                <div><dt>{text.place}</dt><dd>{a.geography}</dd></div>
                <div><dt>{text.cases}</dt><dd>{a.caseCount}</dd></div>
                <div><dt>{text.window}</dt><dd>{formatDate(a.windowStart)} to {formatDate(a.windowEnd)}</dd></div>
                <div><dt>{text.detected}</dt><dd>{formatDateTime(a.detectedAt)}</dd></div>
                {a.escalatedAt && <div><dt>{text.escalated}</dt><dd>{formatDateTime(a.escalatedAt)}</dd></div>}
                {a.dismissalReason && <div><dt>{text.dismissalReason}</dt><dd>{a.dismissalReason}</dd></div>}
              </dl>

              {a.status === 'DISMISSED' && <p className="alert-card__note">{awaitsReview(a) ? text.awaitingNote : text.confirmedNote}</p>}
              {a.status === 'REOPENED' && <p className="alert-card__note">{text.reopenedNote}</p>}

              {!isSuper && canAct(a) && !isOpen && (
                <div className="actions">
                  <button type="button" className="btn btn--sm" onClick={() => open(a.id, 'escalate')}>{text.escalate}</button>
                  <button type="button" className="btn btn--sm btn--outline" onClick={() => open(a.id, 'dismiss')}>{text.dismiss}</button>
                </div>
              )}
              {isSuper && awaitsReview(a) && (
                <div className="actions">
                  <button type="button" className="btn btn--sm" disabled={busy} onClick={() => run(a, 'confirm')}>{busy ? text.working : text.confirmDismissal}</button>
                  <button type="button" className="btn btn--sm btn--outline" disabled={busy} onClick={() => run(a, 'reopen')}>{text.reopen}</button>
                </div>
              )}

              {isOpen && (
                <div className="panel">
                  {panel.mode === 'escalate' ? (
                    <p className="panel__text">{text.confirmEscalate}</p>
                  ) : (
                    <div className="field">
                      <div className="field__row"><label className="field__label" htmlFor={`reason-${a.id}`}>{text.dismissReasonLabel}</label></div>
                      <textarea id={`reason-${a.id}`} className="input" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
                      <p className="field__hint">{text.dismissNote}</p>
                    </div>
                  )}
                  <div className="actions">
                    <button type="button" className={panel.mode === 'escalate' ? 'btn btn--sm' : 'btn btn--sm btn--danger'} disabled={busy} onClick={() => run(a, panel.mode)}>
                      {busy ? text.working : panel.mode === 'escalate' ? text.confirmEscalateButton : text.confirmDismissButton}
                    </button>
                    <button type="button" className="btn btn--sm btn--outline" disabled={busy} onClick={() => setPanel(null)}>{text.cancel}</button>
                  </div>
                </div>
              )}
              {rowError.id === a.id && <p className="alert alert--spaced" role="alert">{rowError.message}</p>}
            </li>
          );
        })}
      </ul>
    </>
  );
}
