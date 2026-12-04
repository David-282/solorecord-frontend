import { useEffect, useState } from 'react';
import { approveFacility, getPendingFacilities, rejectFacility } from '../../services/admin';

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
      setActionError('Please give a reason for the rejection.');
      return;
    }
    setBusy(true);
    try {
      if (panel.mode === 'approve') await approveFacility(facility.id);
      else await rejectFacility(facility.id, reason.trim());
      setItems((list) => list.filter((f) => f.id !== facility.id));
      setNotice(`${panel.mode === 'approve' ? 'Approved' : 'Rejected'} ${facility.facilityName}.`);
      setPanel(null);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1 className="page-title">Facility applications</h1>
      <p className="page-sub">Review each licence before approving. The decision is emailed to the facility administrator.</p>

      {notice && <p className="notice" role="status">{notice}</p>}
      {loadError && <p className="alert" role="alert">{loadError}</p>}
      {items === null && <p className="page-sub">Loading applications…</p>}
      {items && items.length === 0 && !loadError && <p className="empty">No applications are waiting for review.</p>}

      <ul className="card-list">
        {(items ?? []).map((f) => {
          const isOpen = panel?.id === f.id;
          return (
            <li key={f.id} className="fac-card">
              <div className="fac-card__head">
                <h2 className="fac-card__name">{f.facilityName}</h2>
                <span className="fac-card__date">Submitted {formatDate(f.submittedAt)}</span>
              </div>
              <dl className="meta">
                <div><dt>Licence number</dt><dd>{f.licenseNumber}</dd></div>
                <div><dt>Administrator email</dt><dd>{f.adminEmail}</dd></div>
              </dl>

              {!isOpen && (
                <div className="actions">
                  <button className="btn btn--sm" onClick={() => open(f.id, 'approve')}>Approve</button>
                  <button className="btn btn--sm btn--outline" onClick={() => open(f.id, 'reject')}>Reject</button>
                </div>
              )}

              {isOpen && (
                <div className="panel">
                  {actionError && <p className="alert" role="alert">{actionError}</p>}
                  {panel.mode === 'approve' ? (
                    <p className="panel__text">Approve {f.facilityName}? The administrator will be able to activate their account.</p>
                  ) : (
                    <div className="field">
                      <div className="field__row"><label className="field__label" htmlFor={`reason-${f.id}`}>Reason for rejection</label></div>
                      <textarea id={`reason-${f.id}`} className="input" rows={3} maxLength={500}
                        value={reason} onChange={(e) => setReason(e.target.value)} />
                    </div>
                  )}
                  <div className="actions">
                    <button className={panel.mode === 'approve' ? 'btn btn--sm' : 'btn btn--sm btn--danger'} onClick={() => confirm(f)} disabled={busy}>
                      {busy ? 'Working…' : panel.mode === 'approve' ? 'Confirm approval' : 'Confirm rejection'}
                    </button>
                    <button className="btn btn--sm btn--outline" onClick={close} disabled={busy}>Cancel</button>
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
