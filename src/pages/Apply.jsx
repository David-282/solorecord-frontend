import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import Field from '../components/Field';
import SelectField from '../components/SelectField';
import { applyForFacility } from '../services/facilities';
import { getLgas, getStates } from '../services/locations';
import { apply as text, auth, common, steps } from '../strings';

const EMPTY = {
  facilityName: '', licenseNumber: '', stateId: '', lgaId: '', addressLine: '',
  adminFullName: '', adminEmail: '', adminPhone: '',
};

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
      .catch(() => !cancelled && setError(text.statesLoadError));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!form.stateId) return undefined;
    let cancelled = false;
    getLgas(form.stateId)
      .then((data) => !cancelled && setLgas(data))
      .catch(() => {
        if (cancelled) return;
        setLgas([]);
        setError(text.lgasLoadError);
      });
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
      setError(text.fillEveryField);
      return;
    }
    const payload = { ...values };
    delete payload.stateId; // the API only needs the LGA
    setBusy(true);
    try {
      const res = await applyForFacility(payload);
      setSubmitted({ email: payload.adminEmail, name: res.facilityName });
    } catch (err) {
      setError(err.message || common.fallbackError);
    } finally {
      setBusy(false);
    }
  }

  const footer = <>{text.alreadyApproved} <Link to="/activate">{text.activateLink}</Link></>;

  if (submitted) {
    return (
      <AuthLayout headline={auth.headline} lead={text.lead} steps={steps} activeStep={1} footer={footer}>
        <h1 className="auth__title">{text.submittedTitle}</h1>
        <p className="auth__sub">{text.submittedNext(submitted.name, submitted.email)}</p>
        <Link className="btn btn--link" to="/login">{common.backToSignIn}</Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout headline={auth.headline} lead={text.lead} steps={steps} activeStep={0} footer={footer}>
      <h1 className="auth__title">{text.title}</h1>
      <p className="auth__sub">{text.sub}</p>
      <form onSubmit={handleSubmit} noValidate>
        {error && <p className="alert" role="alert">{error}</p>}
        <Field label={text.facilityName} value={form.facilityName} onChange={set('facilityName')} maxLength={150} />
        <Field label={text.licenceNumber} value={form.licenseNumber} onChange={set('licenseNumber')} maxLength={150} />
        <div className="row2">
          <SelectField label={text.state} value={form.stateId} onChange={handleState}>
            <option value="">{text.selectState}</option>
            {states.map((s) => <option key={s.stateId} value={s.stateId}>{s.name}</option>)}
          </SelectField>
          <SelectField label={text.lga} value={form.lgaId} onChange={set('lgaId')} disabled={!form.stateId}>
            <option value="">{form.stateId ? text.selectLga : text.selectStateFirst}</option>
            {lgas.map((l) => <option key={l.lgaId} value={l.lgaId}>{l.name}</option>)}
          </SelectField>
        </div>
        <Field label={text.streetAddress} value={form.addressLine} onChange={set('addressLine')} maxLength={150} />

        <h2 className="section-title">{text.administrator}</h2>
        <Field label={text.adminFullName} autoComplete="name" value={form.adminFullName} onChange={set('adminFullName')} maxLength={150} />
        <div className="row2">
          <Field label={text.adminEmail} type="email" autoComplete="email" value={form.adminEmail} onChange={set('adminEmail')} maxLength={150} />
          <Field label={text.adminPhone} type="tel" autoComplete="tel" value={form.adminPhone} onChange={set('adminPhone')} />
        </div>
        <button className="btn" type="submit" disabled={busy}>{busy ? text.submitting : text.submit}</button>
      </form>
    </AuthLayout>
  );
}
