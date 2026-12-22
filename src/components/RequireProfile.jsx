import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import ErrorState from './ui/ErrorState';
import Loading from './ui/Loading';
import { useAuth } from '../hooks/useAuth';
import { getProfileStatus } from '../services/patient';
import { profile as text } from '../strings';

// Patients must finish their profile before the backend lets them use anything else,
// so send them to the profile form first. Everyone else passes straight through.
export default function RequireProfile() {
  const { session } = useAuth();
  return session.role === 'PATIENT' ? <PatientGate /> : <Outlet />;
}

function PatientGate() {
  const [status, setStatus] = useState('checking'); // 'checking' | 'incomplete' | 'complete' | 'error'
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getProfileStatus()
      .then((s) => !cancelled && setStatus(s.profileComplete ? 'complete' : 'incomplete'))
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setStatus('error');
      });
    return () => { cancelled = true; };
  }, [attempt]);

  if (status === 'complete') return <Outlet />;
  if (status === 'incomplete') return <Navigate to="/complete-profile" replace />;
  return (
    <div className="gate">
      {status === 'checking' && <Loading label={text.checking} />}
      {status === 'error' && (
        <ErrorState
          message={`${text.checkError} ${error}`}
          onRetry={() => { setStatus('checking'); setAttempt((n) => n + 1); }}
        />
      )}
    </div>
  );
}
