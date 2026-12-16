import { Link, Outlet } from 'react-router-dom';
import { ROLE_LABELS } from '../constants';
import { useAuth } from '../hooks/useAuth';
import { common } from '../strings';

// Top bar shared by every signed-in page.
export default function AppShell() {
  const { session, logout } = useAuth();
  return (
    <div className="app">
      <a className="skip-link" href="#main">{common.skipToContent}</a>
      <header className="topbar">
        <Link to="/" className="topbar__brand">
          <svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true">
            <circle cx="14" cy="14" r="12" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M14 8v12M8 14h12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          SoloRecord
        </Link>
        <div className="topbar__right">
          <span className="badge">{ROLE_LABELS[session.role] ?? session.role}</span>
          <span className="topbar__email">{session.email}</span>
          <button className="btn btn--ghost" onClick={logout}>{common.signOut}</button>
        </div>
      </header>
      <main className="app__main" id="main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
