import { Navigate } from 'react-router-dom';
import { ROLE_LABELS } from '../constants';
import { useAuth } from '../hooks/useAuth';
import { home as text } from '../strings';

// Sends each role to its own landing page. Roles without a page yet see a placeholder.
export default function Home() {
  const { session } = useAuth();

  if (session.role === 'SUPER_ADMIN') return <Navigate to="/admin/facilities" replace />;
  if (session.role === 'FACILITY_ADMIN') return <Navigate to="/staff" replace />;
  if (session.role === 'DOCTOR') return <Navigate to="/patients" replace />;
  if (session.role === 'LAB_TECHNICIAN') return <Navigate to="/lab/orders" replace />;
  if (session.role === 'PATIENT') return <Navigate to="/record" replace />;

  return (
    <>
      <h1 className="page-title">{text.title}</h1>
      <p className="page-sub">{text.comingSoon(ROLE_LABELS[session.role] ?? session.role)}</p>
    </>
  );
}
