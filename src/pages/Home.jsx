import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// Sends each role to its own landing page. Roles without a page yet see a placeholder.
export default function Home() {
  const { session } = useAuth();

  if (session.role === 'SUPER_ADMIN') return <Navigate to="/admin/facilities" replace />;

  return (
    <>
      <h1 className="page-title">Welcome</h1>
      <p className="page-sub">Your dashboard will appear here in the next step.</p>
    </>
  );
}
