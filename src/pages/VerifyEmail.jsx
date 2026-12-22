import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import Field from '../components/Field';
import { resendOtp, verifyOtp } from '../services/auth';
import { common, verify as text } from '../strings';

export default function VerifyEmail() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email ?? '');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!email.trim()) return setError(text.enterEmail);
    if (!/^\d{6}$/.test(code)) return setError(text.enterCode);
    setBusy(true);
    try {
      await verifyOtp(email.trim(), code);
      setDone(true);
    } catch (err) {
      setError(err.message || common.fallbackError);
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setError('');
    setInfo('');
    if (!email.trim()) return setError(text.enterEmail);
    setResending(true);
    try {
      await resendOtp(email.trim());
      setInfo(text.resent);
    } catch (err) {
      setError(err.message || common.fallbackError);
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthLayout
      headline={text.headline}
      lead={text.lead}
      footer={<>{text.backTo} <Link to="/login">{text.signInLink}</Link></>}
    >
      <h1 className="auth__title">{text.title}</h1>

      {done ? (
        <>
          <p className="auth__sub" role="status">{text.done}</p>
          <Link className="btn btn--link" to="/login">{text.goToSignIn}</Link>
        </>
      ) : (
        <>
          <p className="auth__sub">{text.sub(location.state?.email)}</p>
          <form onSubmit={submit} noValidate>
            {error && <p className="alert" role="alert">{error}</p>}
            {info && <p className="notice" role="status">{info}</p>}
            <Field label={text.email} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Field label={text.code} inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} />
            <button className="btn" type="submit" disabled={busy}>{busy ? text.submitting : text.submit}</button>
          </form>
          <p className="hint">
            <button type="button" className="link-btn" onClick={resend} disabled={resending}>{resending ? text.resending : text.resend}</button>
          </p>
        </>
      )}
    </AuthLayout>
  );
}
