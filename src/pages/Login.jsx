import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import Field from '../components/Field';
import { useAuth } from '../hooks/useAuth';
import { ApiError } from '../services/api';
import { auth, common, login as text } from '../strings';

function friendlyError(err) {
  if (err instanceof ApiError) {
    if (err.status === 401) return text.wrongCredentials;
    if (err.status === 403) return text.inactiveAccount;
    return err.message;
  }
  return common.fallbackError;
}

const isNotActive = (err) => err instanceof ApiError && err.status === 403;

export default function Login() {
  const { session, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notActive, setNotActive] = useState(false);
  const [busy, setBusy] = useState(false);

  const destination = location.state?.from?.pathname || '/';
  if (session) return <Navigate to={destination} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotActive(false);
    setBusy(true);
    try {
      await login(email.trim(), password);
      navigate(destination, { replace: true });
    } catch (err) {
      setError(friendlyError(err));
      setNotActive(isNotActive(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      headline={auth.headline}
      lead={text.lead}
      footer={
        <>
          {text.newPatient} <Link to="/register">{text.registerLink}</Link>
          <br />
          {text.notRegistered} <Link to="/apply">{text.applyLink}</Link>
          <br />
          {text.approved} <Link to="/activate">{text.activateLink}</Link>
        </>
      }
    >
      <h1 className="auth__title">{text.title}</h1>
      <p className="auth__sub">{text.sub}</p>
      <form onSubmit={handleSubmit} noValidate>
        {error && <p className="alert" role="alert">{error}</p>}
        {notActive && (
          <p className="hint hint--left">
            <Link to="/verify" state={{ email: email.trim() }}>{text.verifyLink}</Link>
            {' · '}
            <Link to="/activate">{text.activateNow}</Link>
          </p>
        )}
        <Field label={text.emailLabel} type="email" autoComplete="username" placeholder={text.emailPlaceholder}
          value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Field label={text.passwordLabel} type="password" autoComplete="current-password" placeholder={text.passwordPlaceholder}
          value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button className="btn" type="submit" disabled={busy || !email || !password}>
          {busy ? text.submitting : text.submit}
        </button>
      </form>
      <p className="hint">{text.hint}</p>
    </AuthLayout>
  );
}
