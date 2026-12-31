import { useRef, useState } from 'react';
import Field from '../../components/Field';
import SelectField from '../../components/SelectField';
import TextAreaField from '../../components/TextAreaField';
import { TEST_TYPE_LABELS } from '../../constants';
import { addAllergy, addDiagnosis, addPrescription, addVisitNote, createOrder } from '../../services/doctor';
import { recordForms as text } from '../../strings';
import { focusFirst } from '../../utils/forms';

// The shared frame for every "add" form: validates, sends, shows the backend's errors under the right
// field, and tells the page when it saved. `fields` is a function that draws the inputs.
function EntryForm({ title, initial, order, validate, send, onSaved, onCancel, submitLabel, savingLabel, fields }) {
  const formRef = useRef(null);
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (name) => (e) => {
    setForm((f) => ({ ...f, [name]: e.target.value }));
    setErrors((errs) => ({ ...errs, [name]: undefined }));
  };

  async function submit(e) {
    e.preventDefault();
    setFormError('');
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusFirst(formRef.current, order, found);
      return;
    }
    setBusy(true);
    try {
      await send(form);
      onSaved();
    } catch (err) {
      if (err.fieldErrors) {
        setErrors(err.fieldErrors);
        focusFirst(formRef.current, order, err.fieldErrors);
      } else {
        setFormError(err.message);
      }
      setBusy(false);
    }
  }

  return (
    <form className="panel" onSubmit={submit} noValidate ref={formRef}>
      <h2 className="group-title">{title}</h2>
      {formError && <p className="alert" role="alert">{formError}</p>}
      {fields({ form, set, errors })}
      <p className="section-empty">{text.permanent}</p>
      <div className="actions">
        <button type="submit" className="btn btn--sm" disabled={busy}>{busy ? (savingLabel ?? text.saving) : (submitLabel ?? text.save)}</button>
        <button type="button" className="btn btn--sm btn--outline" disabled={busy} onClick={onCancel}>{text.cancel}</button>
      </div>
    </form>
  );
}

const blank = (v) => !v || !v.trim();
// Sends nothing for an empty optional box, so the backend sees "not given" rather than an empty string.
const optional = (v) => (blank(v) ? undefined : v.trim());

export function DiagnosisForm({ patientId, results, onSaved, onCancel }) {
  const t = text.diagnosis;
  return (
    <EntryForm
      title={t.title}
      initial={{ condition: '', notes: '', testResultId: '' }}
      order={['condition', 'notes', 'testResultId']}
      validate={(f) => (blank(f.condition) ? { condition: t.errors.condition } : {})}
      send={(f) => addDiagnosis(patientId, { condition: f.condition.trim(), notes: optional(f.notes), testResultId: f.testResultId || undefined })}
      onSaved={onSaved}
      onCancel={onCancel}
      fields={({ form, set, errors }) => (
        <>
          <Field label={t.condition} name="condition" value={form.condition} onChange={set('condition')} error={errors.condition} maxLength={255} />
          <TextAreaField label={t.notes} name="notes" value={form.notes} onChange={set('notes')} error={errors.notes} maxLength={2000} />
          {results.length > 0 && (
            <SelectField label={t.linkedResult} name="testResultId" value={form.testResultId} onChange={set('testResultId')} error={errors.testResultId}>
              <option value="">{text.none}</option>
              {results.map((r) => <option key={r.id} value={r.id}>{resultLabel(r)}</option>)}
            </SelectField>
          )}
        </>
      )}
    />
  );
}

const testName = (r) => (r.testType === 'OTHER' && r.otherTestName ? r.otherTestName : TEST_TYPE_LABELS[r.testType] ?? r.testType);
const resultLabel = (r) => `${testName(r)} · ${r.positive == null ? '' : r.positive ? 'Positive' : 'Negative'} · ${new Date(r.completedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}`;

export function PrescriptionForm({ patientId, diagnoses, onSaved, onCancel }) {
  const t = text.prescription;
  return (
    <EntryForm
      title={t.title}
      initial={{ medication: '', dosage: '', duration: '', diagnosisId: '' }}
      order={['medication', 'dosage', 'duration', 'diagnosisId']}
      validate={(f) => {
        const errs = {};
        if (blank(f.medication)) errs.medication = t.errors.medication;
        if (blank(f.dosage)) errs.dosage = t.errors.dosage;
        if (blank(f.duration)) errs.duration = t.errors.duration;
        return errs;
      }}
      send={(f) => addPrescription(patientId, { medication: f.medication.trim(), dosage: f.dosage.trim(), duration: f.duration.trim(), diagnosisId: f.diagnosisId || undefined })}
      onSaved={onSaved}
      onCancel={onCancel}
      fields={({ form, set, errors }) => (
        <>
          <Field label={t.medication} name="medication" value={form.medication} onChange={set('medication')} error={errors.medication} maxLength={255} />
          <Field label={t.dosage} name="dosage" value={form.dosage} onChange={set('dosage')} error={errors.dosage} maxLength={255} />
          <Field label={t.duration} name="duration" value={form.duration} onChange={set('duration')} error={errors.duration} maxLength={255} />
          {diagnoses.length > 0 && (
            <SelectField label={t.linkedDiagnosis} name="diagnosisId" value={form.diagnosisId} onChange={set('diagnosisId')} error={errors.diagnosisId}>
              <option value="">{text.none}</option>
              {diagnoses.map((d) => <option key={d.id} value={d.id}>{d.condition}</option>)}
            </SelectField>
          )}
        </>
      )}
    />
  );
}

