import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import RecordView from '../../components/RecordView';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Loading from '../../components/ui/Loading';
import Notice from '../../components/ui/Notice';
import StatusBadge from '../../components/ui/StatusBadge';
import { TEST_TYPE_LABELS } from '../../constants';
import { getMyGrants, getPatientRecord, getPatientResults } from '../../services/doctor';
import { patientRecord as text } from '../../strings';
import { formatDateTime } from '../../utils/format';
import { isRecordEmpty } from '../../utils/record';
import { AllergyForm, DiagnosisForm, OrderForm, PrescriptionForm, VisitNoteForm } from './RecordForms';

const testName = (r) => (r.testType === 'OTHER' && r.otherTestName ? r.otherTestName : TEST_TYPE_LABELS[r.testType] ?? r.testType);
const byNewest = (a, b) => new Date(b.completedAt ?? b.enteredAt) - new Date(a.completedAt ?? a.enteredAt);

export default function PatientRecord() {
  const { patientId } = useParams();
  const [data, setData] = useState(null); // { record, results } once loaded, null while loading
  const [loadError, setLoadError] = useState(null); // { status, message }
  const [name, setName] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [tab, setTab] = useState('record');
  const [openForm, setOpenForm] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.all([getPatientRecord(patientId), getPatientResults(patientId)])
      .then(([record, results]) => {
        if (cancelled) return;
        setLoadError(null);
        setData({ record, results: [...results].sort(byNewest) });
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError({ status: err.status, message: err.message });
        setData(false);
      });
    return () => { cancelled = true; };
  }, [patientId, attempt]);

  // The name comes from the doctor's access requests. It is only a heading, so a failure here is ignored.
  useEffect(() => {
    let cancelled = false;
    getMyGrants()
      .then((grants) => {
        if (cancelled) return;
        const grant = grants.find((g) => g.patientId === patientId && g.status === 'GRANTED');
        setName(grant?.patientName ?? '');
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [patientId]);

  function retry() {
    setLoadError(null);
    setData(null);
    setAttempt((n) => n + 1);
  }

  function saved(kind) {
    setOpenForm(null);
    setNotice(text.saved[kind]);
    // Show the new entry. The page stays as it is while it reloads.
    if (kind !== 'order') setAttempt((n) => n + 1);
  }

  function open(kind) {
    setOpenForm(kind);
    setNotice('');
    setTab('record');
  }

  const noAccess = loadError?.status === 403;
  const forms = data && {
    diagnosis: <DiagnosisForm patientId={patientId} results={data.results} onSaved={() => saved('diagnosis')} onCancel={() => setOpenForm(null)} />,
    prescription: <PrescriptionForm patientId={patientId} diagnoses={data.record.diagnoses ?? []} onSaved={() => saved('prescription')} onCancel={() => setOpenForm(null)} />,
    allergy: <AllergyForm patientId={patientId} onSaved={() => saved('allergy')} onCancel={() => setOpenForm(null)} />,
    visitNote: <VisitNoteForm patientId={patientId} onSaved={() => saved('visitNote')} onCancel={() => setOpenForm(null)} />,
    order: <OrderForm patientId={patientId} onSaved={() => saved('order')} onCancel={() => setOpenForm(null)} />,
  };

  return (
    <>
      <p><Link to="/patients">{text.back}</Link></p>
      <h1 className="page-title">{name || text.fallbackTitle}</h1>

      {noAccess && (
        <EmptyState title={text.noAccess} action={<Link to="/patients/find" className="btn btn--sm btn--outline">{text.noAccessAction}</Link>}>
          {text.noAccessHint}
        </EmptyState>
      )}
      {loadError && !noAccess && <ErrorState message={`${text.loadError} ${loadError.message}`} onRetry={retry} />}
      {data === null && <Loading label={text.loading} />}

      {data && (
        <>
          <p className="page-sub">{text.sub}</p>

          <h2 className="group-title">{text.addTitle}</h2>
          <div className="actions" style={{ flexWrap: 'wrap', marginTop: 8 }}>
            {Object.entries(text.add).map(([kind, label]) => (
              <button key={kind} type="button" className={openForm === kind ? 'btn btn--sm' : 'btn btn--sm btn--outline'} aria-pressed={openForm === kind} onClick={() => open(kind)}>
                {label}
              </button>
            ))}
          </div>
          {openForm && forms[openForm]}
          <Notice>{notice}</Notice>

          <div className="actions" role="tablist" style={{ marginTop: 28 }}>
            {Object.entries(text.tabs).map(([key, label]) => (
              <button key={key} type="button" role="tab" aria-selected={tab === key} className={tab === key ? 'btn btn--sm' : 'btn btn--sm btn--outline'} onClick={() => setTab(key)}>
                {label}
              </button>
            ))}
          </div>

          {tab === 'record' && (isRecordEmpty(data.record)
            ? <EmptyState>{text.empty}</EmptyState>
            : <RecordView record={data.record} />)}

          {tab === 'results' && (data.results.length === 0
            ? <EmptyState>{text.resultsEmpty}</EmptyState>
            : (
              <ul className="card-list">
                {data.results.map((r) => (
                  <li key={r.id} className="fac-card">
                    <div className="fac-card__head">
                      <h2 className="fac-card__name">{testName(r)}</h2>
                      {r.positive != null && <StatusBadge status={r.positive ? 'POSITIVE' : 'NEGATIVE'} />}
                    </div>
                    <dl className="meta">
                      <div><dt>{text.result}</dt><dd>{r.resultValue}</dd></div>
                      <div><dt>{text.facility}</dt><dd>{r.facilityName}</dd></div>
                      <div><dt>{text.completed}</dt><dd>{formatDateTime(r.completedAt)}</dd></div>
                      {r.reviewingDoctorName && <div><dt>{text.reviewer}</dt><dd>{r.reviewingDoctorName}</dd></div>}
                    </dl>
                  </li>
                ))}
              </ul>
            ))}
        </>
      )}
    </>
  );
}
