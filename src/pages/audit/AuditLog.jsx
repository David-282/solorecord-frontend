import { useEffect, useState } from 'react';
import Field from '../../components/Field';
import SelectField from '../../components/SelectField';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Loading from '../../components/ui/Loading';
import { AUDIT_ACTION_LABELS } from '../../constants';
import { useAuth } from '../../hooks/useAuth';
import { getFacilityAudit, getMyAudit, searchAudit } from '../../services/audit';
import { audit as text } from '../../strings';
import { formatDateTime } from '../../utils/format';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMPTY = { action: '', from: '', to: '', patientId: '', actorUserId: '' };

// Facility admins see their own facility. Super admins see everything and can filter.
export default function AuditLog() {
  const { session } = useAuth();
  const isSuper = session.role === 'SUPER_ADMIN';
  const isPatient = session.role === 'PATIENT';
  const isCompact = !isSuper && !isPatient; // facility admins already know the facility
  const [draft, setDraft] = useState(EMPTY); // what the filter form shows
  const [applied, setApplied] = useState(EMPTY); // what the list was loaded with
  const [filterErrors, setFilterErrors] = useState({});
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null); // null while loading
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const request = isSuper
      ? searchAudit({
          ...applied,
          from: applied.from && `${applied.from}T00:00:00`,
          to: applied.to && `${applied.to}T23:59:59`,
          page,
        })
      : isPatient
        ? getMyAudit(page)
        : getFacilityAudit(page);
    request
      .then((result) => {
        if (cancelled) return;
        setLoadError('');
        setData(result);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message);
        setData({ content: [], page: 0, totalPages: 0, totalElements: 0 });
      });
    return () => { cancelled = true; };
  }, [isSuper, isPatient, applied, page, attempt]);

  function goTo(next) {
    setData(null);
    setPage(next);
  }

  function reload() {
    setLoadError('');
    setData(null);
    setAttempt((n) => n + 1);
  }

  const set = (key) => (e) => {
    setDraft((d) => ({ ...d, [key]: e.target.value }));
    if (filterErrors[key]) setFilterErrors((errs) => ({ ...errs, [key]: undefined }));
  };

  function applyFilters(e) {
    e.preventDefault();
    const errs = {};
    if (draft.patientId && !UUID.test(draft.patientId.trim())) errs.patientId = text.idInvalid;
    if (draft.actorUserId && !UUID.test(draft.actorUserId.trim())) errs.actorUserId = text.idInvalid;
    if (draft.from && draft.to && draft.from > draft.to) errs.to = text.rangeInvalid;
    setFilterErrors(errs);
    if (Object.keys(errs).length) return;
    setData(null);
    setPage(0);
    setApplied({ ...draft, patientId: draft.patientId.trim(), actorUserId: draft.actorUserId.trim() });
  }

  function clearFilters() {
    setDraft(EMPTY);
    setFilterErrors({});
    setData(null);
    setPage(0);
    setApplied(EMPTY);
  }

  return (
    <>
      <h1 className="page-title">{text.title}</h1>
      <p className="page-sub">{isSuper ? text.subSuper : isPatient ? text.subPatient : text.subFacility}</p>

      {isSuper && (
        <form className="filters filters--grid" onSubmit={applyFilters} noValidate>
          <SelectField label={text.action} value={draft.action} onChange={set('action')}>
            <option value="">{text.anyAction}</option>
            {Object.entries(AUDIT_ACTION_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </SelectField>
          <Field label={text.from} type="date" value={draft.from} onChange={set('from')} error={filterErrors.from} />
          <Field label={text.to} type="date" value={draft.to} onChange={set('to')} error={filterErrors.to} />
          <Field label={text.patientId} value={draft.patientId} onChange={set('patientId')} error={filterErrors.patientId} autoComplete="off" spellCheck={false} />
          <Field label={text.actorId} value={draft.actorUserId} onChange={set('actorUserId')} error={filterErrors.actorUserId} autoComplete="off" spellCheck={false} />
          <div className="actions filters__actions">
            <button type="submit" className="btn btn--sm">{text.apply}</button>
            <button type="button" className="btn btn--sm btn--outline" onClick={clearFilters}>{text.clear}</button>
          </div>
        </form>
      )}

      {loadError && <ErrorState message={`${text.loadError} ${loadError}`} onRetry={reload} />}
      {data === null && <Loading label={text.loading} />}
      {data && data.content.length === 0 && !loadError && <EmptyState>{text.empty}</EmptyState>}

      {data && data.content.length > 0 && (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">{text.when}</th>
                  <th scope="col">{text.who}</th>
                  <th scope="col">{text.action}</th>
                  {!isCompact && <th scope="col">{text.facility}</th>}
                  <th scope="col">{text.details}</th>
                </tr>
              </thead>
              <tbody>
                {data.content.map((e) => (
                  <tr key={e.id}>
                    <td className="table__nowrap">{formatDateTime(e.timestamp)}</td>
                    <td>{e.actorName || text.system}</td>
                    <td>{AUDIT_ACTION_LABELS[e.action] ?? e.action}</td>
                    {!isCompact && <td>{e.facilityName}</td>}
                    <td>{e.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <nav className="pager" aria-label={text.title}>
            <button type="button" className="btn btn--sm btn--outline" disabled={data.page <= 0} onClick={() => goTo(data.page - 1)}>{text.previous}</button>
            <span className="pager__info">{text.pageOf(data.page + 1, data.totalPages)} · {text.total(data.totalElements)}</span>
            <button type="button" className="btn btn--sm btn--outline" disabled={data.page + 1 >= data.totalPages} onClick={() => goTo(data.page + 1)}>{text.next}</button>
          </nav>
        </>
      )}
    </>
  );
}
