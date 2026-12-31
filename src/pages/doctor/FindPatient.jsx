import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Field from '../../components/Field';
import Notice from '../../components/ui/Notice';
import { lookupPatient, requestAccess } from '../../services/doctor';
import { findPatient as text } from '../../strings';

const today = () => new Date().toISOString().slice(0, 10);
const FIELD_ORDER = ['nationalId', 'dateOfBirth'];

function validate(form) {
  const errors = {};
  if (!form.nationalId.trim()) errors.nationalId = text.fieldErrors.nationalId;
  if (!form.dateOfBirth) errors.dateOfBirth = text.fieldErrors.dateOfBirth;
  else if (form.dateOfBirth >= today()) errors.dateOfBirth = text.fieldErrors.dateInFuture;
  return errors;
}

export default function FindPatient() {
  const formRef = useRef(null);
  const [form, setForm] = useState({ nationalId: '', dateOfBirth: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [patient, setPatient] = useState(null); // { patientId, name }
  const [requesting, setRequesting] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [requested, setRequested] = useState(false);

  // Changing the search forgets the patient that was found for the old one.
  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((errs) => ({ ...errs, [field]: undefined }));
    setPatient(null);
    setRequested(false);
    setRequestError('');
  };

  function focusFirst(errs) {
    const first = FIELD_ORDER.find((f) => errs[f]);
    if (first) formRef.current?.querySelector(`[name="${first}"]`)?.focus();
  }

  async function search(e) {
    e.preventDefault();
    setFormError('');
    setPatient(null);
    setRequested(false);
    setRequestError('');
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusFirst(found);
      return;
    }
    setBusy(true);
    try {
      setPatient(await lookupPatient({ nationalId: form.nationalId.trim(), dateOfBirth: form.dateOfBirth }));
    } catch (err) {
      if (err.fieldErrors) {
        setErrors(err.fieldErrors);
        focusFirst(err.fieldErrors);
      } else {
        setFormError(err.message);
      }
    } finally {
      setBusy(false);
    }
  }

  async function ask() {
    setRequesting(true);
    setRequestError('');
    try {
      await requestAccess(patient.patientId);
      setRequested(true);
    } catch (err) {
      setRequestError(err.message);
    } finally {
      setRequesting(false);
    }
  }

  return (
    <>
      <h1 className="page-title">{text.title}</h1>
      <p className="page-sub">{text.sub}</p>

      <form onSubmit={search} noValidate ref={formRef} className="filters">
        {formError && <p className="alert" role="alert">{formError}</p>}
        <Field label={text.nationalId} name="nationalId" autoComplete="off" value={form.nationalId} onChange={set('nationalId')} error={errors.nationalId} maxLength={50} />
        <Field label={text.dateOfBirth} name="dateOfBirth" type="date" max={today()} autoComplete="off" value={form.dateOfBirth} onChange={set('dateOfBirth')} error={errors.dateOfBirth} />
        <button className="btn" type="submit" disabled={busy}>{busy ? text.searching : text.search}</button>
      </form>

      {patient && (
        <div className="fac-card" style={{ marginTop: 24 }}>
          <div className="fac-card__head">
            <h2 className="fac-card__name">{patient.name}</h2>
          </div>
          <p className="panel__text">{text.found}. {text.foundHint}</p>
          {requested ? (
            <>
              <Notice>{text.requested}</Notice>
              <Link to="/patients" className="btn btn--sm btn--outline">{text.viewPatients}</Link>
            </>
          ) : (
            <div className="actions">
              <button type="button" className="btn btn--sm" onClick={ask} disabled={requesting}>
                {requesting ? text.requesting : text.requestAccess}
              </button>
            </div>
          )}
          {requestError && <p className="alert alert--spaced" role="alert">{requestError}</p>}
        </div>
      )}
    </>
  );
}
