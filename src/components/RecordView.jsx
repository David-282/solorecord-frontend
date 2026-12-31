import { record as text } from '../strings';
import { formatDate, formatDateTime } from '../utils/format';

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

// The four sections of a patient's record, exactly as the backend sends them.
// Used for the patient's own record and for a doctor reading a patient's record.
export default function RecordView({ record }) {
  const allergies = newest(record.allergies ?? [], 'recordedAt');
  const diagnoses = newest(record.diagnoses ?? [], 'diagnosedAt');
  const prescriptions = newest(record.prescriptions ?? [], 'prescribedAt');
  const visitNotes = newest(record.visitNotes ?? [], 'visitedAt');

  return (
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
  );
}
