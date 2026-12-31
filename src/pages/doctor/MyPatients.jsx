import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Loading from '../../components/ui/Loading';
import StatusBadge from '../../components/ui/StatusBadge';
import { getMyGrants } from '../../services/doctor';
import { myPatients as text } from '../../strings';
import { formatDateTime } from '../../utils/format';

const byNewest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

export default function MyPatients() {
  const [grants, setGrants] = useState(null); // null while loading
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getMyGrants()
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

  const granted = (grants ?? []).filter((g) => g.status === 'GRANTED');
  const pending = (grants ?? []).filter((g) => g.status === 'PENDING');
  const history = (grants ?? []).filter((g) => g.status === 'DENIED' || g.status === 'REVOKED');

  const card = (g, note, action) => (
    <li key={g.grantId} className="fac-card">
      <div className="fac-card__head">
        <h3 className="fac-card__name">{g.patientName}</h3>
        <StatusBadge status={g.status} />
      </div>
      <dl className="meta">
        <div><dt>{text.facility}</dt><dd>{g.facilityName}</dd></div>
        <div><dt>{text.requested}</dt><dd>{formatDateTime(g.createdAt)}</dd></div>
      </dl>
      {note && <p className="alert-card__note">{note}</p>}
      {action}
    </li>
  );

  return (
    <>
      <h1 className="page-title">{text.title}</h1>
      <p className="page-sub">{text.sub}</p>
      <p><Link to="/patients/find" className="btn btn--sm">{text.find}</Link></p>

      {loadError && <ErrorState message={`${text.loadError} ${loadError}`} onRetry={reload} />}
      {grants === null && <Loading label={text.loading} />}
      {grants && grants.length === 0 && !loadError && (
        <EmptyState action={<Link to="/patients/find" className="btn btn--sm">{text.emptyAction}</Link>}>{text.empty}</EmptyState>
      )}

      {grants && grants.length > 0 && (
        <>
          <h2 className="group-title">{text.granted}</h2>
          {granted.length === 0 ? <p className="section-empty">{text.noGranted}</p> : (
            <ul className="card-list">{granted.map((g) => card(g, null, (
              <div className="actions"><Link to={`/patients/${g.patientId}`} className="btn btn--sm">{text.open}</Link></div>
            )))}</ul>
          )}

          <h2 className="group-title">{text.pending}</h2>
          {pending.length === 0 ? <p className="section-empty">{text.noPending}</p> : (
            <ul className="card-list">{pending.map((g) => card(g, text.pendingNote))}</ul>
          )}

          {history.length > 0 && (
            <>
              <h2 className="group-title">{text.history}</h2>
              <ul className="card-list">
                {history.map((g) => card(g, g.status === 'DENIED' ? text.deniedNote : text.revokedNote))}
              </ul>
            </>
          )}
        </>
      )}
    </>
  );
}
