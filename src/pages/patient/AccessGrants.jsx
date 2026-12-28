import { useEffect, useState } from 'react';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Loading from '../../components/ui/Loading';
import Notice from '../../components/ui/Notice';
import StatusBadge from '../../components/ui/StatusBadge';
import { approveGrant, denyGrant, getGrants, revokeGrant } from '../../services/patient';
import { access as text } from '../../strings';
import { formatDateTime } from '../../utils/format';

const byNewest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

export default function AccessGrants() {
  const [grants, setGrants] = useState(null); // null while loading
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [panel, setPanel] = useState(null); // { id, mode: 'approve' | 'revoke' } waiting for confirmation
  const [busyId, setBusyId] = useState(null);
  const [rowError, setRowError] = useState({ id: null, message: '' });
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    getGrants()
      .then((data) => {
        if (cancelled) return;
        setLoadError('');
        setGrants([...data].sort(byNewest));
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message);
        setGrants([]);
      });
    return () => { cancelled = true; };
  }, [attempt]);

  function reload() {
    setLoadError('');
    setGrants(null);
    setAttempt((n) => n + 1);
  }

  function open(id, mode) {
    setPanel({ id, mode });
    setRowError({ id: null, message: '' });
    setNotice('');
  }

  async function run(grant, action) {
    setBusyId(grant.grantId);
    setRowError({ id: null, message: '' });
    setNotice('');
    try {
      if (action === 'approve') await approveGrant(grant.grantId);
      else if (action === 'deny') await denyGrant(grant.grantId);
      else await revokeGrant(grant.grantId);
      const status = { approve: 'GRANTED', deny: 'DENIED', revoke: 'REVOKED' }[action];
      setGrants((list) => list.map((g) => (g.grantId === grant.grantId ? { ...g, status } : g)));
      setPanel(null);
      setNotice({
        approve: text.approved(grant.doctorName, grant.facilityName),
        deny: text.denied(grant.doctorName),
        revoke: text.revoked(grant.doctorName),
      }[action]);
    } catch (err) {
      setRowError({ id: grant.grantId, message: err.message });
    } finally {
      setBusyId(null);
    }
  }

  const pending = (grants ?? []).filter((g) => g.status === 'PENDING');
  const granted = (grants ?? []).filter((g) => g.status === 'GRANTED');
  const history = (grants ?? []).filter((g) => g.status === 'DENIED' || g.status === 'REVOKED');

  function card(g, actions) {
    const busy = busyId === g.grantId;
    const confirming = panel?.id === g.grantId;
    return (
      <li key={g.grantId} className="fac-card">
        <div className="fac-card__head">
          <h3 className="fac-card__name">{g.doctorName}</h3>
          <StatusBadge status={g.status} />
        </div>
        <dl className="meta">
          <div><dt>Facility</dt><dd>{g.facilityName}</dd></div>
          <div><dt>{text.requested}</dt><dd>{formatDateTime(g.createdAt)}</dd></div>
        </dl>
        {actions && !confirming && <div className="actions">{actions}</div>}
        {confirming && (
          <div className="panel">
            <p className="panel__text">
              {panel.mode === 'approve' ? text.confirmApprove(g.doctorName, g.facilityName) : text.confirmRevoke(g.doctorName, g.facilityName)}
            </p>
            <div className="actions">
              <button type="button" className={panel.mode === 'revoke' ? 'btn btn--sm btn--danger' : 'btn btn--sm'} disabled={busy} onClick={() => run(g, panel.mode)}>
                {busy ? text.working : panel.mode === 'approve' ? text.confirmApproveButton : text.confirmRevokeButton}
              </button>
              <button type="button" className="btn btn--sm btn--outline" disabled={busy} onClick={() => setPanel(null)}>{text.cancel}</button>
            </div>
          </div>
        )}
        {rowError.id === g.grantId && <p className="alert alert--spaced" role="alert">{rowError.message}</p>}
      </li>
    );
  }

  return (
    <>
      <h1 className="page-title">{text.title}</h1>
      <p className="page-sub">{text.sub}</p>

      <Notice>{notice}</Notice>
      {loadError && <ErrorState message={`${text.loadError} ${loadError}`} onRetry={reload} />}
      {grants === null && <Loading label={text.loading} />}
      {grants && grants.length === 0 && !loadError && <EmptyState>{text.empty}</EmptyState>}

      {grants && grants.length > 0 && (
        <>
          <h2 className="group-title">{text.pending}</h2>
          {pending.length === 0 ? <p className="section-empty">{text.noPending}</p> : (
            <ul className="card-list">
              {pending.map((g) => card(g, (
                <>
                  <button type="button" className="btn btn--sm" onClick={() => open(g.grantId, 'approve')}>{text.approve}</button>
                  <button type="button" className="btn btn--sm btn--outline" disabled={busyId === g.grantId} onClick={() => run(g, 'deny')}>{busyId === g.grantId ? text.working : text.deny}</button>
                </>
              )))}
            </ul>
          )}

          <h2 className="group-title">{text.granted}</h2>
          {granted.length === 0 ? <p className="section-empty">{text.noGranted}</p> : (
            <ul className="card-list">
              {granted.map((g) => card(g, (
                <button type="button" className="btn btn--sm btn--danger" onClick={() => open(g.grantId, 'revoke')}>{text.revoke}</button>
              )))}
            </ul>
          )}

          {history.length > 0 && (
            <>
              <h2 className="group-title">{text.history}</h2>
              <ul className="card-list">{history.map((g) => card(g, null))}</ul>
            </>
          )}
        </>
      )}
    </>
  );
}
