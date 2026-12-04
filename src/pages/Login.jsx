import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import Field from '../components/Field';
import { useAuth } from '../hooks/useAuth';
import { ApiError } from '../services/api';

function friendlyError(err) {
  if (err instanceof ApiError) {
    if (err.status === 401) return 'Email or password is incorrect.';
    return err.message;
  }
  return 'Something went wrong. Please try again.';
}

export default function Login() {
  const { session, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const destination = location.state?.from?.pathname || '/';
  if (session) return <Navigate to={destination} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(email.trim(), password);
      navigate(destination, { replace: true });
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      headline="One record for every patient, at your facility."
      lead="Sign in to view and update patient records, visits and results."
      footer={<>Facility not registered yet? <Link to="/apply">Apply here</Link><br />Already approved? <Link to="/activate">Activate your account</Link></>}
    >
      <h1 className="auth__title">Sign in</h1>
      <p className="auth__sub">Use your email and password.</p>
      <form onSubmit={handleSubmit} noValidate>
        {error && <p className="alert" role="alert">{error}</p>}
        <Field label="Email" type="email" autoComplete="username" placeholder="name@facility.org"
          value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Field label="Password" type="password" autoComplete="current-password" placeholder="Enter your password"
          value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button className="btn" type="submit" disabled={busy || !email || !password}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className="hint">Need access? Ask your facility administrator.</p>
    </AuthLayout>
  );
}
