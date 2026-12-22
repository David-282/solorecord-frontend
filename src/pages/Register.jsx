import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import Field from '../components/Field';
import { register as registerPatient } from '../services/auth';
import { register as text } from '../strings';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELD_ORDER = ['fullName', 'email', 'phoneNumber', 'password', 'confirmPassword'];

function validate(form) {
  const errors = {};
  if (!form.fullName.trim()) errors.fullName = text.fieldErrors.fullName;
  if (!EMAIL.test(form.email.trim())) errors.email = text.fieldErrors.email;
  if (!form.phoneNumber.trim()) errors.phoneNumber = text.fieldErrors.phoneNumber;
  if (form.password.length < 8) errors.password = text.fieldErrors.password;
  else if (form.password !== form.confirmPassword) errors.confirmPassword = text.fieldErrors.confirmPassword;
  return errors;
}

export default function Register() {
  const navigate = useNavigate();
  const formRef = useRef(null);
  const [form, setForm] = useState({ fullName: '', email: '', phoneNumber: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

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
      const email = form.email.trim();
      await registerPatient({ fullName: form.fullName.trim(), email, password: form.password, phoneNumber: form.phoneNumber.trim() });
      navigate('/verify', { state: { email } });
    } catch (err) {
      if (err.fieldErrors) {
        // The API calls the password field rawPassword.
        const { rawPassword, ...rest } = err.fieldErrors;
        const mapped = rawPassword ? { ...rest, password: rawPassword } : rest;
        setErrors(mapped);
        focusFirst(mapped);
      } else if (err.status === 409) {
        setErrors({ email: text.emailTaken });
        focusFirst({ email: true });
      } else {
        setFormError(err.message);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      headline={text.headline}
      lead={text.lead}
      footer={<>{text.haveAccount} <Link to="/login">{text.signIn}</Link></>}
    >
      <h1 className="auth__title">{text.title}</h1>
      <p className="auth__sub">{text.sub}</p>
      <form onSubmit={submit} noValidate ref={formRef}>
        {formError && <p className="alert" role="alert">{formError}</p>}
        <Field label={text.fullName} name="fullName" autoComplete="name" value={form.fullName} onChange={set('fullName')} error={errors.fullName} maxLength={150} />
        <Field label={text.email} name="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} maxLength={254} />
        <Field label={text.phone} name="phoneNumber" type="tel" autoComplete="tel" placeholder={text.phonePlaceholder} value={form.phoneNumber} onChange={set('phoneNumber')} error={errors.phoneNumber} maxLength={20} />
        <Field label={text.password} name="password" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.password} maxLength={72} />
        <Field label={text.confirmPassword} name="confirmPassword" type="password" autoComplete="new-password" value={form.confirmPassword} onChange={set('confirmPassword')} error={errors.confirmPassword} maxLength={72} />
        <button className="btn" type="submit" disabled={busy}>{busy ? text.submitting : text.submit}</button>
      </form>
      <p className="hint">{text.alreadyRegistered} <Link to="/verify" state={{ email: form.email.trim() }}>{text.verifyLink}</Link></p>
    </AuthLayout>
  );
}
