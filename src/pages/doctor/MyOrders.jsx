import { useEffect, useState } from 'react';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Loading from '../../components/ui/Loading';
import StatusBadge from '../../components/ui/StatusBadge';
import { TEST_TYPE_LABELS } from '../../constants';
import { getMyOrders } from '../../services/doctor';
import { myOrders as text } from '../../strings';
import { formatDateTime } from '../../utils/format';

const testName = (o) => (o.testType === 'OTHER' && o.otherTestName ? o.otherTestName : TEST_TYPE_LABELS[o.testType] ?? o.testType);

export default function MyOrders() {
  const [filter, setFilter] = useState('ALL'); // ALL | PENDING | FULFILLED
  const [orders, setOrders] = useState(null); // null while loading
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getMyOrders(filter === 'ALL' ? undefined : filter)
      .then((data) => {
        if (cancelled) return;
        setLoadError('');
        setOrders(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message);
        setOrders([]);
      });
    return () => { cancelled = true; };
  }, [filter, attempt]);

  function reload() {
    setLoadError('');
    setOrders(null);
    setAttempt((n) => n + 1);
  }

  function changeFilter(e) {
    setFilter(e.target.value);
    setOrders(null);
    setLoadError('');
  }

  return (
    <>
      <h1 className="page-title">{text.title}</h1>
      <p className="page-sub">{text.sub}</p>

      <div className="filters">
        <div className="field">
          <div className="field__row"><label className="field__label" htmlFor="order-filter">{text.filter}</label></div>
          <select id="order-filter" className="input" value={filter} onChange={changeFilter}>
            {Object.entries(text.filterOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </div>

      {loadError && <ErrorState message={`${text.loadError} ${loadError}`} onRetry={reload} />}
      {orders === null && <Loading label={text.loading} />}
      {orders && orders.length === 0 && !loadError && <EmptyState>{text.empty[filter]}</EmptyState>}

      <ul className="card-list">
        {(orders ?? []).map((o) => (
          <li key={o.id} className="fac-card">
            <div className="fac-card__head">
              <h2 className="fac-card__name">{testName(o)}</h2>
              <StatusBadge status={o.status} />
            </div>
            <dl className="meta">
              <div><dt>{text.patient}</dt><dd>{o.patientName}</dd></div>
              <div><dt>{text.ordered}</dt><dd>{formatDateTime(o.orderedAt)}</dd></div>
              <div><dt>{text.facility}</dt><dd>{o.facilityName}</dd></div>
              {o.notes && <div><dt>{text.notes}</dt><dd>{o.notes}</dd></div>}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
