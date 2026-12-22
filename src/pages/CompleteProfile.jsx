import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import Field from '../components/Field';
import SelectField from '../components/SelectField';
import ErrorState from '../components/ui/ErrorState';
import Loading from '../components/ui/Loading';
import { useAuth } from '../hooks/useAuth';
import { completeProfile, getProfileStatus } from '../services/patient';
import { profile as text } from '../strings';

const FIELD_ORDER = ['nationalId', 'dateOfBirth', 'gender', 'address'];
const today = () => new Date().toISOString().slice(0, 10);

function validate(form) {
  const errors = {};
  if (!form.nationalId.trim()) errors.nationalId = text.fieldErrors.nationalId;
  if (!form.dateOfBirth) errors.dateOfBirth = text.fieldErrors.dateOfBirth;
  else if (form.dateOfBirth >= today()) errors.dateOfBirth = text.fieldErrors.dateInFuture;
  if (!form.gender) errors.gender = text.fieldErrors.gender;
  if (!form.address.trim()) errors.address = text.fieldErrors.address;
  return errors;
}

// A patient finishes their profile once, before they can use anything else.
export default function CompleteProfile() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const formRef = useRef(null);
  const [status, setStatus] = useState('checking'); // 'checking' | 'incomplete' | 'complete' | 'error'
  const [checkError, setCheckError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [form, setForm] = useState({ nationalId: '', dateOfBirth: '', gender: '', address: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getProfileStatus()
      .then((s) => !cancelled && setStatus(s.profileComplete ? 'complete' : 'incomplete'))
      .catch((err) => {
        if (cancelled) return;
        setCheckError(err.message);
        setStatus('error');
      });
    return () => { cancelled = true; };
  }, [attempt]);

  function recheck() {
    setStatus('checking');
    setAttempt((n) => n + 1);
  }

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((errs) => ({ ...errs, [key]: undefined }));
  };

  function focusFirst(errs) {
    const first = FIELD_ORDER.find((k) => errs[k]);
    if (first) formRef.current?.querySelector(`[name="${first}"]`)?.focus();
  }

  async function submit(e) {
    e.preventDefault();
    setFormError('');
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return focusFirst(errs);
    setBusy(true);
    try {
      await completeProfile({ ...form, nationalId: form.nationalId.trim(), address: form.address.trim() });
      navigate('/', { replace: true });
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

  if (status === 'complete') return <Navigate to="/" replace />;

  return (
    <AuthLayout
      headline={text.headline}
      lead={text.lead}
      footer={
        <>
          {text.signedInAs(session.fullName || session.email)} {text.notYou}{' '}
          <button type="button" className="link-btn link-btn--light" onClick={logout}>{text.signOut}</button>
        </>
      }
    >
      <h1 className="auth__title">{text.title}</h1>
      {status === 'checking' && <Loading label={text.checking} />}
      {status === 'error' && <ErrorState message={`${text.checkError} ${checkError}`} onRetry={recheck} />}
      {status === 'incomplete' && (
        <>
          <p className="auth__sub">{text.sub}</p>
          <form onSubmit={submit} noValidate ref={formRef}>
            {formError && <p className="alert" role="alert">{formError}</p>}
            <Field label={text.nationalId} name="nationalId" autoComplete="off" value={form.nationalId} onChange={set('nationalId')} error={errors.nationalId} maxLength={50} />
            <Field label={text.dateOfBirth} name="dateOfBirth" type="date" max={today()} autoComplete="bday" value={form.dateOfBirth} onChange={set('dateOfBirth')} error={errors.dateOfBirth} />
            <SelectField label={text.gender} name="gender" value={form.gender} onChange={set('gender')} error={errors.gender}>
              <option value="">{text.selectGender}</option>
              {Object.entries(text.genders).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </SelectField>
            <Field label={text.address} name="address" autoComplete="street-address" value={form.address} onChange={set('address')} error={errors.address} maxLength={255} />
            <button className="btn" type="submit" disabled={busy}>{busy ? text.submitting : text.submit}</button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
