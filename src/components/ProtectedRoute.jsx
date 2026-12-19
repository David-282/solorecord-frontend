import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Forbidden from '../pages/Forbidden';

// Wrap routes that need a signed-in user. Pass roles to limit who may enter.
export default function ProtectedRoute({ roles }) {
  const { session } = useAuth();
  const location = useLocation();

  if (!session) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(session.role)) return <Forbidden />;
  return <Outlet />;
}
