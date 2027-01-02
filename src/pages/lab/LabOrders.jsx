import { useEffect, useState } from 'react';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Loading from '../../components/ui/Loading';
import Notice from '../../components/ui/Notice';
import StatusBadge from '../../components/ui/StatusBadge';
import { enterOrderResult, getMyResults, getPendingOrders } from '../../services/lab';
import { labOrders as text } from '../../strings';
import { formatDateTime } from '../../utils/format';
import { testName } from '../../utils/labels';
import ResultForm from './ResultForm';

export default function LabOrders() {
  const [data, setData] = useState(null); // { orders, drafts } once loaded, null while loading
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [openId, setOpenId] = useState(null); // the order whose form is open
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.all([getPendingOrders(), getMyResults('PENDING')])
      .then(([orders, drafts]) => {
        if (cancelled) return;
        setLoadError('');
        setData({ orders, drafts });
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message);
        setData({ orders: [], drafts: [] });
      });
    return () => { cancelled = true; };
  }, [attempt]);

  function reload() {
    setLoadError('');
    setData(null);
    setAttempt((n) => n + 1);
  }

  // Remember a saved draft so the order shows it and the form updates it next time.
  function draftSaved(result) {
    setData((d) => ({ ...d, drafts: [...d.drafts.filter((x) => x.id !== result.id), result] }));
  }

  function completed(order, result) {
    setData((d) => ({
      orders: d.orders.filter((o) => o.id !== order.id),
      drafts: d.drafts.filter((x) => x.id !== result.id),
    }));
    setOpenId(null);
    setNotice(text.completed(testName(order), order.patientName));
  }

  const draftFor = (order) => data.drafts.find((d) => d.testOrderId === order.id) ?? null;

  return (
    <>
      <h1 className="page-title">{text.title}</h1>
      <p className="page-sub">{text.sub}</p>

      <Notice>{notice}</Notice>
      {loadError && <ErrorState message={`${text.loadError} ${loadError}`} onRetry={reload} />}
      {data === null && <Loading label={text.loading} />}
      {data && data.orders.length === 0 && !loadError && <EmptyState>{text.empty}</EmptyState>}

      <ul className="card-list">
        {(data?.orders ?? []).map((o) => {
          const draft = draftFor(o);
          return (
            <li key={o.id} className="fac-card">
              <div className="fac-card__head">
                <h2 className="fac-card__name">{testName(o)}</h2>
                {draft && <StatusBadge status="DRAFT" />}
              </div>
              <dl className="meta">
                <div><dt>{text.patient}</dt><dd>{o.patientName}</dd></div>
                <div><dt>{text.orderedBy}</dt><dd>{o.doctorName}</dd></div>
                <div><dt>{text.ordered}</dt><dd>{formatDateTime(o.orderedAt)}</dd></div>
                {o.notes && <div><dt>{text.notes}</dt><dd>{o.notes}</dd></div>}
              </dl>
              {openId === o.id ? (
                <ResultForm
                  draft={draft}
                  create={(values) => enterOrderResult(o.id, values)}
                  onSaved={draftSaved}
                  onCompleted={(result) => completed(o, result)}
                  onCancel={() => setOpenId(null)}
                />
              ) : (
                <div className="actions">
                  <button type="button" className="btn btn--sm" onClick={() => { setOpenId(o.id); setNotice(''); }}>
                    {draft ? text.finishDraft : text.enterResult}
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
