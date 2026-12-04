import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import Field from '../components/Field';
import SelectField from '../components/SelectField';
import { applyForFacility } from '../services/facilities';
import { getLgas, getStates } from '../services/locations';

const EMPTY = {
  facilityName: '', licenseNumber: '', stateId: '', lgaId: '', addressLine: '',
  adminFullName: '', adminEmail: '', adminPhone: '',
};

const STEPS = ['Submit this application', 'We review your licence', 'Activate with an emailed code'];

export default function Apply() {
  const [form, setForm] = useState(EMPTY);
  const [states, setStates] = useState([]);
  const [lgas, setLgas] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getStates()
      .then((data) => !cancelled && setStates(data))
      .catch((err) => !cancelled && setError(err.message));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!form.stateId) return undefined;
    let cancelled = false;
    getLgas(form.stateId)
      .then((data) => !cancelled && setLgas(data))
      .catch((err) => !cancelled && setError(err.message));
    return () => { cancelled = true; };
  }, [form.stateId]);

  const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));

  function handleState(e) {
    setForm((f) => ({ ...f, stateId: e.target.value, lgaId: '' }));
    setLgas([]);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const values = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]));
    if (Object.values(values).some((v) => !v)) {
      setError('Please fill in every field.');
      return;
    }
    const { stateId, ...payload } = values; // the API only needs the LGA
    void stateId;
    setBusy(true);
    try {
      const res = await applyForFacility(payload);
      setSubmitted({ email: payload.adminEmail, name: res.facilityName });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const footer = <>Already approved? <Link to="/activate">Activate your account</Link></>;

  if (submitted) {
    return (
      <AuthLayout headline="One record for every patient, at your facility." lead="Apply once. After review, your administrator activates the account and adds your clinical team."
        steps={STEPS} activeStep={1} footer={footer}>
        <h1 className="auth__title">Application submitted</h1>
        <p className="auth__sub">
          Thank you. We will review the licence for {submitted.name} and email the decision to {submitted.email}.
        </p>
        <Link className="btn btn--link" to="/login">Back to sign in</Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout headline="One record for every patient, at your facility." lead="Apply once. After review, your administrator activates the account and adds your clinical team."
      steps={STEPS} activeStep={0} footer={footer}>
      <h1 className="auth__title">Facility application</h1>
      <p className="auth__sub">All fields are required.</p>
      <form onSubmit={handleSubmit} noValidate>
        {error && <p className="alert" role="alert">{error}</p>}
        <Field label="Facility name" value={form.facilityName} onChange={set('facilityName')} maxLength={150} />
        <Field label="Licence number" value={form.licenseNumber} onChange={set('licenseNumber')} maxLength={150} />
        <div className="row2">
          <SelectField label="State" value={form.stateId} onChange={handleState}>
            <option value="">Select state</option>
            {states.map((s) => <option key={s.stateId} value={s.stateId}>{s.name}</option>)}
          </SelectField>
          <SelectField label="LGA" value={form.lgaId} onChange={set('lgaId')} disabled={!form.stateId}>
            <option value="">{form.stateId ? 'Select LGA' : 'Select a state first'}</option>
            {lgas.map((l) => <option key={l.lgaId} value={l.lgaId}>{l.name}</option>)}
          </SelectField>
        </div>
        <Field label="Street address" value={form.addressLine} onChange={set('addressLine')} maxLength={150} />

        <h2 className="section-title">Administrator</h2>
        <Field label="Full name" autoComplete="name" value={form.adminFullName} onChange={set('adminFullName')} maxLength={150} />
        <div className="row2">
          <Field label="Email" type="email" autoComplete="email" value={form.adminEmail} onChange={set('adminEmail')} maxLength={150} />
          <Field label="Phone" type="tel" autoComplete="tel" value={form.adminPhone} onChange={set('adminPhone')} />
        </div>
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Submitting…' : 'Submit application'}</button>
      </form>
    </AuthLayout>
  );
}