export function AllergyForm({ patientId, onSaved, onCancel }) {
  const t = text.allergy;
  return (
    <EntryForm
      title={t.title}
      initial={{ allergen: '', severity: '' }}
      order={['allergen', 'severity']}
      validate={(f) => {
        const errs = {};
        if (blank(f.allergen)) errs.allergen = t.errors.allergen;
        if (!f.severity) errs.severity = t.errors.severity;
        return errs;
      }}
      send={(f) => addAllergy(patientId, { allergen: f.allergen.trim(), severity: f.severity })}
      onSaved={onSaved}
      onCancel={onCancel}
      fields={({ form, set, errors }) => (
        <>
          <Field label={t.allergen} name="allergen" value={form.allergen} onChange={set('allergen')} error={errors.allergen} maxLength={255} />
          <SelectField label={t.severity} name="severity" value={form.severity} onChange={set('severity')} error={errors.severity}>
            <option value="">{t.selectSeverity}</option>
            {Object.entries(t.severities).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </SelectField>
        </>
      )}
    />
  );
}

// [field, min, max, whole number only]
const VITAL_RANGES = [
  ['temperature', 25, 45, false],
  ['heartRate', 20, 300, true],
  ['respiratoryRate', 4, 80, true],
  ['oxygenSaturation', 0, 100, false],
  ['weight', 0.1, 500, false],
];

export function VisitNoteForm({ patientId, onSaved, onCancel }) {
  const t = text.visitNote;
  return (
    <EntryForm
      title={t.title}
      initial={{ bloodPressure: '', temperature: '', heartRate: '', respiratoryRate: '', oxygenSaturation: '', weight: '', otherVitals: '', notes: '' }}
      order={['bloodPressure', 'temperature', 'heartRate', 'respiratoryRate', 'oxygenSaturation', 'weight', 'otherVitals', 'notes']}
      validate={(f) => {
        const errs = {};
        if (!blank(f.bloodPressure) && !/^\d{2,3}\/\d{2,3}$/.test(f.bloodPressure.trim())) errs.bloodPressure = t.errors.bloodPressure;
        VITAL_RANGES.forEach(([name, min, max, whole]) => {
          if (blank(f[name])) return;
          const n = Number(f[name]);
          if (Number.isNaN(n) || n < min || n > max || (whole && !Number.isInteger(n))) errs[name] = t.errors[name];
        });
        if (blank(f.notes)) errs.notes = t.errors.notes;
        return errs;
      }}
      send={(f) => {
        const body = { notes: f.notes.trim(), bloodPressure: optional(f.bloodPressure), otherVitals: optional(f.otherVitals) };
        VITAL_RANGES.forEach(([name]) => { if (!blank(f[name])) body[name] = Number(f[name]); });
        return addVisitNote(patientId, body);
      }}
      onSaved={onSaved}
      onCancel={onCancel}
      fields={({ form, set, errors }) => (
        <>
          <p className="section-empty">{t.vitalsHint}</p>
          <div className="filters--grid">
            <Field label={t.bloodPressure} name="bloodPressure" inputMode="numeric" autoComplete="off" value={form.bloodPressure} onChange={set('bloodPressure')} error={errors.bloodPressure} />
            <Field label={t.temperature} name="temperature" inputMode="decimal" autoComplete="off" value={form.temperature} onChange={set('temperature')} error={errors.temperature} />
            <Field label={t.heartRate} name="heartRate" inputMode="numeric" autoComplete="off" value={form.heartRate} onChange={set('heartRate')} error={errors.heartRate} />
            <Field label={t.respiratoryRate} name="respiratoryRate" inputMode="numeric" autoComplete="off" value={form.respiratoryRate} onChange={set('respiratoryRate')} error={errors.respiratoryRate} />
            <Field label={t.oxygenSaturation} name="oxygenSaturation" inputMode="decimal" autoComplete="off" value={form.oxygenSaturation} onChange={set('oxygenSaturation')} error={errors.oxygenSaturation} />
            <Field label={t.weight} name="weight" inputMode="decimal" autoComplete="off" value={form.weight} onChange={set('weight')} error={errors.weight} />
          </div>
          <Field label={t.otherVitals} name="otherVitals" value={form.otherVitals} onChange={set('otherVitals')} error={errors.otherVitals} maxLength={500} />
          <TextAreaField label={t.notes} name="notes" value={form.notes} onChange={set('notes')} error={errors.notes} maxLength={4000} />
        </>
      )}
    />
  );
}

export function OrderForm({ patientId, onSaved, onCancel }) {
  const t = text.order;
  return (
    <EntryForm
      title={t.title}
      initial={{ testType: '', otherTestName: '', notes: '' }}
      order={['testType', 'otherTestName', 'notes']}
      validate={(f) => {
        const errs = {};
        if (!f.testType) errs.testType = t.errors.testType;
        else if (f.testType === 'OTHER' && blank(f.otherTestName)) errs.otherTestName = t.errors.otherTestName;
        return errs;
      }}
      send={(f) => createOrder({
        patientId,
        testType: f.testType,
        otherTestName: f.testType === 'OTHER' ? f.otherTestName.trim() : undefined,
        notes: optional(f.notes),
      })}
      onSaved={onSaved}
      onCancel={onCancel}
      submitLabel={t.submit}
      savingLabel={t.submitting}
      fields={({ form, set, errors }) => (
        <>
          <SelectField label={t.testType} name="testType" value={form.testType} onChange={set('testType')} error={errors.testType}>
            <option value="">{t.selectTest}</option>
            {Object.entries(TEST_TYPE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </SelectField>
          {form.testType === 'OTHER' && (
            <Field label={t.otherTestName} name="otherTestName" value={form.otherTestName} onChange={set('otherTestName')} error={errors.otherTestName} maxLength={255} />
          )}
          <TextAreaField label={t.notes} name="notes" value={form.notes} onChange={set('notes')} error={errors.notes} maxLength={1000} />
        </>
      )}
    />
  );
}
