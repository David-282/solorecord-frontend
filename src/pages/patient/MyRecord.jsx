import { useEffect, useState } from 'react';
import RecordView from '../../components/RecordView';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Loading from '../../components/ui/Loading';
import { useAuth } from '../../hooks/useAuth';
import { getMyRecord } from '../../services/record';
import { record as text } from '../../strings';
import { formatDate } from '../../utils/format';
import { isRecordEmpty } from '../../utils/record';

export default function MyRecord() {
  const { session } = useAuth();
  const [record, setRecord] = useState(null); // null while loading
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getMyRecord()
      .then((data) => {
        if (cancelled) return;
        setLoadError('');
        setRecord(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message);
        setRecord(false); // failed, shown as an error below
      });
    return () => { cancelled = true; };
  }, [attempt]);

  function reload() {
    setLoadError('');
    setRecord(null);
    setAttempt((n) => n + 1);
  }

  const isEmpty = record && isRecordEmpty(record);

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">{text.title}</h1>
          <p className="page-sub no-print">{text.sub}</p>
        </div>
        {record && !isEmpty && (
          <button type="button" className="btn btn--sm btn--outline no-print" onClick={() => window.print()}>{text.print}</button>
        )}
      </div>

      {/* Only appears on the printed page. */}
      <div className="print-only print-header">
        <p className="print-header__title">{text.printTitle(session.fullName || session.email)}</p>
        <p>{text.printed(formatDate(new Date()))}</p>
      </div>

      {loadError && <ErrorState message={`${text.loadError} ${loadError}`} onRetry={reload} />}
      {record === null && <Loading label={text.loading} />}
      {isEmpty && <EmptyState title={text.empty}>{text.emptyHint}</EmptyState>}

      {record && !isEmpty && (
        <RecordView record={record} />
      )}
    </>
  );
}
