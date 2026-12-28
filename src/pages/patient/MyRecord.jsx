import { useEffect, useState } from 'react';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Loading from '../../components/ui/Loading';
import { useAuth } from '../../hooks/useAuth';
import { getMyRecord } from '../../services/record';
import { record as text } from '../../strings';
import { formatDate, formatDateTime } from '../../utils/format';

const newest = (list, key) => [...list].sort((a, b) => new Date(b[key]) - new Date(a[key]));
// The API stores severity in capitals (SEVERE). Show it the way a person would write it.
const plain = (s) => (s && s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s);
const byLine = (e) => text.recordedBy(e.doctorName, e.facilityName);

function Section({ title, items, children }) {
  return (
    <section className="record__section">
      <h2 className="group-title">{title}</h2>
      {items.length === 0 ? <p className="section-empty">{text.nothing}</p> : <ul className="card-list">{children}</ul>}
    </section>
  );
}

function Vitals({ note }) {
  const rows = Object.entries(text.vitals)
    .filter(([key]) => note[key] !== null && note[key] !== undefined && note[key] !== '')
    .map(([key, [label, unit]]) => [label, `${note[key]}${unit ? ` ${unit}` : ''}`]);
  if (note.otherVitals) rows.push([text.otherVitals, note.otherVitals]);
  if (rows.length === 0) return null;
  return (
    <dl className="meta">
      {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}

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

  const allergies = newest(record?.allergies ?? [], 'recordedAt');
  const diagnoses = newest(record?.diagnoses ?? [], 'diagnosedAt');
  const prescriptions = newest(record?.prescriptions ?? [], 'prescribedAt');
  const visitNotes = newest(record?.visitNotes ?? [], 'visitedAt');
  const isEmpty = record && !allergies.length && !diagnoses.length && !prescriptions.length && !visitNotes.length;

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
        <>
          <Section title={text.allergies} items={allergies}>
            {allergies.map((a) => (
              <li key={a.id} className="fac-card entry">
                <h3 className="fac-card__name">{a.allergen}</h3>
                <dl className="meta">
                  <div><dt>{text.severity}</dt><dd>{plain(a.severity)}</dd></div>
                </dl>
                <p className="entry__by">{byLine(a)} · {formatDate(a.recordedAt)}</p>
              </li>
            ))}
          </Section>

          <Section title={text.diagnoses} items={diagnoses}>
            {diagnoses.map((d) => (
              <li key={d.id} className="fac-card entry">
                <h3 className="fac-card__name">{d.condition}</h3>
                {d.notes && <p className="entry__notes">{d.notes}</p>}
                <p className="entry__by">{byLine(d)} · {formatDate(d.diagnosedAt)}</p>
              </li>
            ))}
          </Section>

          <Section title={text.prescriptions} items={prescriptions}>
            {prescriptions.map((p) => (
              <li key={p.id} className="fac-card entry">
                <h3 className="fac-card__name">{p.medication}</h3>
                <dl className="meta">
                  <div><dt>{text.dosage}</dt><dd>{p.dosage}</dd></div>
                  <div><dt>{text.duration}</dt><dd>{p.duration}</dd></div>
                </dl>
                <p className="entry__by">{byLine(p)} · {formatDate(p.prescribedAt)}</p>
              </li>
            ))}
          </Section>

          <Section title={text.visitNotes} items={visitNotes}>
            {visitNotes.map((v) => (
              <li key={v.id} className="fac-card entry">
                <h3 className="fac-card__name">{formatDateTime(v.visitedAt)}</h3>
                <Vitals note={v} />
                {v.notes && <p className="entry__notes">{v.notes}</p>}
                <p className="entry__by">{byLine(v)}</p>
              </li>
            ))}
          </Section>
        </>
      )}
    </>
  );
}
