import { useRef, useState } from 'react';
import { lookupPatient } from '../services/lookup';
import { findPatient as text } from '../strings';
import { focusFirst } from '../utils/forms';
import Field from './Field';

const today = () => new Date().toISOString().slice(0, 10);
const FIELD_ORDER = ['nationalId', 'dateOfBirth'];

function validate(form) {
  const errors = {};
  if (!form.nationalId.trim()) errors.nationalId = text.fieldErrors.nationalId;
  if (!form.dateOfBirth) errors.dateOfBirth = text.fieldErrors.dateOfBirth;
  else if (form.dateOfBirth >= today()) errors.dateOfBirth = text.fieldErrors.dateInFuture;
  return errors;
}

// Search for a patient by national ID and date of birth.
//   onFound  ({ patientId, name }) when a patient matches. The name is masked.
//   onReset  when a new search starts or the boxes change, so the page can forget the last patient found.
export default function PatientLookupForm({ onFound, onReset }) {
  const formRef = useRef(null);
  const [form, setForm] = useState({ nationalId: '', dateOfBirth: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((errs) => ({ ...errs, [field]: undefined }));
    onReset();
  };

  async function search(e) {
    e.preventDefault();
    setFormError('');
    onReset();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusFirst(formRef.current, FIELD_ORDER, found);
      return;
    }
    setBusy(true);
    try {
      onFound(await lookupPatient({ nationalId: form.nationalId.trim(), dateOfBirth: form.dateOfBirth }));
    } catch (err) {
      if (err.fieldErrors) {
        setErrors(err.fieldErrors);
        focusFirst(formRef.current, FIELD_ORDER, err.fieldErrors);
      } else {
        setFormError(err.message);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={search} noValidate ref={formRef} className="filters">
      {formError && <p className="alert" role="alert">{formError}</p>}
      <Field label={text.nationalId} name="nationalId" autoComplete="off" value={form.nationalId} onChange={set('nationalId')} error={errors.nationalId} maxLength={50} />
      <Field label={text.dateOfBirth} name="dateOfBirth" type="date" max={today()} autoComplete="off" value={form.dateOfBirth} onChange={set('dateOfBirth')} error={errors.dateOfBirth} />
      <button className="btn" type="submit" disabled={busy}>{busy ? text.searching : text.search}</button>
    </form>
  );
}
