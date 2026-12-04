import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import Field from '../components/Field';
import { activateAccount, requestActivationCode } from '../services/auth';

const STEPS = ['Submit this application', 'We review your licence', 'Activate with an emailed code'];

export default function Activate() {
  const [step, setStep] = useState('email'); // 'email' | 'code' | 'done'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  async function sendCode(e) {
    e?.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      await requestActivationCode(email.trim());
      setStep('code');
      setInfo('If this account is awaiting activation, a code has been sent to your email.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function activate(e) {
    e.preventDefault();
    setError('');
    if (password.length < 8) return setError('Your password must be at least 8 characters.');
    if (password !== confirm) return setError('The two passwords do not match.');
    setBusy(true);
    try {
      await activateAccount({ email: email.trim(), otp: otp.trim(), password });
      setStep('done');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout headline="Welcome to SoloRecord." lead="Your application is approved. Verify your email with a one-time code and set your own password."
      steps={STEPS} activeStep={2} footer={<>Back to <Link to="/login">sign in</Link></>}>
      <h1 className="auth__title">Activate your account</h1>

      {step === 'email' && (
        <>
          <p className="auth__sub">Enter the email address the decision was sent to.</p>
          <form onSubmit={sendCode} noValidate>
            {error && <p className="alert" role="alert">{error}</p>}
            <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button className="btn" type="submit" disabled={busy || !email.trim()}>{busy ? 'Sending…' : 'Send code'}</button>
          </form>
        </>
      )}

      {step === 'code' && (
        <>
          <p className="auth__sub">{info}</p>
          <form onSubmit={activate} noValidate>
            {error && <p className="alert" role="alert">{error}</p>}
            <Field label="Email" type="email" value={email} readOnly />
            <Field label="Code" inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={(e) => setOtp(e.target.value)} />
            <Field label="New password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <Field label="Confirm password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            <button className="btn" type="submit" disabled={busy || !otp.trim() || !password}>{busy ? 'Activating…' : 'Activate account'}</button>
          </form>
          <p className="hint">
            <button type="button" className="link-btn" onClick={sendCode} disabled={busy}>Send a new code</button>
            {' · '}
            <button type="button" className="link-btn" onClick={() => { setStep('email'); setError(''); }}>Use a different email</button>
          </p>
        </>
      )}

      {step === 'done' && (
        <>
          <p className="auth__sub">Your account is active. You can now sign in with your email and new password.</p>
          <Link className="btn btn--link" to="/login">Go to sign in</Link>
        </>
      )}
    </AuthLayout>
  );
}
