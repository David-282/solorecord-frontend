import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Field from '../../components/Field';
import SelectField from '../../components/SelectField';
import { STAFF_ROLES } from '../../constants';
import { addStaff } from '../../services/facility';
import { addStaff as text } from '../../strings';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELD_ORDER = ['fullName', 'email', 'phoneNumber', 'role'];

function validate(form) {
  const errors = {};
  if (!form.fullName.trim()) errors.fullName = text.fieldErrors.fullName;
  if (!EMAIL.test(form.email.trim())) errors.email = text.fieldErrors.email;
  if (!form.phoneNumber.trim()) errors.phoneNumber = text.fieldErrors.phoneNumber;
  if (!form.role) errors.role = text.fieldErrors.role;
  return errors;
}

export default function AddStaff() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', phoneNumber: '', role: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const formRef = useRef(null);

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
    if (Object.keys(errs).length) {
      focusFirst(errs);
      return;
    }
    setBusy(true);
    try {
      const email = form.email.trim();
      await addStaff({ ...form, fullName: form.fullName.trim(), email, phoneNumber: form.phoneNumber.trim() });
      navigate('/staff', { state: { added: { name: form.fullName.trim(), email } } });
    } catch (err) {
      if (err.fieldErrors) {
        // Show the server's message under the field it names.
        setErrors(err.fieldErrors);
        focusFirst(err.fieldErrors);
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
    <>
      <h1 className="page-title">{text.title}</h1>
      <p className="page-sub">{text.sub}</p>

      <form className="form-card" onSubmit={submit} noValidate ref={formRef}>
        {formError && <p className="alert" role="alert">{formError}</p>}
        <Field label={text.fullName} name="fullName" autoComplete="off" value={form.fullName} onChange={set('fullName')} error={errors.fullName} maxLength={150} />
        <Field label={text.email} name="email" type="email" autoComplete="off" value={form.email} onChange={set('email')} error={errors.email} maxLength={254} />
        <Field label={text.phone} name="phoneNumber" type="tel" autoComplete="off" placeholder={text.phonePlaceholder} value={form.phoneNumber} onChange={set('phoneNumber')} error={errors.phoneNumber} maxLength={20} />
        <SelectField label={text.role} name="role" value={form.role} onChange={set('role')} error={errors.role}>
          <option value="">{text.selectRole}</option>
          {STAFF_ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </SelectField>
        <div className="actions">
          <button type="submit" className="btn btn--sm" disabled={busy}>{busy ? text.submitting : text.submit}</button>
          <Link to="/staff" className="btn btn--sm btn--outline btn--link">{text.cancel}</Link>
        </div>
      </form>
    </>
  );
}
