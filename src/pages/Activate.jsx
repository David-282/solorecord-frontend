import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import Field from '../components/Field';
import { activateAccount, requestActivationCode } from '../services/auth';
import { activate as text, common } from '../strings';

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
      setInfo(step === 'code' ? text.codeResent : text.codeSent);
      setStep('code');
    } catch (err) {
      setError(err.message || common.fallbackError);
    } finally {
      setBusy(false);
    }
  }

  async function activate(e) {
    e.preventDefault();
    setError('');
    if (password.length < 8) return setError(text.passwordTooShort);
    if (password !== confirm) return setError(text.passwordMismatch);
    setBusy(true);
    try {
      await activateAccount({ email: email.trim(), otp: otp.trim(), password });
      setStep('done');
    } catch (err) {
      setError(err.message || common.fallbackError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout headline={text.headline} lead={text.lead}
      footer={<>{text.backTo} <Link to="/login">{text.signInLink}</Link></>}>
      <h1 className="auth__title">{text.title}</h1>

      {step === 'email' && (
        <>
          <p className="auth__sub">{text.emailStepSub}</p>
          <form onSubmit={sendCode} noValidate>
            {error && <p className="alert" role="alert">{error}</p>}
            <Field label={text.emailLabel} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button className="btn" type="submit" disabled={busy || !email.trim()}>{busy ? text.sending : text.sendCode}</button>
          </form>
        </>
      )}

      {step === 'code' && (
        <>
          <p className="auth__sub" role="status">{info}</p>
          <form onSubmit={activate} noValidate>
            {error && <p className="alert" role="alert">{error}</p>}
            <Field label={text.emailLabel} type="email" value={email} readOnly />
            <Field label={text.codeLabel} inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} />
            <Field label={text.newPassword} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <Field label={text.confirmPassword} type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            <button className="btn" type="submit" disabled={busy || !otp.trim() || !password}>{busy ? text.activating : text.activateAccount}</button>
          </form>
          <p className="hint">
            <button type="button" className="link-btn" onClick={sendCode} disabled={busy}>{text.sendNewCode}</button>
            {' · '}
            <button type="button" className="link-btn" onClick={() => { setStep('email'); setError(''); }}>{text.differentEmail}</button>
          </p>
        </>
      )}

      {step === 'done' && (
        <>
          <p className="auth__sub">{text.done}</p>
          <Link className="btn btn--link" to="/login">{text.goToSignIn}</Link>
        </>
      )}
    </AuthLayout>
  );
}
