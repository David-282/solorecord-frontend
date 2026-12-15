import { useEffect, useState } from 'react';
import { approveFacility, getPendingFacilities, rejectFacility } from '../../services/admin';
import { admin as text } from '../../strings';

function formatDate(value) {
  return value ? new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '';
}

export default function PendingFacilities() {
  const [items, setItems] = useState(null); // null while loading
  const [loadError, setLoadError] = useState('');
  const [panel, setPanel] = useState(null); // { id, mode: 'approve' | 'reject' }
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    getPendingFacilities()
      .then((data) => !cancelled && setItems(data))
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message);
        setItems([]);
      });
    return () => { cancelled = true; };
  }, []);

  function open(id, mode) {
    setPanel({ id, mode });
    setReason('');
    setActionError('');
    setNotice('');
  }

  function close() {
    setPanel(null);
    setActionError('');
  }

  async function confirm(facility) {
    setActionError('');
    if (panel.mode === 'reject' && !reason.trim()) {
      setActionError(text.reasonRequired);
      return;
    }
    setBusy(true);
    try {
      if (panel.mode === 'approve') await approveFacility(facility.id);
      else await rejectFacility(facility.id, reason.trim());
      setItems((list) => list.filter((f) => f.id !== facility.id));
      setNotice(panel.mode === 'approve' ? text.approved(facility.facilityName) : text.rejected(facility.facilityName));
      setPanel(null);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1 className="page-title">{text.title}</h1>
      <p className="page-sub">{text.sub}</p>

      {notice && <p className="notice" role="status">{notice}</p>}
      {loadError && <p className="alert" role="alert">{loadError}</p>}
      {items === null && <p className="page-sub">{text.loadingList}</p>}
      {items && items.length === 0 && !loadError && <p className="empty">{text.empty}</p>}

      <ul className="card-list">
        {(items ?? []).map((f) => {
          const isOpen = panel?.id === f.id;
          return (
            <li key={f.id} className="fac-card">
              <div className="fac-card__head">
                <h2 className="fac-card__name">{f.facilityName}</h2>
                <span className="fac-card__date">{text.submitted} {formatDate(f.submittedAt)}</span>
              </div>
              <dl className="meta">
                <div><dt>{text.licenceNumber}</dt><dd>{f.licenseNumber}</dd></div>
                <div><dt>{text.adminEmail}</dt><dd>{f.adminEmail}</dd></div>
              </dl>

              {!isOpen && (
                <div className="actions">
                  <button className="btn btn--sm" onClick={() => open(f.id, 'approve')}>{text.approve}</button>
                  <button className="btn btn--sm btn--outline" onClick={() => open(f.id, 'reject')}>{text.reject}</button>
                </div>
              )}

              {isOpen && (
                <div className="panel">
                  {actionError && <p className="alert" role="alert">{actionError}</p>}
                  {panel.mode === 'approve' ? (
                    <p className="panel__text">{text.approveConfirm(f.facilityName)}</p>
                  ) : (
                    <div className="field">
                      <div className="field__row"><label className="field__label" htmlFor={`reason-${f.id}`}>{text.reasonLabel}</label></div>
                      <textarea id={`reason-${f.id}`} className="input" rows={3} maxLength={500}
                        value={reason} onChange={(e) => setReason(e.target.value)} />
                    </div>
                  )}
                  <div className="actions">
                    <button className={panel.mode === 'approve' ? 'btn btn--sm' : 'btn btn--sm btn--danger'} onClick={() => confirm(f)} disabled={busy}>
                      {busy ? text.working : panel.mode === 'approve' ? text.confirmApproval : text.confirmRejection}
                    </button>
                    <button className="btn btn--sm btn--outline" onClick={close} disabled={busy}>{text.cancel}</button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
